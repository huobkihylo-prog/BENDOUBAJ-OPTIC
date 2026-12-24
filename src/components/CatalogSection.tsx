import React, { useMemo, useState } from 'react';
import { Camera, ChevronDown, ChevronUp, RotateCcw, Sparkles } from 'lucide-react';
import type {
  CatalogFilters,
  ColorOption,
  FrameShape,
  Gender,
  Language,
  Product,
  ProductCategory,
} from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { filterProducts, formatPriceDh } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';
import { ScrollReveal } from './ScrollReveal';

interface CatalogSectionProps {
  lang: Language;
  products: Product[];
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
  onSelectProduct: (product: Product, selectedColor: ColorOption) => void;
  onQuickAddProduct: (product: Product, selectedColor: ColorOption) => void;
  onOpenTryOn: (product?: Product, selectedColor?: ColorOption) => void;
}

const PRIMARY_CATEGORIES: Array<ProductCategory | 'all'> = [
  'optical',
  'sunglasses',
  'lenses',
  'accessories',
  'all',
];

const GENDERS: Array<Gender | 'all'> = ['all', 'women', 'men', 'kids', 'unisex'];
const SHAPES: Array<Exclude<FrameShape, 'none'> | 'all'> = [
  'all',
  'round',
  'square',
  'rectangular',
  'cat-eye',
  'aviator',
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  lang,
  products,
  filters,
  onFiltersChange,
  onSelectProduct,
  onQuickAddProduct,
  onOpenTryOn,
}) => {
  const t = TRANSLATIONS[lang].catalog;
  const tryOnCtaLabel =
    lang === 'ar'
      ? 'التجربة الافتراضية الذكية'
      : lang === 'en'
        ? 'AI Virtual Try-On'
        : 'Essayage Virtuel IA';
  const cardTryLabel =
    lang === 'ar' ? 'جرّب' : lang === 'en' ? 'Try On' : 'Essayer';
  const [selectedCardColors, setSelectedCardColors] = useState<Record<string, string>>({});
  const [morphologyOpen, setMorphologyOpen] = useState(false);

  const filteredProducts = useMemo(
    () => filterProducts(products, filters),
    [products, filters]
  );

  const isFiltered =
    filters.category !== 'all' ||
    filters.gender !== 'all' ||
    filters.shape !== 'all' ||
    filters.colorId !== 'all' ||
    filters.maxPriceDh < 1500 ||
    filters.searchQuery.trim().length > 0;

  const resetFilters = () => {
    onFiltersChange({
      category: 'all',
      gender: 'all',
      shape: 'all',
      colorId: 'all',
      maxPriceDh: 1500,
      searchQuery: '',
    });
  };

  const getProductActiveColor = (product: Product): ColorOption => {
    const chosenId = selectedCardColors[product.id];
    return product.colors.find((c) => c.id === chosenId) ?? product.colors[0];
  };

  return (
    <section id="catalogue" className="scroll-mt-20 bg-white py-12 lg:py-22 border-b border-[#E6E4DF]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-12">
        {/* Editorial Heading + AI Virtual Try-On Entry */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium text-[#14171A] leading-[1.1]">
            {t.sectionTitle}
          </h2>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 self-start md:self-auto">
            <button
              type="button"
              onClick={() => onOpenTryOn()}
              data-testid="open-virtual-tryon-btn"
              className="min-h-[42px] px-4.5 py-2 rounded-full bg-[#14171A] hover:bg-[#0F8B80] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4 text-[#C5A56A]" strokeWidth={1.6} />
              <span>{tryOnCtaLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setMorphologyOpen((prev) => !prev)}
              aria-expanded={morphologyOpen}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5A626A] hover:text-[#0F8B80] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-[#C5A56A]" strokeWidth={1.5} />
              <span>{morphologyOpen ? t.morphology.toggleClose : t.morphology.toggleOpen}</span>
              {morphologyOpen ? (
                <ChevronUp className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </ScrollReveal>

        {/* Clean Category Pills + Quick Genre/Forme Filters on One Balanced Row (Maquette 3) */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex items-center gap-2.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Catégories"
          >
            {PRIMARY_CATEGORIES.map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      category: cat,
                      shape:
                        cat === 'lenses' || cat === 'accessories'
                          ? 'all'
                          : filters.shape,
                    })
                  }
                  className={`min-h-[40px] px-5 py-2 rounded-full text-[13px] sm:text-[14px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F8B80] text-white border border-[#0F8B80]'
                      : 'bg-white border border-[#E6E4DF] text-[#14171A] hover:border-[#0F8B80] hover:text-[#0F8B80]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>

          {/* Discreet Inline Quick Filters (Gender & Shape) */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              id="filter-gender"
              aria-label={t.filters.gender}
              value={filters.gender}
              onChange={(e) =>
                onFiltersChange({ ...filters, gender: e.target.value as Gender | 'all' })
              }
              className="h-10 px-3.5 rounded-full border border-[#E6E4DF] bg-[#F7F6F2] text-[13px] font-medium text-[#14171A] focus:border-[#0F8B80] focus:bg-white focus:outline-none transition-colors cursor-pointer"
            >
              <option value="all">{t.filters.gender} : {t.filters.allOption}</option>
              {GENDERS.filter((g) => g !== 'all').map((g) => (
                <option key={g} value={g}>
                  {t.genders[g as Gender]}
                </option>
              ))}
            </select>

            <select
              id="filter-shape"
              aria-label={t.filters.shape}
              value={filters.shape}
              onChange={(e) =>
                onFiltersChange({ ...filters, shape: e.target.value as FrameShape | 'all' })
              }
              className="h-10 px-3.5 rounded-full border border-[#E6E4DF] bg-[#F7F6F2] text-[13px] font-medium text-[#14171A] focus:border-[#0F8B80] focus:bg-white focus:outline-none transition-colors cursor-pointer"
            >
              <option value="all">{t.filters.shape} : {t.filters.allOption}</option>
              {SHAPES.filter((s) => s !== 'all').map((s) => (
                <option key={s} value={s}>
                  {t.shapes[s as Exclude<FrameShape, 'none'>]}
                </option>
              ))}
            </select>

            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                aria-label={t.filters.reset}
                className="h-10 px-3.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] text-[12px] font-medium text-[#0B6E65] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t.filters.reset}</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Face-Shape Morphology Guide */}
        {morphologyOpen && (
          <div className="mt-6 rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-6 sm:p-7 animate-fade-in">
            <div className="max-w-[58ch]">
              <h3 className="font-display text-2xl font-medium text-[#14171A]">
                {t.morphology.title}
              </h3>
              <p className="mt-1 text-[14px] text-[#5A626A] leading-relaxed">
                {t.morphology.subtitle}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {t.morphology.faces.map((face) => (
                <div
                  key={face.id}
                  className="p-5 rounded-[16px] bg-white border border-[#E6E4DF] flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#14171A]">{face.name}</p>
                    <p className="mt-1.5 text-[13px] text-[#5A626A] leading-relaxed">
                      {face.advice}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6E4DF] flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#0B6E65]">
                      {face.recommendedLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onFiltersChange({
                          ...filters,
                          category: 'optical',
                          shape: face.recommendedShape,
                        });
                        setMorphologyOpen(false);
                      }}
                      className="text-xs font-semibold text-[#14171A] hover:text-[#0F8B80] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t.morphology.applyFilter}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Search Feedback */}
        {filters.searchQuery.trim() && (
          <p className="mt-5 text-[13px] text-[#5A626A]">
            {t.filters.resultsCount(filteredProducts.length)} · “{filters.searchQuery.trim()}”
          </p>
        )}

        {/* Structured 3-Column #F7F6F2 Card Grid matching Maquette 3 */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] py-16 px-6 text-center">
            <p className="font-display text-2xl font-medium text-[#14171A]">
              {t.filters.emptyTitle}
            </p>
            <p className="mt-2 text-[15px] text-[#5A626A] max-w-md mx-auto">
              {t.filters.emptyBody}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-[48px] px-7 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              {t.filters.reset}
            </button>
          </div>
        ) : (
          <div
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
            data-testid="product-grid"
          >
            {filteredProducts.map((product, idx) => {
              const activeColor = getProductActiveColor(product);
              const isConfigurableFrame =
                product.category === 'optical' || product.category === 'sunglasses';

              return (
                <ScrollReveal key={product.id} delayMs={(idx % 3) * 75} className="flex">
                  <article className="group w-full rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] overflow-hidden flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:scale-[1.012] hover:border-[#0F8B80]/35 hover:shadow-luxury-hover will-change-transform motion-reduce:transform-none">
                  {/* 4:3 Studio Travertine Image Well */}
                  <button
                    type="button"
                    onClick={() =>
                      isConfigurableFrame
                        ? onSelectProduct(product, activeColor)
                        : onQuickAddProduct(product, activeColor)
                    }
                    className="relative block w-full text-start cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F8B80]"
                    aria-label={`${product.name[lang]} — ${t.chooseBtn}`}
                  >
                    <ProductVisual
                      product={product}
                      color={activeColor}
                      alt={`${product.name[lang]} — ${activeColor.name[lang]}`}
                    />
                  </button>

                  {/* Exact Alabaster Card Body matching Maquette 3 */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4 bg-[#F7F6F2]">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#14171A] group-hover:text-[#0B6E65] transition-colors duration-300 leading-snug">
                        {product.name[lang]}
                      </h3>

                      {/* Color Swatch Dots directly below title (Maquette 3) */}
                      <div className="mt-2.5 flex items-center gap-1.5">
                        {product.colors.map((c) => {
                          const selected = c.id === activeColor.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() =>
                                setSelectedCardColors((prev) => ({
                                  ...prev,
                                  [product.id]: c.id,
                                }))
                              }
                              aria-label={`${product.name[lang]} — ${c.name[lang]}`}
                              aria-pressed={selected}
                              title={c.name[lang]}
                              className={`p-0.5 rounded-full transition-all cursor-pointer ${
                                selected
                                  ? 'ring-1 ring-[#0F8B80] ring-offset-1 ring-offset-[#F7F6F2]'
                                  : 'opacity-80 hover:opacity-100'
                              }`}
                            >
                              <span
                                className="block w-3.5 h-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Price in DH (left) + Try-On & Choisir CTAs (right) */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <p className="text-[16px] font-semibold text-[#14171A] tabular-price whitespace-nowrap">
                        {formatPriceDh(product.priceDh, lang)}
                      </p>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isConfigurableFrame && (
                          <button
                            type="button"
                            onClick={() => onOpenTryOn(product, activeColor)}
                            aria-label={`${cardTryLabel} ${product.name[lang]}`}
                            className="min-h-[38px] px-3 py-1.5 rounded-full bg-white border border-[#E6E4DF] hover:border-[#14171A] hover:text-[#14171A] text-[#5A626A] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Camera className="w-3.5 h-3.5 text-[#C5A56A] shrink-0" strokeWidth={1.6} />
                            <span>{cardTryLabel}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            isConfigurableFrame
                              ? onSelectProduct(product, activeColor)
                              : onQuickAddProduct(product, activeColor)
                          }
                          className="min-h-[38px] px-4.5 py-1.5 rounded-full bg-white border border-[#E6E4DF] text-[#14171A] group-hover:border-[#0F8B80] hover:bg-[#0F8B80] hover:border-[#0F8B80] hover:text-white text-[13px] font-medium transition-colors duration-250 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {isConfigurableFrame ? t.chooseBtn : t.quickAddBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
