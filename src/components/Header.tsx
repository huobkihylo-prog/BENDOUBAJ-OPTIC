import React, { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import type { Language, ProductCategory } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectCategoryNav: (category: ProductCategory | 'all') => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onChangeLang,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onSelectCategoryNav,
}) => {
  const t = TRANSLATIONS[lang].nav;
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.scrollY >= 40 : false
  );

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY >= 40;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navigateToSection = (sectionId: string, category?: ProductCategory | 'all') => {
    setMobileMenuOpen(false);
    if (category) {
      onSelectCategoryNav(category);
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isSolid = isScrolled || searchOpen;

  return (
    <>
      <header
        data-scrolled={isSolid ? 'true' : 'false'}
        className={`fixed top-0 inset-x-0 z-[999] h-[76px] transition-all duration-300 ${
          isSolid
            ? 'bg-white/92 backdrop-blur-md border-b border-[#E6E4DF] shadow-[0_4px_24px_rgba(20,23,26,0.04)]'
            : 'bg-transparent border-b border-white/10'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-2.5 sm:px-6 lg:px-12 h-full flex items-center justify-between gap-1 sm:gap-4 lg:gap-8">
          {/* Zone 1: Official Compact Logo */}
          <a
            href="#top"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F8B80] rounded-md"
            aria-label="BENDOUBAJ OPTIC & OPTOMETRY"
          >
            <BrandLogo variant="compact" tone={isSolid ? 'default' : 'light'} />
          </a>

          {/* Zone 2: Clean Navigation Links */}
          <nav
            className={`hidden lg:flex items-center gap-6 xl:gap-8 text-[14px] font-medium transition-colors duration-300 ${
              isSolid ? 'text-[#14171A]' : 'text-white/95'
            }`}
            aria-label="Navigation principale"
          >
            <button
              type="button"
              onClick={() => navigateToSection('catalogue', 'optical')}
              className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isSolid ? 'hover:text-[#0F8B80]' : 'hover:text-[#85E6E1]'
              }`}
            >
              {t.frames}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('catalogue', 'lenses')}
              className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isSolid ? 'hover:text-[#0F8B80]' : 'hover:text-[#85E6E1]'
              }`}
            >
              {t.lenses}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('actualites')}
              className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isSolid ? 'hover:text-[#0F8B80]' : 'hover:text-[#85E6E1]'
              }`}
            >
              {t.news}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('boutique')}
              className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isSolid ? 'hover:text-[#0F8B80]' : 'hover:text-[#85E6E1]'
              }`}
            >
              {t.boutique}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('rendez-vous')}
              className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isSolid ? 'hover:text-[#0F8B80]' : 'hover:text-[#85E6E1]'
              }`}
            >
              {t.appointment}
            </button>
          </nav>

          {/* Zone 3: Capsule FR | AR | EN Selector + Minimal Search & Bag Icons */}
          <div className="flex items-center gap-0.5 sm:gap-3.5 shrink-0">
            {/* Capsule FR | AR | EN with hairline dividers */}
            <div
              className={`inline-flex items-center rounded-full border px-1.5 sm:px-3 py-1 text-[10.5px] sm:text-[12px] transition-all duration-300 ${
                isSolid
                  ? 'border-[#E6E4DF] bg-[#F7F6F2]'
                  : 'border-white/25 bg-white/12 backdrop-blur-md'
              }`}
              role="group"
              aria-label="Langue"
            >
              {(['fr', 'ar', 'en'] as Language[]).map((code, index) => {
                const active = lang === code;
                return (
                  <React.Fragment key={code}>
                    {index > 0 && (
                      <span
                        className={`mx-0.5 sm:mx-2 h-3 w-px transition-colors duration-300 ${
                          isSolid ? 'bg-[#E6E4DF]' : 'bg-white/25'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => onChangeLang(code)}
                      aria-pressed={active}
                      className={`px-1 py-0.5 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                        isSolid
                          ? active
                            ? 'text-[#14171A] font-semibold'
                            : 'text-[#8C949C] hover:text-[#14171A] font-medium'
                          : active
                            ? 'text-white font-semibold'
                            : 'text-white/70 hover:text-white font-medium'
                      }`}
                    >
                      {code.toUpperCase()}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Minimal Search Icon */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (!searchOpen) {
                  const el = document.getElementById('catalogue');
                  if (el && window.scrollY < 200) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }
              }}
              aria-label={t.searchOpen}
              aria-expanded={searchOpen}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${
                isSolid
                  ? 'hover:bg-[#F7F6F2] text-[#14171A]'
                  : 'hover:bg-white/15 text-white'
              }`}
            >
              {searchOpen ? (
                <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
              ) : (
                <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
              )}
            </button>

            {/* Minimal Shopping Bag Icon with Dynamic Emerald Counter */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.cartLabel} (${cartCount})`}
              className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${
                isSolid
                  ? 'hover:bg-[#F7F6F2] text-[#14171A]'
                  : 'hover:bg-white/15 text-white'
              }`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span
                  data-testid="header-cart-count"
                  className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F8B80] text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-price"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.menuLabel}
              aria-expanded={mobileMenuOpen}
              className={`lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isSolid
                  ? 'hover:bg-[#F7F6F2] text-[#14171A]'
                  : 'hover:bg-white/15 text-white'
              }`}
            >
              <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6E4DF] bg-white/95 backdrop-blur-md px-6 lg:px-12 py-4 shadow-luxury animate-fade-in">
            <div className="max-w-[680px] mx-auto flex items-center gap-3">
              <Search
                className="w-[18px] h-[18px] text-[#8C949C] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  const el = document.getElementById('catalogue');
                  if (el && e.target.value.trim().length === 1) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                autoFocus
                className="w-full bg-[#F7F6F2] border border-[#E6E4DF] rounded-[12px] px-4 py-2.5 text-[15px] text-[#14171A] placeholder:text-[#8C949C] focus:bg-white focus:border-[#0F8B80] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Effacer la recherche"
                  className="w-9 h-9 rounded-full hover:bg-[#F7F6F2] text-[#5A626A] inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[1000] lg:hidden flex justify-start bg-[#14171A]/30 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={t.menuLabel}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-[300px] max-w-[85vw] h-full bg-white border-e border-[#E6E4DF] flex flex-col justify-between p-6 shadow-luxury animate-slide-in-start">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E6E4DF]">
                <BrandLogo variant="compact" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="w-10 h-10 rounded-full border border-[#E6E4DF] hover:bg-[#F7F6F2] text-[#14171A] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1" aria-label="Navigation mobile">
                <button
                  type="button"
                  onClick={() => navigateToSection('catalogue', 'optical')}
                  className="w-full text-start px-3 py-3.5 rounded-xl text-[15px] font-medium text-[#14171A] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  {t.frames}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('catalogue', 'lenses')}
                  className="w-full text-start px-3 py-3.5 rounded-xl text-[15px] font-medium text-[#14171A] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  {t.lenses}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('actualites')}
                  className="w-full text-start px-3 py-3.5 rounded-xl text-[15px] font-medium text-[#14171A] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  {t.news}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('boutique')}
                  className="w-full text-start px-3 py-3.5 rounded-xl text-[15px] font-medium text-[#14171A] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  {t.boutique}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('rendez-vous')}
                  className="mt-3 w-full text-center min-h-[48px] px-5 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors cursor-pointer"
                >
                  {t.appointment}
                </button>
              </nav>
            </div>

            <div className="pt-5 border-t border-[#E6E4DF]">
              <p className="font-display italic text-base text-[#5A626A]">
                “See the Beauty in All Things”
              </p>
              <p className="mt-1 text-xs text-[#8C949C]">Avenue Ennahda · Chichaoua</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
