import { site } from '../content/site';
import { RevealOnScroll } from './RevealOnScroll';
import { SectionLabel } from './SectionLabel';

export function WhyNotLLM() {
  const s = site.whyNotLLM;

  return (
    <section id="why-not-llm" className="relative py-28 md:py-36">
      <div className="container-x">
        <SectionLabel index={s.eyebrow} title={s.title} intro={s.intro} />

        <div className="grid grid-cols-1 gap-px border border-ink-border bg-ink-border md:grid-cols-2 lg:grid-cols-3">
          {s.cards.map((c, i) => (
            <RevealOnScroll key={c.num} delay={(i % 3) * 0.06} className="bg-ink-bg">
              <article className="group relative flex h-full flex-col p-8 md:p-9">
                <div className="micro-label mb-6 text-accent">{c.num}</div>
                <h3 className="font-sans text-lg tracking-tight text-ink-text md:text-xl">
                  {c.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink-dim">
                  {c.body}
                </p>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
              </article>
            </RevealOnScroll>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border border-t-0 border-ink-border bg-ink-bg px-8 py-6">
          <p className="font-serif text-lg italic text-ink-dim md:text-xl">{s.footer.text}</p>
          <p className="font-mono text-[11px] tracking-micro text-accent">{s.footer.stat}</p>
        </div>
      </div>
    </section>
  );
}
