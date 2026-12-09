import React from 'react';
import { motion } from 'motion/react';

/**
 * Small, reusable editorial primitives inspired by the Stitch reference set.
 *
 * They deliberately contain no business copy: every string is supplied by the
 * caller (usually a CMS document) so that the visual language can be adopted
 * without publishing unverified claims.
 */

export interface EditorialMetaItem {
  label: string;
  value: string;
}

export function Eyebrow({
  children,
  align = 'left',
  className = '',
}: {
  children: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-4 ${align === 'center' ? 'justify-center' : 'justify-start'} ${className}`}
    >
      <span className="h-[1px] w-10 bg-gold/70" aria-hidden="true" />
      <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-gold">{children}</span>
      {align === 'center' && <span className="h-[1px] w-10 bg-gold/70" aria-hidden="true" />}
    </div>
  );
}

/**
 * Editorial page header: oversized serif title, short intro, and an optional
 * numbered meta column. Renders nothing that was not explicitly provided.
 */
export function PageHero({
  overtitle,
  title,
  description,
  index,
  meta = [],
  aside,
}: {
  overtitle?: string;
  title: string;
  description?: string;
  index?: string;
  meta?: EditorialMetaItem[];
  aside?: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/10 pb-14 lg:pb-20">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8 lg:items-end">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="lg:col-span-8"
        >
          <div className="flex items-center justify-between gap-6">
            {overtitle ? <Eyebrow>{overtitle}</Eyebrow> : <span />}
            {index && (
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 sm:block">
                {index}
              </span>
            )}
          </div>
          <h1 className="mt-8 font-serif text-4xl font-light leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
            {title}
          </h1>
          {description && (
            <p className="mt-8 max-w-2xl text-base font-light leading-relaxed text-white/55 sm:text-lg">
              {description}
            </p>
          )}
        </motion.div>

        {(meta.length > 0 || aside) && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-4"
          >
            {aside}
            {meta.length > 0 && (
              <dl className="divide-y divide-white/10 border-y border-white/10">
                {meta.map((item) => (
                  <div key={item.label} className="flex items-baseline justify-between gap-6 py-4">
                    <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">
                      {item.label}
                    </dt>
                    <dd className="text-right text-xs font-light leading-relaxed text-white/70">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

/**
 * In-page table of contents. Only the anchors explicitly declared by the page
 * are shown, so empty sections cannot be advertised.
 */
export function SectionIndex({
  items,
  ariaLabel = 'Sections de la page',
}: {
  items: Array<{ id: string; label: string; index?: string }>;
  ariaLabel?: string;
}) {
  if (items.length === 0) return null;

  return (
    <nav aria-label={ariaLabel} className="border-b border-white/10">
      <ol className="flex gap-8 overflow-x-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              className="group flex items-baseline gap-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/40 transition-colors hover:text-gold"
            >
              {item.index && <span className="font-mono text-[10px] text-gold/40 group-hover:text-gold">{item.index}</span>}
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Honest placeholder used when a CMS collection has not been populated yet.
 * `note` is reserved for source/provenance messaging.
 */
export function EmptyState({
  title,
  description,
  note,
  action,
}: {
  title: string;
  description?: string;
  note?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start justify-center border border-dashed border-white/15 bg-white/[0.02] px-8 py-14 text-left">
      <span className="mb-6 flex h-10 w-10 items-center justify-center border border-gold/30 font-mono text-xs text-gold/60">
        —
      </span>
      <h3 className="font-serif text-2xl font-light text-white/80">{title}</h3>
      {description && (
        <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-white/40">{description}</p>
      )}
      {note && <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-white/25">{note}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function SectionLabel({
  index,
  children,
}: {
  index?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex items-center gap-4 border-b border-white/10 pb-4">
      {index && <span className="font-mono text-[10px] tracking-[0.3em] text-gold/60">{index}</span>}
      <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">{children}</h2>
    </div>
  );
}

export function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-6 flex items-start gap-2 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/25">
      <span aria-hidden="true" className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-gold/50" />
      <span>{children}</span>
    </p>
  );
}
