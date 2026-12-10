import express, { type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import { z } from "zod";
import crypto from "crypto";
import dotenv from "dotenv";
import { Resend } from "resend";
import { cloudinaryRouter } from "../src/api-cloudinary.js";
import { getAdminDb } from "./firebase-admin.js";
import { submitContactMessage } from "./contact-submission.js";

const app = express();
const isProduction = process.env.NODE_ENV === "production";

if (!isProduction) {
  dotenv.config({ path: [".env.local", ".env"] });
}

// Vercel terminates TLS in front of the function, so trust its proxy header
// when deriving the client IP used by the rate limiter.
app.set("trust proxy", 1);
app.disable("x-powered-by");

// --- CORS: same-origin plus an explicit allowlist, never "*" in production ---
const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.APP_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  let sameHost = false;
  try {
    sameHost = Boolean(origin) && new URL(origin as string).host === req.headers.host;
  } catch {
    sameHost = false;
  }
  const allowed = !origin || sameHost || allowedOrigins.includes(origin);

  if (origin && allowed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.sendStatus(allowed ? 204 : 403);
    return;
  }
  if (origin && !allowed) {
    res.status(403).json({ error: "Origin not allowed" });
    return;
  }
  next();
});

// --- Security headers ---
app.use(
  helmet({
    // The dev server injects Vite/HMR scripts; the strict policy applies to
    // the production build served by the CDN.
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            baseUri: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://www.googletagmanager.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
            imgSrc: [
              "'self'",
              "data:",
              "blob:",
              "https://res.cloudinary.com",
              "https://images.unsplash.com",
              "https://firebasestorage.googleapis.com",
              "https://*.googleusercontent.com",
            ],
            connectSrc: [
              "'self'",
              "https://*.googleapis.com",
              "https://*.firebaseio.com",
              "wss://*.firebaseio.com",
              "https://*.cloudinary.com",
              "https://www.google-analytics.com",
              "https://region1.google-analytics.com",
            ],
            workerSrc: ["'self'", "blob:", "https://unpkg.com"],
            frameSrc: ["'self'", "https://*.firebaseapp.com"],
            upgradeInsecureRequests: [],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  })
);
app.use(express.json({ limit: "100kb" }));

// --- Small in-memory rate limiter (per serverless instance) ---
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function rateLimit(options: { scope: string; windowMs: number; max: number }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (buckets.size > 5000) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
      }
    }

    const key = `${options.scope}:${req.ip || "unknown"}`;
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (bucket.count >= options.max) {
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }

    bucket.count += 1;
    next();
  };
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const targetPlatformId = "portfolio-mpy-nangkere-bertrand";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function errorResponse(res: Response, status: number, publicMessage: string, error?: unknown) {
  if (error) console.error(publicMessage, error);
  res.status(status).json({ error: publicMessage });
}

const apiRouter = express.Router();

apiRouter.post("/log-error", rateLimit({ scope: "log-error", windowMs: 60_000, max: 30 }), (req, res) => {
  const pick = (value: unknown, max: number) =>
    typeof value === "string" ? value.slice(0, max) : undefined;

  // Log only the known diagnostic fields; never the raw body.
  console.error("[client-error]", {
    message: pick(req.body?.message, 1000),
    stack: pick(req.body?.stack, 4000),
    url: pick(req.body?.url, 500),
  });
  res.status(204).end();
});

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "Backend is running on Vercel Serverless!" });
});

const webhookSchema = z.object({
  title: z.string().trim().max(200).optional(),
  content: z.string().max(20_000).optional(),
  category: z.string().trim().max(100).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  source: z.string().trim().max(100).optional(),
  platformId: z.string().trim().min(1).max(100).optional(),
});

// Social automation webhook -> Firestore.
// Fails closed when no secret is configured.
apiRouter.post(
  "/webhooks/social",
  rateLimit({ scope: "webhook", windowMs: 60_000, max: 60 }),
  async (req, res) => {
    const webhookSecret = process.env.SOCIAL_WEBHOOK_SECRET;
    if (!webhookSecret) {
      errorResponse(res, 503, "Webhook not configured");
      return;
    }

    const authHeader = req.headers.authorization || "";
    if (!safeEqual(authHeader, `Bearer ${webhookSecret}`)) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parsed = webhookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid payload" });
      return;
    }

    const { title, content, category, imageUrl, source, platformId } = parsed.data;
    const resolvedPlatformId = platformId || process.env.PLATFORM_ID || targetPlatformId;

    if (resolvedPlatformId !== targetPlatformId) {
      res.status(400).json({ error: "Unsupported platform" });
      return;
    }

    try {
      const db = getAdminDb();

      const article = {
        title: title || `Post from ${source || "Social Media"}`,
        content: content
          ? `<p>${escapeHtml(content).replace(/\n/g, "<br>")}</p>`
          : "<p>No content provided</p>",
        categoryId: category || "Actualité",
        status: "Brouillon",
        coverImage: imageUrl || "",
        platformId: resolvedPlatformId,
        createdAt: new Date(),
        updatedAt: new Date(),
        authorId: "admin",
        readTime: "2 min",
      };

      await db.collection("articles").add(article);
      res.status(200).json({ status: "success", message: "Article created as draft" });
    } catch (error) {
      errorResponse(res, 500, "Unable to create article", error);
    }
  }
);

const contactSchema = z.object({
  firstName: z.string().trim().max(80).optional().default(""),
  lastName: z.string().trim().max(80).optional().default(""),
  email: z.string().trim().max(254).email(),
  subject: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  platformId: z.string().trim().min(1).max(100),
});

// Contact form via Resend.
apiRouter.post(
  "/contact",
  rateLimit({ scope: "contact", windowMs: 10 * 60_000, max: 5 }),
  async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid contact request" });
      return;
    }

    if (parsed.data.platformId !== targetPlatformId) {
      res.status(400).json({ error: "Unsupported platform" });
      return;
    }

    const recipient = process.env.CONTACT_EMAIL;
    const sender = process.env.RESEND_FROM;

    try {
      const { emailSent } = await submitContactMessage(parsed.data, {
        persist: async (contact) => {
          const db = getAdminDb();
          await db.collection("contact_messages").add({
            ...contact,
            name: `${contact.firstName} ${contact.lastName}`.trim(),
            isRead: false,
            createdAt: new Date(),
          });
        },
        notify: resend && recipient && sender
          ? async (contact) => {
              const { error } = await resend.emails.send({
                from: sender,
                to: recipient,
                replyTo: contact.email,
                subject: `Nouveau message de ${contact.firstName} ${contact.lastName}: ${contact.subject}`,
                html: `
                  <h3>Nouveau message de contact</h3>
                  <p><strong>Nom :</strong> ${escapeHtml(contact.firstName)} ${escapeHtml(contact.lastName)}</p>
                  <p><strong>Email :</strong> ${escapeHtml(contact.email)}</p>
                  <p><strong>Sujet :</strong> ${escapeHtml(contact.subject)}</p>
                  <p><strong>Plateforme :</strong> ${escapeHtml(contact.platformId)}</p>
                  <p><strong>Message :</strong></p>
                  <p>${escapeHtml(contact.message).replace(/\n/g, "<br>")}</p>
                `,
              });
              return !error;
            }
          : undefined,
      });

      if (emailSent) {
        res.status(200).json({ status: "success", emailSent: true });
      } else {
        res.status(202).json({ status: "saved", emailSent: false });
      }
    } catch (error) {
      errorResponse(res, 500, "Unable to save contact message", error);
    }
  }
);

apiRouter.get(
  "/projects/:platformId",
  rateLimit({ scope: "projects", windowMs: 60_000, max: 60 }),
  async (req, res) => {
    const { platformId } = req.params;

    if (platformId !== targetPlatformId) {
      res.status(404).json({ error: "Platform not found" });
      return;
    }

    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("projects")
        .where("platformId", "==", platformId)
        .where("status", "==", "published")
        .limit(100)
        .get();

      const projects = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }));

      res.json({ status: "ok", projects });
    } catch (error) {
      errorResponse(res, 503, "Projects service unavailable", error);
    }
  }
);

// Cloudinary routes enforce Firebase admin authentication themselves.
app.use("/api/cloudinary", cloudinaryRouter);
app.use("/api", apiRouter);

// --- LOCAL DEV VS PRODUCTION VERCEL ---
// In production Vercel serves static files from its CDN; Vite is only loaded
// for local development to avoid shipping the dev server in the function.
if (!isProduction) {
  import("vite")
    .then(async ({ createServer: createViteServer }) => {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });

      app.use(vite.middlewares);

      const PORT = 3000;
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`[Local] Serveur prêt sur http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Impossible de charger Vite en local:", error);
    });
}

// Required so Vercel treats this file as a Serverless Function.
export default app;
