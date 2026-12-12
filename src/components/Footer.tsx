import { ArrowUp } from 'lucide-react';
import { SITE } from '../data/projects';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-7">
      <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 sm:px-8 lg:px-14 text-[0.875rem] text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span>
            © <span className="tabular-nums">{year}</span>{' '}
            <span className="font-semibold text-[var(--text)]">{SITE.brand}</span>
          </span>
          <span>{SITE.roleLine}</span>
        </div>

        <a
          href="#home"
          className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
        >
          <span>Back to top</span>
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
