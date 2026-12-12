import { useState } from 'react';
import { ArrowRight, ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { CATEGORIES, type Project } from '../data/projects';
import {
  filterProjects,
  formatAspectLabel,
  getCategoryById,
  getCategoryCounts,
  isPortraitAspect,
  type FilterValue,
  type WorkViewMode,
} from '../utils/portfolio';
import { ProjectMedia } from './ProjectMedia';

interface WorkSectionProps {
  projects: Project[];
  activeFilter: FilterValue;
  onFilterChange: (filter: FilterValue) => void;
  onSelectProject: (project: Project) => void;
}

function getGridSpanClass(layout: Project['layout'], isFiltered: boolean): string {
  if (isFiltered) {
    return layout === 'f' || layout === 'h' ? 'md:col-span-6' : 'md:col-span-4';
  }
  switch (layout) {
    case 'f':
      return 'md:col-span-12';
    case 'w':
      return 'md:col-span-7';
    case 's':
      return 'md:col-span-5';
    case 'h':
      return 'md:col-span-6';
    case 't':
    default:
      return 'md:col-span-4';
  }
}

function getCenterStaggerIds(visibleProjects: Project[], isFiltered: boolean): Set<string> {
  const staggered = new Set<string>();
  if (isFiltered) return staggered;

  let tRunCount = 0;
  for (const project of visibleProjects) {
    if (project.layout === 't') {
      if (tRunCount % 3 === 1) {
        staggered.add(project.id);
      }
      tRunCount += 1;
    } else {
      tRunCount = 0;
    }
  }
  return staggered;
}

export function WorkSection({
  projects,
  activeFilter,
  onFilterChange,
  onSelectProject,
}: WorkSectionProps) {
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<WorkViewMode>('grid');
  const [indexPreviewId, setIndexPreviewId] = useState<string>(projects[0]?.id ?? '');

  const visibleProjects = filterProjects(projects, activeFilter);
  const counts = getCategoryCounts(projects, CATEGORIES);
  const isFiltered = activeFilter !== 'all';
  const centerStaggerIds = getCenterStaggerIds(visibleProjects, isFiltered);

  const activeIndexProject =
    visibleProjects.find((item) => item.id === indexPreviewId) ?? visibleProjects[0] ?? null;

  const activeFilterLabel =
    activeFilter === 'all'
      ? 'all categories'
      : (getCategoryById(CATEGORIES, activeFilter)?.shortLabel ?? activeFilter);

  const filterButtons: Array<{ id: FilterValue; label: string }> = [
    { id: 'all', label: 'All' },
    ...CATEGORIES.map((category) => ({
      id: category.id as FilterValue,
      label: category.shortLabel,
    })),
  ];

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--bg)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            id="work-heading"
            className="font-serif text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.04] text-[var(--text)] max-w-[16ch]"
          >
            Selected films, campaigns &amp; worlds.
          </h2>

          <p className="max-w-[46ch] text-[1rem] sm:text-[1.0625rem] leading-[1.55] text-[var(--text-muted)]">
            Every film below opens into a full screening player with aspect specifications and
            production notes.
          </p>
        </div>

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          Showing {visibleProjects.length}{' '}
          {visibleProjects.length === 1 ? 'project' : 'projects'} in {activeFilterLabel}.
        </p>

        {/* Filter Bar + Layout Switcher */}
        <div className="mt-12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {filterButtons.map((btn) => {
              const pressed = activeFilter === btn.id;
              const count = counts[btn.id] ?? 0;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={pressed}
                  aria-label={`${btn.label} (${count} ${count === 1 ? 'project' : 'projects'})`}
                  onClick={() => onFilterChange(btn.id)}
                  className={`min-h-[44px] px-3.5 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                    pressed
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--line-ui)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{btn.label}</span>{' '}
                  <span aria-hidden="true" className="ml-1 tabular-nums text-[0.8125rem] opacity-85">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Switch project layout"
            className="inline-flex self-start lg:self-auto border border-[var(--line)] bg-[var(--surface)] p-1 shrink-0"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                viewMode === 'grid'
                  ? 'bg-[var(--text)] text-[var(--surface)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'index'}
              onClick={() => setViewMode('index')}
              className={`inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                viewMode === 'index'
                  ? 'bg-[var(--text)] text-[var(--surface)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>Director’s index</span>
            </button>
          </div>
        </div>

        {/* View 1: Varied Editorial Film Grid (no decorative numbers, no shadows, no middots) */}
        {visibleProjects.length > 0 && viewMode === 'grid' && (
          <div
            data-testid="work-grid"
            className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-x-6 lg:gap-x-8 gap-y-12 lg:gap-y-16 items-start"
          >
            {visibleProjects.map((project) => {
              const category = getCategoryById(CATEGORIES, project.category);
              const categoryShort = category?.shortLabel ?? 'Film';
              const spanClass = getGridSpanClass(project.layout, isFiltered);
              const isFeaturedSplit = !isFiltered && project.layout === 'f';
              const offsetClass = centerStaggerIds.has(project.id) ? 'md:mt-8' : '';

              return (
                <article key={project.id} className={`${spanClass} ${offsetClass}`}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    onPointerEnter={() => setHoveredProjectId(project.id)}
                    onPointerLeave={() =>
                      setHoveredProjectId((current) => (current === project.id ? null : current))
                    }
                    onFocus={() => setHoveredProjectId(project.id)}
                    onBlur={() =>
                      setHoveredProjectId((current) => (current === project.id ? null : current))
                    }
                    aria-label={`Open case study: ${project.title}`}
                    className="group block w-full bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 text-left transition-colors duration-200 hover:border-[var(--line-ui)]"
                  >
                    {isFeaturedSplit ? (
                      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-6 lg:gap-10 items-center">
                        <ProjectMedia
                          project={project}
                          mode="card"
                          isPreviewActive={hoveredProjectId === project.id}
                          categoryLabel={categoryShort}
                        />

                        <div className="flex flex-col justify-between h-full py-2">
                          <div>
                            <p className="text-[0.875rem] font-medium text-[var(--text-muted)]">
                              <span>{categoryShort}</span>{' '}
                              <span className="ml-2.5 tabular-nums">
                                {formatAspectLabel(project.aspect)}
                              </span>
                            </p>

                            <h3 className="mt-3 font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.06] text-[var(--text)] transition-colors duration-200 group-hover:text-[var(--accent)]">
                              {project.title}
                            </h3>

                            <p className="mt-4 text-[1rem] leading-[1.55] text-[var(--text-muted)]">
                              {project.description}
                            </p>
                          </div>

                          <div className="mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-[var(--accent)] transition-colors duration-200 group-hover:text-[var(--mark)]">
                            <span>Watch case study</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <ProjectMedia
                          project={project}
                          mode="card"
                          isPreviewActive={hoveredProjectId === project.id}
                          categoryLabel={categoryShort}
                        />

                        <div className="mt-4 flex items-baseline justify-between gap-3">
                          <span className="text-[0.8125rem] font-medium text-[var(--text-muted)] truncate">
                            {categoryShort}
                          </span>
                          <span className="text-[0.8125rem] font-medium text-[var(--text-muted)] tabular-nums shrink-0">
                            {formatAspectLabel(project.aspect)}
                          </span>
                        </div>

                        <h3 className="mt-1.5 font-serif text-[clamp(1.5rem,2.1vw,1.9rem)] leading-[1.12] text-[var(--text)] transition-colors duration-200 group-hover:text-[var(--accent)]">
                          {project.title}
                        </h3>

                        <p className="mt-2 max-w-[54ch] text-[0.9375rem] leading-[1.5] text-[var(--text-muted)]">
                          {project.description}
                        </p>
                      </div>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* View 2: Director's Ledger Index (hairline table rows justified per Rule 5) */}
        {visibleProjects.length > 0 && viewMode === 'index' && (
          <div
            data-testid="work-index"
            className="mt-10 grid grid-cols-1 lg:grid-cols-[1.28fr_0.72fr] gap-8 lg:gap-12 items-start"
          >
            <div className="border-t border-[var(--line)] bg-[var(--surface)]">
              {visibleProjects.map((project) => {
                const category = getCategoryById(CATEGORIES, project.category);
                const isActive = activeIndexProject?.id === project.id;

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    onPointerEnter={() => setIndexPreviewId(project.id)}
                    onFocus={() => setIndexPreviewId(project.id)}
                    aria-label={`Open case study: ${project.title}`}
                    className={`group flex w-full items-center justify-between gap-4 border-b border-[var(--line)] px-4 sm:px-5 py-5 text-left transition-colors duration-150 ${
                      isActive ? 'bg-[var(--surface-sky)]' : 'hover:bg-[var(--bg)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <h3
                        className={`font-serif text-[1.625rem] sm:text-[1.95rem] leading-tight truncate transition-colors duration-150 ${
                          isActive
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--text)] group-hover:text-[var(--accent)]'
                        }`}
                      >
                        {project.title}
                      </h3>
                      <p className="mt-1 text-[0.9375rem] text-[var(--text-muted)] truncate">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-5 shrink-0">
                      <span className="hidden sm:inline text-[0.8125rem] font-medium text-[var(--text-muted)]">
                        {category?.shortLabel ?? 'Film'}
                      </span>
                      <span className="hidden sm:inline text-[0.8125rem] font-medium text-[var(--text-muted)] tabular-nums">
                        {formatAspectLabel(project.aspect)}
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 transition-transform duration-150 ${
                          isActive
                            ? 'text-[var(--mark)] translate-x-0.5 -translate-y-0.5'
                            : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {activeIndexProject && (
              <div className="hidden lg:block sticky top-24 border border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="mb-4 flex items-center justify-between text-[0.875rem] font-medium text-[var(--text-muted)]">
                  <span>Screening preview</span>
                  <span className="tabular-nums text-[var(--text)]">
                    {formatAspectLabel(activeIndexProject.aspect)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProject(activeIndexProject)}
                  aria-label={`Open previewed case study: ${activeIndexProject.title}`}
                  className="group block w-full text-left"
                >
                  <div className="flex h-[340px] items-center justify-center bg-[var(--surface-cinema)] p-4">
                    <div
                      className={
                        isPortraitAspect(activeIndexProject.aspect)
                          ? 'h-full aspect-[9/16]'
                          : 'w-full aspect-[16/9]'
                      }
                    >
                      <ProjectMedia
                        project={activeIndexProject}
                        mode="card"
                        isPreviewActive={true}
                        categoryLabel={
                          getCategoryById(CATEGORIES, activeIndexProject.category)?.shortLabel
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <p className="font-serif text-[1.625rem] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors duration-150">
                      {activeIndexProject.title}
                    </p>
                    <span className="text-[0.875rem] font-medium text-[var(--accent)] group-hover:text-[var(--mark)] whitespace-nowrap shrink-0 transition-colors duration-150">
                      Watch →
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.9375rem] leading-[1.5] text-[var(--text-muted)]">
                    {activeIndexProject.description}
                  </p>
                </button>
              </div>
            )}
          </div>
        )}

        {visibleProjects.length === 0 && (
          <div className="mt-12 border border-[var(--line)] bg-[var(--surface)] p-10 text-center">
            <p className="font-serif text-[1.625rem] text-[var(--text)]">
              No projects in this category yet.
            </p>
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className="mt-4 min-h-[44px] px-5 text-[0.9375rem] font-medium text-[var(--accent)] hover:underline"
            >
              Show all projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
