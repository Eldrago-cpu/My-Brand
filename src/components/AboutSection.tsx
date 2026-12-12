import { useState } from 'react';

const PILLARS = [
  { id: 0, label: 'I can think.' },
  { id: 1, label: 'I can direct.' },
  { id: 2, label: 'I can produce.' },
] as const;

const PARAGRAPHS = [
  'I’m a multidisciplinary creative professional working at the intersection of artificial intelligence, storytelling and visual communication.',
  'My work combines creative direction, visual design and emerging AI production technologies to develop content that goes beyond conventional digital imagery.',
  'From cinematic AI films and brand campaigns to character-driven storytelling and visual identities, I approach every project with an emphasis on creative thinking, visual consistency and purposeful execution.',
] as const;

export function AboutSection() {
  const [focusedPillar, setFocusedPillar] = useState<number | null>(null);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-[var(--bg)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-20 items-start">
          <div>
            <h2
              id="about-heading"
              className="font-serif text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.04] text-[var(--text)]"
            >
              Think. Direct. Produce.
            </h2>

            <div
              role="group"
              aria-label="Creative philosophy pillars"
              className="mt-10 flex flex-col gap-2"
            >
              {PILLARS.map((pillar) => {
                const isFocused = focusedPillar === pillar.id;
                return (
                  <button
                    key={pillar.label}
                    type="button"
                    aria-pressed={isFocused}
                    onClick={() =>
                      setFocusedPillar((current) => (current === pillar.id ? null : pillar.id))
                    }
                    onPointerEnter={() => setFocusedPillar(pillar.id)}
                    onPointerLeave={() => setFocusedPillar(null)}
                    className={`flex min-h-[54px] items-center justify-between px-4 py-3 text-left transition-colors duration-150 ${
                      isFocused
                        ? 'bg-[var(--surface-sky)] text-[var(--accent)]'
                        : 'text-[var(--text)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    <span className="font-serif italic text-[1.75rem] sm:text-[2rem] leading-snug">
                      {pillar.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--line)] p-7 sm:p-10 lg:p-12">
            <div className="space-y-6 text-[1.0625rem] sm:text-[1.125rem] leading-[1.6] max-w-[60ch]">
              {PARAGRAPHS.map((paragraph, idx) => {
                const dimmed = focusedPillar !== null && focusedPillar !== idx;
                const highlighted = focusedPillar === idx;
                return (
                  <p
                    key={idx}
                    className={`transition-colors duration-200 ${
                      highlighted
                        ? 'text-[var(--text)] font-medium'
                        : dimmed
                          ? 'text-[var(--text-muted)]'
                          : 'text-[var(--text)]'
                    }`}
                  >
                    {paragraph}
                  </p>
                );
              })}

              {/* Typographic pull quote with hanging quotation mark (no thick left border or random rule) */}
              <blockquote className="pt-8 font-serif italic text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.3] text-[var(--text)] relative pl-6">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-7 font-serif not-italic text-[2.25rem] leading-none text-[var(--mark)]"
                >
                  “
                </span>
                I believe the value of AI isn’t simply in what it can generate, but in what a
                creative mind can make possible with it.”
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
