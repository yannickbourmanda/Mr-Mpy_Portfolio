import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";

// The production bootstrap must not load Vite development middleware.
process.env.NODE_ENV ??= "production";

async function startServer() {
  const distDir = path.resolve(process.cwd(), "dist");
  const indexFile = path.join(distDir, "index.html");

  if (!existsSync(indexFile)) {
    throw new Error(
      `Frontend build not found at ${indexFile}. Run "npm run build" before starting the production server.`,
    );
  }

  // Reuse the existing Express app and its already-registered API routes.
  const { default: app } = await import("./api/index.js");

  app.use(express.static(distDir));

  // SPA fallback for browser routes, while leaving /api/* to Express.
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
    res.sendFile(indexFile);
  });

  const port = Number(process.env.PORT) || 10000;

  app.listen(port, "0.0.0.0", () => {
    console.log(`[production] Serving frontend and API on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start the production server:", error);
  process.exitCode = 1;
});
