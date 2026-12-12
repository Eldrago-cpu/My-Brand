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
      className="bg-[var(--surface-sky)] py-5"
    >
      <ul className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-2.5 px-4 sm:px-8 lg:px-14 text-[0.875rem] font-medium text-[var(--text)]">
        {DISCIPLINES.map((label) => (
          <li key={label} className="whitespace-nowrap">
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
