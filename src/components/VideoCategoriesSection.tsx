import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { CATEGORIES, type CategoryId, type Project } from '../data/projects';
import { formatAspectLabel, getCategoryCounts } from '../utils/portfolio';
import { updateSpotlightCoords } from '../utils/dom';

interface VideoCategoriesSectionProps {
  projects: Project[];
  onSelectCategory: (categoryId: CategoryId) => void;
  onSelectProject: (project: Project) => void;
}

export function VideoCategoriesSection({
  projects,
  onSelectCategory,
  onSelectProject,
}: VideoCategoriesSectionProps) {
  const [expandedId, setExpandedId] = useState<CategoryId | null>('commercials');
  const counts = getCategoryCounts(projects, CATEGORIES);

  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="border-t border-[#cfe2f3] bg-[#ebf5fe] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
              <span>AI Video Production</span>
            </p>
            <h2
              id="videos-heading"
              className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829] max-w-[15ch]"
            >
              Ideas, taken all the way to <em className="italic text-[#0284c7]">final cut</em>
              <span className="text-[#e63228]">.</span>
            </h2>
          </div>

          <p className="max-w-[46ch] text-[15px] sm:text-[16px] leading-[1.65] text-[#4b6079]">
            From first concept through visual development, video generation, edit and delivery.
            Five disciplines, one production partner.
          </p>
        </div>

        <div className="mt-14 border-t border-[#cfe2f3]">
          {CATEGORIES.map((category) => {
            const count = counts[category.id] ?? 0;
            const categoryProjects = projects.filter((p) => p.category === category.id);
            const isExpanded = expandedId === category.id;

            return (
              <div
                key={category.id}
                onPointerMove={updateSpotlightCoords}
                className={`spotlight-card border-b border-[#cfe2f3] transition-colors duration-200 ${
                  isExpanded
                    ? 'bg-[#ffffff] shadow-[0_14px_34px_-24px_rgba(2,132,199,0.25)]'
                    : 'hover:bg-[#ffffff]/70'
                }`}
              >
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[72px_1.05fr_1.45fr] gap-4 lg:gap-8 py-8 sm:py-9 px-3 sm:px-6">
                  <span
                    className={`font-serif text-[26px] leading-none tabular-nums transition-colors ${
                      isExpanded ? 'text-[#c81e17]' : 'text-[#0369a1]'
                    }`}
                  >
                    {category.number}
                  </span>

                  <div>
                    <h3 className="font-serif text-[clamp(26px,2.5vw,34px)] leading-[1.1] text-[#0c1829]">
                      {category.title}
                    </h3>
                    <p className="mt-2 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#4b6079] tabular-nums">
                      {count} {count === 1 ? 'film' : 'films'}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <p className="max-w-[58ch] text-[15px] leading-[1.68] text-[#1e334a]">
                      {category.text}
                    </p>

                    <p className="text-[12px] font-medium tracking-[0.06em] text-[#4b6079]">
                      {category.disciplines.join(' · ')}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 pt-1">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`category-strip-${category.id}`}
                        onClick={() =>
                          setExpandedId((current) =>
                            current === category.id ? null : category.id,
                          )
                        }
                        className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                          isExpanded
                            ? 'border-[#0369a1] bg-[#0369a1] text-[#ffffff]'
                            : 'border-[#cfe2f3] bg-[#ffffff] text-[#0c1829] hover:border-[#0369a1] hover:text-[#0369a1]'
                        }`}
                      >
                        <span>{isExpanded ? 'Hide reel strip' : 'Preview films'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[#ffffff]' : 'text-[#0369a1]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCategory(category.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1] transition-colors hover:text-[#c81e17]"
                      >
                        <span>View {category.shortLabel.toLowerCase()} projects</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick-Launch Inline Film Strip */}
                {isExpanded && categoryProjects.length > 0 && (
                  <div
                    id={`category-strip-${category.id}`}
                    className="relative z-10 border-t border-[#cfe2f3] bg-[#f7fafd] px-3 sm:px-6 py-5 lg:pl-[96px]"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {categoryProjects.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectProject(item)}
                          className="group flex items-start justify-between gap-3 border border-[#cfe2f3] bg-[#ffffff] p-4 text-left transition-all duration-150 hover:border-[#0369a1] hover:-translate-y-0.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#0369a1] tabular-nums">
                              {formatAspectLabel(item.aspect)} Film
                            </p>
                            <p className="mt-1 font-serif text-[22px] leading-tight text-[#0c1829] group-hover:text-[#0369a1] transition-colors">
                              {item.title}
                            </p>
                            <p className="mt-1 text-[13px] text-[#4b6079] line-clamp-2">
                              {item.description}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[#4b6079] transition-transform duration-150 group-hover:text-[#c81e17] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
