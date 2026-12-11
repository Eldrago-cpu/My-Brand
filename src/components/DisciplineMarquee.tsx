const DISCIPLINES = [
  'AI Commercials & Brand Advertising',
  'AI Fashion Films & Luxury Campaigns',
  'AI Cinematic Storytelling',
  'AI UGC & Virtual Influencers',
  'AI Social Media Content',
  'Creative Direction & Concept Development',
] as const;

export function DisciplineMarquee() {
  return (
    <div
      aria-label="Production disciplines"
      className="marquee-shell overflow-hidden border-y border-[#cfe2f3] bg-[#ebf5fe] py-4 px-5 sm:px-0 select-none"
    >
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            data-marquee-clone={dup === 1 ? 'true' : undefined}
            className="flex items-center gap-8 sm:gap-10 pr-8 sm:pr-10 text-[12px] font-semibold tracking-[0.2em] uppercase text-[#0c1829]"
          >
            {DISCIPLINES.map((label) => (
              <span
                key={`${dup}-${label}`}
                className="inline-flex items-center gap-8 sm:gap-10 whitespace-nowrap"
              >
                <span className="transition-colors duration-200 hover:text-[#0369a1]">{label}</span>
                <span aria-hidden="true" className="text-[#c81e17] font-bold">
                  /
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
