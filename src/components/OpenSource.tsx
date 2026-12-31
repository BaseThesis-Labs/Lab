import { useEffect, useRef } from 'react';
import { site } from '../content/site';
import { VizFrame } from '../visuals/VizFrame';
import { RevealOnScroll } from './RevealOnScroll';
import { SectionLabel } from './SectionLabel';

type Item = (typeof site.openSource.items)[number];

export function OpenSource() {
  const s = site.openSource;

  return (
    <section id="open-source" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="container-x">
        <SectionLabel index={s.label} title={s.title} intro={s.intro} />

        <div className="space-y-px border-t border-ink-border bg-ink-border">
          {s.items.map((p) => (
            <RevealOnScroll key={p.codename}>
              <article className="grid grid-cols-1 items-stretch gap-px bg-ink-border md:grid-cols-12">
                <div className="bg-ink-bg p-8 md:col-span-5 md:p-12">
                  <div className="flex items-center gap-3">
                    <span className="micro-label text-accent">{p.codename}</span>
                    <span className="h-px w-8 bg-ink-border" />
                    <span className="inline-flex items-center gap-2 rounded-sm border border-accent/40 bg-ink-surface/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-micro text-accent">
                      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
                      Open Source · New
                    </span>
                  </div>

                  <div className="mt-6 font-mono text-[10px] uppercase tracking-micro text-ink-muted">
                    {p.vertical}
                  </div>
                  <h3 className="mt-2 font-sans text-4xl tracking-tight text-ink-text md:text-[56px] md:leading-[1.02]">
                    {p.name}
                  </h3>
                  <p className="mt-3 font-serif text-lg italic text-accent md:text-xl">{p.tagline}</p>
                  <p className="mt-5 font-sans text-base leading-relaxed text-ink-dim">{p.body}</p>
                  <p className="mt-4 font-sans text-sm leading-relaxed text-ink-muted">{p.note}</p>

                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {p.repo && (
                      <a
                        href={p.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="group/cta inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-micro text-ink-text transition-colors hover:text-accent"
                      >
                        <span>View on GitHub</span>
                        <span className="transition-transform group-hover/cta:translate-x-0.5">↗</span>
                      </a>
                    )}
                    <span className="font-mono text-[11px] uppercase tracking-micro text-ink-muted">
                      {p.license} · {p.version} · {p.year}
                    </span>
                  </div>
                </div>

                <div className="flex items-center bg-ink-bg p-4 md:col-span-7 md:p-6">
                  <VizFrame label={p.video.label} meta={p.video.meta} className="w-full">
                    <SwarmVideo video={p.video} />
                  </VizFrame>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Muted loop that plays only while on screen; with reduced motion it waits for the viewer to press play. */
function SwarmVideo({ video }: { video: Item['video'] }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <video
      ref={ref}
      className="block aspect-video w-full"
      src={video.src}
      poster={video.poster}
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduce}
      aria-label={video.alt}
    />
  );
}
