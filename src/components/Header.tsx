import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface HeaderProps {
  activeSection: string;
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

export function Header({ activeSection }: HeaderProps) {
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
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Automatically close mobile menu if viewport expands to desktop width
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
          ? 'bg-[#ffffff] border-b border-[#cfe2f3]'
          : 'bg-[#f7fafd]/95 border-b border-[#cfe2f3]/60'
      }`}
    >
      <div className="mx-auto flex h-16 md:h-[72px] max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-14">
        {/* Zone 1: Single-line Wordmark (44px vertical touch target) */}
        <a
          href="#home"
          onClick={closeMenu}
          aria-label="TheAIpro home"
          className="inline-flex min-h-[44px] items-center font-serif text-[27px] leading-none tracking-[-0.015em] text-[#0c1829] whitespace-nowrap shrink-0"
        >
          The<span className="text-[#0284c7]">AI</span>pro
          <span className="text-[#e63228]">.</span>
        </a>

        {/* Zone 2: Clean single-line navigation links (44px hit height) */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`inline-flex min-h-[44px] items-center text-[12px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 border-b-2 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#0c1829] border-[#e63228]'
                    : 'text-[#4b6079] border-transparent hover:text-[#0369a1]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + Mobile menu toggle */}
        <div className="flex items-center shrink-0">
          <a
            href="#contact"
            aria-current={activeSection === 'contact' ? 'location' : undefined}
            className={`hidden md:inline-flex min-h-[42px] items-center justify-center px-5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap shrink-0 border transition-colors duration-200 ${
              activeSection === 'contact'
                ? 'border-[#c81e17] bg-[#c81e17] text-[#ffffff]'
                : 'border-[#0c1829] bg-[#0c1829] text-[#ffffff] hover:border-[#0369a1] hover:bg-[#0369a1]'
            }`}
          >
            Contact
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-end text-[12px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] whitespace-nowrap shrink-0"
          >
            Menu
          </button>
        </div>
      </div>

      {/* Accessible Full-Screen Mobile Navigation Dialog with Focus Trap */}
      {menuOpen && (
        <div
          ref={mobileDialogRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] md:hidden bg-[#f7fafd] flex flex-col"
        >
          <div className="flex h-16 items-center justify-between border-b border-[#cfe2f3] bg-[#ffffff] px-5 sm:px-8 shrink-0">
            <a
              href="#home"
              onClick={closeMenu}
              aria-label="TheAIpro home"
              className="inline-flex min-h-[44px] items-center font-serif text-[27px] leading-none tracking-[-0.015em] text-[#0c1829]"
            >
              The<span className="text-[#0284c7]">AI</span>pro
              <span className="text-[#e63228]">.</span>
            </a>

            <button
              ref={mobileCloseRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-end text-[12px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] hover:text-[#c81e17]"
            >
              Close
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="flex flex-1 flex-col justify-center overflow-y-auto px-7 py-10"
          >
            <ul className="flex flex-col divide-y divide-[#cfe2f3] border-y border-[#cfe2f3]">
              {MOBILE_NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={closeMenu}
                      className={`flex items-baseline justify-between py-4 font-serif text-[34px] leading-tight transition-colors ${
                        isActive ? 'text-[#0369a1]' : 'text-[#0c1829] hover:text-[#0369a1]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="font-sans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#c81e17]">
                          Current
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 text-[12px] tracking-[0.06em] text-[#4b6079]">
              AI Creative Director · AI Filmmaker · Digital Content Producer
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
