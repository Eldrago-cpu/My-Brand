import { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { SITE } from '../data/projects';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { getOppositeTheme, type Theme } from '../utils/theme';

interface HeaderProps {
  activeSection: string;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const NAV_ITEMS = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'videos', label: 'AI Videos', href: '#videos' },
  { id: 'process', label: 'Process', href: '#process' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'about', label: 'About', href: '#about' },
] as const;

const MOBILE_NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home' },
  ...NAV_ITEMS,
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export function Header({ activeSection, theme, onThemeChange }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileDialogRef = useRef<HTMLDivElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useFocusTrap({
    active: menuOpen,
    containerRef: mobileDialogRef,
    initialFocusRef: mobileCloseRef,
    onEscape: closeMenu,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[var(--surface)] border-b border-[var(--line)]'
          : 'bg-[var(--bg)]'
      }`}
    >
      <div className="mx-auto flex h-16 md:h-[72px] max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-8 lg:px-14">
        <a
          href="#home"
          onClick={closeMenu}
          aria-label="TheAIpro home"
          className="inline-flex min-h-[44px] items-center font-serif text-[1.65rem] leading-none tracking-[-0.02em] text-[var(--text)] whitespace-nowrap shrink-0"
        >
          The<span className="italic text-[var(--accent)]">AI</span>pro
          <span className="text-[var(--mark)]">.</span>
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`inline-flex min-h-[44px] items-center text-[0.9375rem] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-200 ${
                  isActive
                    ? 'text-[var(--text)] border-[var(--mark)]'
                    : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Color theme"
            className="hidden md:inline-flex items-center border border-[var(--line)] bg-[var(--surface)] p-1 shrink-0"
          >
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => onThemeChange('light')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 px-2.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'light'
                  ? 'bg-[var(--text)] text-[var(--surface)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => onThemeChange('dark')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 px-2.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'dark'
                  ? 'bg-[var(--text)] text-[var(--surface)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>

          <a
            href="#contact"
            aria-current={activeSection === 'contact' ? 'location' : undefined}
            className={`hidden md:inline-flex min-h-[44px] items-center justify-center px-5 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
              activeSection === 'contact'
                ? 'bg-[var(--mark)] text-[var(--surface)]'
                : 'bg-[var(--accent)] text-[var(--surface)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => onThemeChange(getOppositeTheme(theme))}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] shrink-0 transition-colors duration-150 hover:border-[var(--line-ui)]"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-end text-[0.9375rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0"
          >
            Menu
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          ref={mobileDialogRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] md:hidden bg-[var(--bg)] flex flex-col"
        >
          <div className="flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-4 sm:px-8 shrink-0">
            <a
              href="#home"
              onClick={closeMenu}
              aria-label="TheAIpro home"
              className="inline-flex min-h-[44px] items-center font-serif text-[1.65rem] leading-none tracking-[-0.02em] text-[var(--text)]"
            >
              The<span className="italic text-[var(--accent)]">AI</span>pro
              <span className="text-[var(--mark)]">.</span>
            </a>

            <button
              ref={mobileCloseRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-end text-[0.9375rem] font-medium text-[var(--text)] hover:text-[var(--mark)]"
            >
              Close
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="flex flex-1 flex-col justify-center overflow-y-auto px-6 py-10"
          >
            <ul className="flex flex-col gap-1">
              {MOBILE_NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={closeMenu}
                      className={`flex min-h-[52px] items-baseline justify-between py-3 font-serif text-[2rem] leading-tight transition-colors duration-200 ${
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text)] hover:text-[var(--accent)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="font-sans text-[0.8125rem] font-medium text-[var(--mark)]">
                          Current
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4">
              <span className="text-[0.875rem] font-medium text-[var(--text-muted)]">Theme</span>
              <div
                role="group"
                aria-label="Mobile color theme"
                className="inline-flex items-center border border-[var(--line)] bg-[var(--surface)] p-1"
              >
                <button
                  type="button"
                  aria-pressed={theme === 'light'}
                  onClick={() => onThemeChange('light')}
                  className={`inline-flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-[0.875rem] font-medium transition-colors duration-150 ${
                    theme === 'light'
                      ? 'bg-[var(--text)] text-[var(--surface)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  aria-pressed={theme === 'dark'}
                  onClick={() => onThemeChange('dark')}
                  className={`inline-flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-[0.875rem] font-medium transition-colors duration-150 ${
                    theme === 'dark'
                      ? 'bg-[var(--text)] text-[var(--surface)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>
            </div>
            <p className="mt-8 text-[0.875rem] text-[var(--text-muted)]">{SITE.roleLine}</p>
          </nav>
        </div>
      )}
    </header>
  );
}
