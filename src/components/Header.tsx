import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { Lang, TRANSLATIONS } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  onBookClick: () => void;
}

export function Header({ lang, onBookClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[lang].nav;

  const navLinks = [
    { href: '#cabinets', label: t.cabinets },
    { href: '#services', label: t.services },
    { href: '#specialists', label: t.doctors },
    { href: '#pharmacy', label: t.pharmacy },
    { href: '#contacts', label: t.contacts },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#f5f9fa]/95 backdrop-blur-md border-b border-[#d4e3e6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#062128] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0d6e66]"
        >
          {CLINIC_INFO.brand}
        </a>

        {/* Zone 2: 5 single-line nav links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3b575f]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#062128] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0d6e66]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d6e66]"
          >
            {t.bookCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#062128] hover:bg-[#e8f1f3] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#d4e3e6] px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-1" aria-label="Мобильное меню">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-[#0b2329] hover:bg-[#f5f9fa] rounded-lg"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookClick();
            }}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors cursor-pointer"
          >
            {t.bookCtaMobile}
          </button>
        </div>
      )}
    </header>
  );
}
