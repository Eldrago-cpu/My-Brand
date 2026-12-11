import { SITE } from '../data/projects';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#cfe2f3] bg-[#ffffff] py-8">
      <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 sm:px-8 lg:px-14 text-[12px] font-medium text-[#4b6079]">
        <span>
          © <span className="tabular-nums">{year}</span>{' '}
          <span className="text-[#0c1829] font-semibold">{SITE.brand}</span>
        </span>
        <span>{SITE.roleLine}</span>
      </div>
    </footer>
  );
}
