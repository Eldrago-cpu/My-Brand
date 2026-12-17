import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { IMAGES, PROJECTS, SITE, type CategoryId, type Project } from './data/projects';
import { toggleServiceSelection, type FilterValue } from './utils/portfolio';
import { mergePortfolioProjects } from './utils/googleDrive';
import { useActiveSection } from './hooks/useActiveSection';
import { useGoogleDriveSync } from './hooks/useGoogleDriveSync';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DisciplineMarquee } from './components/DisciplineMarquee';
import { WorkSection } from './components/WorkSection';
import { VideoCategoriesSection } from './components/VideoCategoriesSection';
import { ImageGallerySection } from './components/ImageGallerySection';
import { ProcessSection } from './components/ProcessSection';
import { ServicesSection } from './components/ServicesSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CaseStudyModal } from './components/CaseStudyModal';
import { PointerSpotlight } from './components/PointerSpotlight';
import {
  applyThemeToDocument,
  persistTheme,
  readStoredTheme,
  type Theme,
} from './utils/theme';

const OBSERVED_SECTIONS = ['home', 'work', 'videos', 'process', 'services', 'about', 'contact'];

function isNotFoundLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('404')) return true;
  const segments = window.location.pathname
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean);
  if (segments.length === 0) return false;
  if (segments.length === 1 && segments[0] === 'index.html') return false;
  if (segments[segments.length - 1] === '404' || segments[segments.length - 1] === '404.html') {
    return true;
  }
  // Single-segment paths (e.g. GitHub Pages /repo-name/) render the portfolio normally.
  // Deeper unrecognized sub-paths show the designed 404 state.
  if (segments.length >= 2 && segments[segments.length - 1] !== 'index.html') {
    return true;
  }
  return false;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());
  const [notFound, setNotFound] = useState<boolean>(() => isNotFoundLocation());
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const backgroundShellRef = useRef<HTMLDivElement | null>(null);

  const activeSection = useActiveSection(OBSERVED_SECTIONS, 'home');
  const driveSync = useGoogleDriveSync();

  const { projects: activeProjects, newDriveCount } = useMemo(
    () => mergePortfolioProjects(PROJECTS, driveSync.driveProjects, driveSync.sourceMode),
    [driveSync.driveProjects, driveSync.sourceMode],
  );

  useEffect(() => {
    applyThemeToDocument(theme);
    persistTheme(theme);
  }, [theme]);

  useEffect(() => {
    const shell = backgroundShellRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (!shell) return;
    shell.inert = Boolean(selectedProject);
  }, [selectedProject]);

  const handleReturnHome = useCallback(() => {
    setNotFound(false);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState({}, '', './');
    }
  }, []);

  const handleSelectCategoryFromVideos = useCallback((categoryId: CategoryId) => {
    setActiveFilter(categoryId);
    const workEl = document.getElementById('work');
    if (workEl) {
      workEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleToggleService = useCallback((serviceTitle: string) => {
    setSelectedServices((current) => toggleServiceSelection(current, serviceTitle));
  }, []);

  const handleProceedToContact = useCallback(() => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleClearServices = useCallback(() => {
    setSelectedServices([]);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <PointerSpotlight />
        <Header activeSection="home" theme={theme} onThemeChange={setTheme} />
        <main className="flex-1 flex items-center justify-center px-5 sm:px-8 lg:px-14 py-24">
          <div className="max-w-[540px] w-full border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12">
            <p className="text-[0.875rem] font-semibold text-[var(--mark)] tabular-nums">404</p>
            <h1 className="mt-3 font-serif text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.08] text-[var(--text)]">
              That reel isn’t in the archive
            </h1>
            <p className="mt-4 text-[1rem] leading-[1.65] text-[var(--text-muted)]">
              The page you requested does not exist on {SITE.brand}. Return to the main catalogue to
              browse all 24 directed AI films and campaigns.
            </p>
            <button
              type="button"
              onClick={handleReturnHome}
              className="mt-8 inline-flex min-h-[48px] items-center gap-2.5 bg-[var(--accent)] px-6 py-3 text-[0.9375rem] font-semibold text-[var(--surface)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to portfolio</span>
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PointerSpotlight />
      <div ref={backgroundShellRef}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-[var(--accent)] focus:px-4 focus:py-2.5 focus:text-[var(--surface)] focus:text-[0.875rem] focus:font-semibold"
        >
          Skip to content
        </a>

        <Header activeSection={activeSection} theme={theme} onThemeChange={setTheme} />

        <main id="main-content">
          <Hero projects={activeProjects} onSelectProject={setSelectedProject} />

          <DisciplineMarquee />

          <WorkSection
            projects={activeProjects}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onSelectProject={setSelectedProject}
            driveSync={driveSync}
            newDriveCount={newDriveCount}
            archiveCount={PROJECTS.length}
          />

          <VideoCategoriesSection
            projects={activeProjects}
            onSelectCategory={handleSelectCategoryFromVideos}
            onSelectProject={setSelectedProject}
          />

          <ImageGallerySection images={IMAGES} />

          <ProcessSection />

          <ServicesSection
            selectedServices={selectedServices}
            onToggleService={handleToggleService}
            onProceedToContact={handleProceedToContact}
            onClearServices={handleClearServices}
          />

          <AboutSection />

          <ContactSection
            selectedServices={selectedServices}
            onRemoveService={handleToggleService}
            onClearServices={handleClearServices}
          />
        </main>

        <Footer />
      </div>

      <CaseStudyModal
        project={selectedProject}
        allProjects={activeProjects}
        onClose={handleCloseModal}
        onSelectProject={setSelectedProject}
        driveAccessToken={driveSync.accessToken}
        onDriveAuthExpired={driveSync.handleAuthExpired}
      />
    </div>
  );
}
