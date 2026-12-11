import { useCallback, useEffect, useRef, useState } from 'react';
import { IMAGES, PROJECTS, type CategoryId, type Project } from './data/projects';
import { toggleServiceSelection, type FilterValue } from './utils/portfolio';
import { useActiveSection } from './hooks/useActiveSection';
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

const OBSERVED_SECTIONS = ['home', 'work', 'videos', 'process', 'services', 'about', 'contact'];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const backgroundShellRef = useRef<HTMLDivElement | null>(null);

  const activeSection = useActiveSection(OBSERVED_SECTIONS, 'home');

  // Keep background page inert while modal dialog is open for assistive technology & keyboard users
  useEffect(() => {
    const shell = backgroundShellRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (!shell) return;
    shell.inert = Boolean(selectedProject);
  }, [selectedProject]);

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

  return (
    <div className="min-h-screen bg-[#f7fafd] text-[#0c1829]">
      <div ref={backgroundShellRef}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-[#0369a1] focus:px-4 focus:py-2.5 focus:text-[#ffffff] focus:text-xs focus:font-semibold focus:uppercase focus:tracking-[0.16em]"
        >
          Skip to content
        </a>

        <Header activeSection={activeSection} />

        <main id="main-content">
          <Hero onSelectProject={setSelectedProject} />

          <DisciplineMarquee />

          <WorkSection
            projects={PROJECTS}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onSelectProject={setSelectedProject}
          />

          <VideoCategoriesSection
            projects={PROJECTS}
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
        allProjects={PROJECTS}
        onClose={handleCloseModal}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}
