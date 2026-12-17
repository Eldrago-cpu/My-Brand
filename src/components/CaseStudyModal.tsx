import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { CATEGORIES, type Project } from '../data/projects';
import {
  formatAspectLabel,
  getCategoryById,
  getNextProject,
  getPreviousProject,
  getVisibleCaseStudySections,
} from '../utils/portfolio';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { ProjectMedia } from './ProjectMedia';

interface CaseStudyModalProps {
  project: Project | null;
  allProjects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
  driveAccessToken?: string | null;
  onDriveAuthExpired?: (message?: string) => void;
}

export function CaseStudyModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
  driveAccessToken = null,
  onDriveAuthExpired,
}: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = Boolean(project);
  const prevProject = project ? getPreviousProject(allProjects, project.id) : null;
  const nextProject = project ? getNextProject(allProjects, project.id) : null;

  useFocusTrap({
    active: isOpen,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onEscape: onClose,
  });

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!project) return;
    const onArrowNav = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'VIDEO' || target.tagName === 'INPUT')) return;
      if (event.key === 'ArrowRight' && nextProject && nextProject.id !== project.id) {
        onSelectProject(nextProject);
      } else if (event.key === 'ArrowLeft' && prevProject && prevProject.id !== project.id) {
        onSelectProject(prevProject);
      }
    };
    window.addEventListener('keydown', onArrowNav);
    return () => window.removeEventListener('keydown', onArrowNav);
  }, [project, prevProject, nextProject, onSelectProject]);

  useEffect(() => {
    if (project && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0 });
    }
  }, [project?.id]);

  if (!project) return null;

  const category = getCategoryById(CATEGORIES, project.category);
  const visible = getVisibleCaseStudySections(project);
  const projectIndex = allProjects.findIndex((item) => item.id === project.id);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--surface-cinema)]/80 p-0 sm:p-6 lg:p-10"
    >
      <div
        ref={scrollContainerRef}
        className="relative h-full sm:h-auto sm:max-h-[92svh] w-full max-w-[1160px] overflow-y-auto bg-[var(--surface)] border-0 sm:border border-[var(--line)] shadow-[0_24px_64px_-24px_rgba(11,22,36,0.45)]"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--bg)] px-5 sm:px-10 py-3.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem] font-medium text-[var(--text-muted)] min-w-0">
            <span className="font-semibold text-[var(--accent)] truncate">
              {category?.title ?? 'Selected work'}
            </span>
            {projectIndex >= 0 && (
              <span className="tabular-nums">
                {projectIndex + 1} of {allProjects.length}
              </span>
            )}
            {project.source === 'google-drive' && <span>Google Drive</span>}
            {project.durationLabel && <span className="tabular-nums">{project.durationLabel}</span>}
            {project.year && <span className="tabular-nums">{project.year}</span>}
            <span className="tabular-nums">{formatAspectLabel(project.aspect)}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-[0.875rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--mark)] hover:text-[var(--mark)]"
          >
            <span>Close</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <article className="px-5 sm:px-10 lg:px-14 py-8 sm:py-12">
          <h2
            id="case-study-title"
            className="font-serif text-[clamp(2.125rem,4.5vw,4rem)] leading-[1.06] text-[var(--text)]"
          >
            {project.title}
          </h2>
          <p className="mt-4 max-w-[58ch] text-[1rem] sm:text-[1.0625rem] leading-[1.68] text-[var(--text-muted)]">
            {project.description}
          </p>

          <div className="mt-8">
            <ProjectMedia
              project={project}
              mode="case-study"
              driveAccessToken={driveAccessToken}
              onDriveAuthExpired={onDriveAuthExpired}
            />
          </div>

          {visible.concept && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                Concept
              </h3>
              <p className="text-[1rem] leading-[1.7] text-[var(--text)]">{project.concept}</p>
            </div>
          )}

          {visible.direction && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                Creative direction
              </h3>
              <p className="text-[1rem] leading-[1.7] text-[var(--text)]">{project.direction}</p>
            </div>
          )}

          {visible.role && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                My contributions
              </h3>
              <ul className="space-y-2 text-[1rem] text-[var(--text)]">
                {project.role.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {visible.process && project.process && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                Production process
              </h3>
              <ol className="space-y-3 text-[1rem] text-[var(--text)]">
                {project.process.map((step, index) => (
                  <li key={`${step}-${index}`} className="flex gap-4">
                    <span className="font-serif text-[1.25rem] leading-none text-[var(--accent)] tabular-nums">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {visible.tools && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                Tools &amp; technology
              </h3>
              <p className="text-[1rem] text-[var(--text)]">{project.tools.join(', ')}</p>
            </div>
          )}

          {visible.gallery && project.gallery && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[var(--line)] pt-7">
              <h3 className="font-sans text-[0.875rem] font-semibold text-[var(--accent)]">
                Final output
              </h3>
              <div className="space-y-4">
                {project.gallery.map((src, index) => (
                  <img
                    key={`${src}-${index}`}
                    src={src}
                    alt={`${project.title} frame ${index + 1}`}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full border border-[var(--line)] object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {nextProject && nextProject.id !== project.id && (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 items-center border-t border-[var(--line)] pt-8">
              <span className="text-[0.875rem] font-semibold text-[var(--text-muted)]">
                Continue screening
              </span>
              <div className="flex flex-wrap items-center justify-between gap-3">
                {prevProject && prevProject.id !== project.id && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(prevProject)}
                    className="group inline-flex min-h-[48px] items-center gap-2.5 border border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-[0.875rem] font-medium text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <ArrowLeft
                      className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                    <span>{prevProject.title}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectProject(nextProject)}
                  className="group inline-flex min-h-[48px] items-center gap-3 bg-[var(--accent)] px-6 py-3 text-[0.9375rem] font-semibold text-[var(--surface)] transition-colors duration-200 hover:bg-[var(--accent-hover)]"
                >
                  <span>{nextProject.title}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
