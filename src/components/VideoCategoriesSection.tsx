import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { CATEGORIES, type CategoryId, type Project } from '../data/projects';
import { formatAspectLabel, getCategoryCounts } from '../utils/portfolio';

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
      className="bg-[var(--surface-sky)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            id="videos-heading"
            className="font-serif text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.04] text-[var(--text)] max-w-[16ch]"
          >
            AI video production, from idea to final cut.
          </h2>

          <p className="max-w-[46ch] text-[1rem] sm:text-[1.0625rem] leading-[1.55] text-[var(--text-muted)]">
            From first concept through visual development, video generation, edit and delivery
            across five disciplines.
          </p>
        </div>

        <div className="mt-14 space-y-4">
          {CATEGORIES.map((category) => {
            const count = counts[category.id] ?? 0;
            const categoryProjects = projects.filter((p) => p.category === category.id);
            const isExpanded = expandedId === category.id;

            return (
              <div
                key={category.id}
                className={`transition-colors duration-200 ${
                  isExpanded
                    ? 'bg-[var(--surface)] border border-[var(--line)]'
                    : 'bg-[var(--bg)] hover:bg-[var(--surface)]'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.45fr] gap-5 lg:gap-12 p-6 sm:p-8">
                  <div>
                    <h3 className="font-serif text-[clamp(1.65rem,2.4vw,2.15rem)] leading-[1.1] text-[var(--text)]">
                      {category.title}
                    </h3>
                    <p className="mt-2 text-[0.875rem] font-medium text-[var(--text-muted)] tabular-nums">
                      {count} {count === 1 ? 'film' : 'films'}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <p className="max-w-[58ch] text-[1rem] leading-[1.55] text-[var(--text)]">
                      {category.text}
                    </p>

                    <p className="text-[0.875rem] text-[var(--text-muted)]">
                      {category.disciplines.join(', ')}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 pt-2">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`category-strip-${category.id}`}
                        onClick={() =>
                          setExpandedId((current) =>
                            current === category.id ? null : category.id,
                          )
                        }
                        className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-[0.875rem] font-medium transition-colors duration-150 ${
                          isExpanded
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                            : 'border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--text)]'
                        }`}
                      >
                        <span>{isExpanded ? 'Hide films' : 'Preview films'}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCategory(category.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-[var(--accent)] transition-colors duration-150 hover:text-[var(--mark)]"
                      >
                        <span>Filter in selected work</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick-Launch Film Strip with Real Poster Stills */}
                {isExpanded && categoryProjects.length > 0 && (
                  <div
                    id={`category-strip-${category.id}`}
                    className="border-t border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categoryProjects.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectProject(item)}
                          className="group flex items-start gap-4 border border-[var(--line)] bg-[var(--surface)] p-4 text-left transition-colors duration-150 hover:border-[var(--line-ui)]"
                        >
                          {item.poster && (
                            <img
                              src={item.poster}
                              alt=""
                              width={80}
                              height={80}
                              loading="lazy"
                              decoding="async"
                              className="h-16 w-16 shrink-0 object-cover bg-[var(--surface-cinema)]"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[0.8125rem] font-medium text-[var(--text-muted)] tabular-nums">
                              {formatAspectLabel(item.aspect)}
                            </p>
                            <p className="mt-0.5 font-serif text-[1.3rem] leading-tight text-[var(--text)] group-hover:text-[var(--accent)] transition-colors duration-150">
                              {item.title}
                            </p>
                            <p className="mt-1 text-[0.875rem] leading-[1.45] text-[var(--text-muted)] line-clamp-2">
                              {item.description}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:text-[var(--mark)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
