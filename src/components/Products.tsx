import type { ComponentType } from 'react';
import { site, type Product } from '../content/site';
import { Lattice } from '../visuals/Lattice';
import { TokenStream } from '../visuals/TokenStream';
import { VizFrame } from '../visuals/VizFrame';
import { RevealOnScroll } from './RevealOnScroll';
import { SectionLabel } from './SectionLabel';

const statusStyle: Record<string, { pill: string; dot?: string }> = {
  'Live · Private Beta': { pill: 'border-[#5FB98E]/40 text-[#5FB98E]', dot: 'bg-[#5FB98E]' },
  'Now Live': { pill: 'border-accent/40 text-accent', dot: 'bg-accent' },
  'Research Preview': { pill: 'border-accent/40 text-accent' },
  'Private Beta': { pill: 'border-ink-border text-ink-text' },
  'Open Source': { pill: 'border-accent/40 text-accent', dot: 'bg-accent' },
  'In Development': { pill: 'border-ink-border text-ink-muted' },
};

const VIZ: Record<string, { C: ComponentType<{ className?: string }>; tag: string; meta: string }> = {
  KoeCode: { C: TokenStream, tag: 'koecode · voice', meta: 'intent → code' },
  MoltCode: { C: Lattice, tag: 'moltcode · xform', meta: 'repo-scale' },
};

export function Products() {
  return (
    <section id="products" className="relative py-28 md:py-36">
      <div className="container-x">
        <SectionLabel index={site.products.label} title="Products from the lab floor." intro={site.products.intro} />

        <div className="space-y-px border-t border-ink-border bg-ink-border">
          {site.products.items.map((p, i) => {
            const reverse = i % 2 === 1;
            return (
              <RevealOnScroll key={p.codename} delay={i * 0.06}>
                <article className="group grid grid-cols-1 items-stretch gap-px bg-ink-border md:grid-cols-12">
                  <div className={`bg-ink-bg p-8 md:col-span-7 md:p-12 ${reverse ? 'md:order-2' : ''}`}>
                    <div className="flex items-center gap-3">
                      <span className="micro-label text-accent">{p.codename}</span>
                      <span className="h-px w-8 bg-ink-border" />
                      <StatusPill status={p.status} />
                    </div>

                    <div className="mt-6 font-mono text-[10px] uppercase tracking-micro text-ink-muted">
                      {p.vertical}
                    </div>
                    <h3 className="mt-2 font-sans text-4xl tracking-tight text-ink-text md:text-[56px] md:leading-[1.02]">
                      {p.name}
                    </h3>
                    <p className="mt-4 max-w-xl font-sans text-base leading-relaxed text-ink-dim md:text-lg">
                      {p.body}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {p.url ? (
                        <a
                          href={p.url}
                          {...(p.url.startsWith('/') ? {} : { target: '_blank', rel: 'noreferrer' })}
                          className="group/cta inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-micro text-ink-text transition-colors hover:text-accent"
                        >
                          <span>{p.url.startsWith('/') ? `Visit ${p.name}` : `Visit ${p.url.replace(/^https?:\/\//, '')}`}</span>
                          <span className="transition-transform group-hover/cta:translate-x-0.5">{p.url.startsWith('/') ? '→' : '↗'}</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-micro text-accent">
                          {p.name} · Now live
                        </span>
                      )}
                      <span className="font-mono text-[11px] uppercase tracking-micro text-ink-muted">
                        {p.version} · {p.year}
                      </span>
                    </div>
                  </div>

                  <div className={`bg-ink-bg md:col-span-5 ${reverse ? 'md:order-1' : ''}`}>
                    <ProductPanel product={p} />
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  const s = statusStyle[status] ?? { pill: 'border-ink-border text-ink-dim' };
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-sm border bg-ink-surface/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-micro ${s.pill}`}
    >
      {s.dot && <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />}
      {status}
    </span>
  );
}

function ProductPanel({ product }: { product: Product }) {
  if (product.panel === 'stats' && product.stats) {
    return <SynthStats stats={product.stats} />;
  }
  if (product.panel === 'coverage' && product.coverage) {
    return <PrimeCoverage coverage={product.coverage} />;
  }

  if (product.panel === 'image' && product.image) {
    const { src, alt, label, meta } = product.image;
    return (
      <a href={product.url} className="block h-full p-4 md:p-6">
        <VizFrame label={label} meta={meta} className="h-full">
          <img src={src} alt={alt} loading="lazy" className="block h-[220px] w-full object-cover md:h-[280px]" />
        </VizFrame>
      </a>
    );
  }

  const viz = VIZ[product.name];
  if (!viz) return null;
  const Viz = viz.C;
  return (
    <div className="p-4 md:p-6">
      <VizFrame label={viz.tag} meta={viz.meta} className="h-full">
        <div className="h-[220px] md:h-[280px]">
          <Viz className="block h-full w-full" />
        </div>
      </VizFrame>
    </div>
  );
}

function SynthStats({ stats }: { stats: NonNullable<Product['stats']> }) {
  return (
    <div className="flex h-full flex-col">
      <div className="p-6 md:p-8">
        <div className="micro-label mb-6">{stats.label}</div>
        <div className="grid grid-cols-2 gap-px border border-ink-border bg-ink-border">
          {stats.cells.map((c) => (
            <div key={c.label} className="bg-ink-surface p-5">
              <div className="font-serif text-3xl leading-none text-ink-text">
                {c.value}
                {c.unit && <span className="ml-0.5 text-base text-ink-dim">{c.unit}</span>}
              </div>
              <div className="mt-2 font-mono text-[9px] uppercase leading-relaxed tracking-micro text-ink-muted">
                {c.label}
              </div>
            </div>
          ))}
        </div>
      </div>
      <a
        href={stats.caseStudy.href}
        className="group/cs mt-auto flex items-center justify-between border-t border-ink-border bg-ink-surface/40 px-6 py-4 font-mono text-[10px] uppercase tracking-micro text-ink-dim transition-colors hover:text-accent md:px-8"
      >
        <span>{stats.caseStudy.label}</span>
        <span className="transition-transform group-hover/cs:translate-x-0.5">→</span>
      </a>
    </div>
  );
}

function PrimeCoverage({ coverage }: { coverage: NonNullable<Product['coverage']> }) {
  return (
    <div className="flex h-full flex-col p-6 md:p-8">
      <div className="micro-label mb-5">{coverage.label}</div>
      <div className="flex flex-1 flex-col gap-px">
        {coverage.items.map((item) => (
          <div
            key={item}
            className="flex items-center justify-between border border-ink-border bg-ink-surface px-4 py-3.5"
          >
            <span className="font-sans text-[13px] text-ink-dim">{item}</span>
            <span className="font-mono text-[9px] uppercase tracking-micro text-accent">Live</span>
          </div>
        ))}
      </div>
    </div>
  );
}
