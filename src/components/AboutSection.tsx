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
      className="border-t border-[#cfe2f3] bg-[#f7fafd] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] gap-12 lg:gap-20 items-start">
          <div>
            <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
              <span>About</span>
            </p>
            <h2
              id="about-heading"
              className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829]"
            >
              Think. Direct. <em className="italic text-[#0284c7]">Produce</em>
              <span className="text-[#e63228]">.</span>
            </h2>

            <div
              role="group"
              aria-label="Creative philosophy pillars"
              className="mt-9 flex flex-col divide-y divide-[#cfe2f3] border-y border-[#cfe2f3]"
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
                    className={`group flex min-h-[56px] items-baseline justify-between py-4 px-2 text-left transition-colors ${
                      isFocused
                        ? 'bg-[#ebf5fe] text-[#0369a1]'
                        : 'text-[#0c1829] hover:text-[#0369a1]'
                    }`}
                  >
                    <span className="font-serif italic text-[28px] sm:text-[32px] leading-snug">
                      {pillar.label}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tracking-[0.18em] uppercase tabular-nums transition-colors ${
                        isFocused ? 'text-[#c81e17]' : 'text-[#4b6079]'
                      }`}
                    >
                      0{pillar.id + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Offset Sky-Framed Editorial Manifesto Block */}
          <div className="relative lg:mt-6">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute -right-3 -bottom-3 h-full w-full border border-[#bae6fd] bg-[#d6ecfc]"
            />
            <div className="relative border border-[#cfe2f3] bg-[#ffffff] p-7 sm:p-10 lg:p-12 shadow-[0_24px_48px_-28px_rgba(12,24,41,0.16)]">
              <div className="space-y-6 text-[16px] sm:text-[17px] leading-[1.78]">
                {PARAGRAPHS.map((paragraph, idx) => {
                  const dimmed = focusedPillar !== null && focusedPillar !== idx;
                  const highlighted = focusedPillar === idx;
                  return (
                    <p
                      key={idx}
                      className={`transition-colors duration-200 ${
                        highlighted
                          ? 'text-[#0c1829] font-medium'
                          : dimmed
                            ? 'text-[#4b6079]'
                            : 'text-[#1e334a]'
                      }`}
                    >
                      {paragraph}
                    </p>
                  );
                })}

                <blockquote className="pt-6 border-t border-[#cfe2f3] font-serif italic text-[clamp(24px,2.4vw,32px)] leading-[1.32] text-[#0c1829]">
                  <span aria-hidden="true" className="text-[#c81e17] not-italic mr-1">
                    “
                  </span>
                  I believe the value of AI isn’t simply in what it can generate, but in what a
                  creative mind can make possible with it.
                  <span aria-hidden="true" className="text-[#c81e17] not-italic ml-0.5">
                    ”
                  </span>
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
