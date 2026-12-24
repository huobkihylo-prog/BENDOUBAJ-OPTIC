import { useEffect, useMemo, useState } from 'react';
import type {
  AppointmentReason,
  CartItem,
  CatalogFilters,
  ColorOption,
  Language,
  Product,
  ProductCategory,
} from './types/store';
import { PRODUCTS } from './data/products';
import { calculateCartTotals, sanitizeStoredCartItems } from './utils/storeLogic';
import { buildTryOnBookingNote } from './utils/tryOnLogic';
import { applyDocumentSeoMeta } from './utils/seo';
import { LanguageSplash } from './components/LanguageSplash';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { MirrorPovScroll } from './components/MirrorPovScroll';
import { KidsVisionSection } from './components/KidsVisionSection';
import { LensConfiguratorModal } from './components/LensConfiguratorModal';
import { VirtualTryOnModal } from './components/VirtualTryOnModal';
import { CartDrawer } from './components/CartDrawer';
import { EditorialBannerSection } from './components/EditorialBannerSection';
import { EyeHealthNewsSection } from './components/EyeHealthNewsSection';
import { BoutiqueAndBookingSection } from './components/BoutiqueAndBookingSection';
import { InstagramGallerySection } from './components/InstagramGallerySection';
import { GoogleReviewsSection } from './components/GoogleReviewsSection';
import { LocationAndFooter } from './components/LocationAndFooter';

const STORAGE_CART_KEY = 'bendoubaj_optic_cart_v1';
const STORAGE_LANG_KEY = 'bendoubaj_optic_lang_v1';

function readInitialUrlParams(): { autostart: boolean; urlLang: Language | null } {
  if (typeof window === 'undefined') return { autostart: false, urlLang: null };
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const rawLang = params.get('lang');
  const urlLang =
    rawLang === 'fr' || rawLang === 'ar' || rawLang === 'en' ? rawLang : null;
  return { autostart, urlLang };
}

export default function App() {
  const { autostart, urlLang } = useMemo(() => readInitialUrlParams(), []);

  const [lang, setLang] = useState<Language>(() => {
    if (urlLang) return urlLang;
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === 'fr' || saved === 'ar' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'fr';
  });

  // Always show mandatory language splash on initial visit unless ?autostart=1 is passed
  const [showSplash, setShowSplash] = useState<boolean>(() => !autostart);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return sanitizeStoredCartItems(parsed);
      }
    } catch {
      // ignore invalid JSON
    }
    return [];
  });

  const [filters, setFilters] = useState<CatalogFilters>({
    category: 'optical',
    gender: 'all',
    shape: 'all',
    colorId: 'all',
    maxPriceDh: 1500,
    searchQuery: '',
  });

  const [configuringProduct, setConfiguringProduct] = useState<{
    product: Product;
    color: ColorOption;
  } | null>(null);

  const [tryOnSession, setTryOnSession] = useState<{
    open: boolean;
    product?: Product;
    color?: ColorOption;
  }>({ open: false });

  const [cartOpen, setCartOpen] = useState(false);
  const [heroExited, setHeroExited] = useState(false);

  const [requestedBookingReason, setRequestedBookingReason] = useState<{
    reason: AppointmentReason;
    notes?: string;
    token: number;
  } | null>(null);

  // Dynamically sync HTML lang, RTL direction, document.title, and localized SEO meta tags
  useEffect(() => {
    applyDocumentSeoMeta(lang);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Persist cart items locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const upsellProducts = useMemo(
    () => PRODUCTS.filter((p) => p.isQuickUpsell),
    []
  );

  const cartTotals = useMemo(() => calculateCartTotals(cartItems), [cartItems]);

  const addItemToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.cartItemId === newItem.cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === newItem.cartItemId
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, newItem];
    });
  };

  const handleQuickAddProduct = (product: Product, color?: ColorOption) => {
    const chosenColor = color ?? product.colors[0];
    addItemToCart({
      cartItemId: `${product.id}__${chosenColor.id}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      selectedColor: chosenColor,
      basePriceDh: product.priceDh,
      lensPriceDh: 0,
      unitPriceDh: product.priceDh,
      quantity: 1,
      visualKind: product.visualKind,
      imageUrl: product.imageUrl,
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleSelectCategoryNav = (category: ProductCategory | 'all') => {
    setFilters((prev) => ({
      ...prev,
      category,
      shape:
        category === 'lenses' || category === 'accessories'
          ? 'all'
          : prev.shape,
    }));
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBrowseKidsFrames = () => {
    setFilters({
      category: 'optical',
      gender: 'kids',
      shape: 'all',
      colorId: 'all',
      maxPriceDh: 1500,
      searchQuery: '',
    });
    scrollToId('catalogue');
  };

  const handleBookKidsExam = () => {
    setRequestedBookingReason({ reason: 'eye_exam', token: Date.now() });
    scrollToId('rendez-vous');
  };

  return (
    <div className="min-h-screen bg-white text-[#14171A]">
      {showSplash && (
        <LanguageSplash
          initialLanguage={lang}
          onConfirm={(chosenLang) => {
            setLang(chosenLang);
            setShowSplash(false);
          }}
        />
      )}

      <Header
        lang={lang}
        onChangeLang={setLang}
        cartCount={cartTotals.itemCount}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={filters.searchQuery}
        onSearchChange={(searchQuery) => setFilters((prev) => ({ ...prev, searchQuery }))}
        onSelectCategoryNav={handleSelectCategoryNav}
        isOverHero={!heroExited}
      />

      <main>
        <HeroSection
          lang={lang}
          onExploreCatalog={() => scrollToId('catalogue')}
          onBookAppointment={() => scrollToId('rendez-vous')}
          onHeroExitChange={setHeroExited}
        />

        <CatalogSection
          lang={lang}
          products={PRODUCTS}
          filters={filters}
          onFiltersChange={setFilters}
          onSelectProduct={(product, color) => setConfiguringProduct({ product, color })}
          onQuickAddProduct={handleQuickAddProduct}
          onOpenTryOn={(product, color) =>
            setTryOnSession({ open: true, product, color })
          }
        />

        <MirrorPovScroll
          lang={lang}
          onBookAppointment={() => scrollToId('rendez-vous')}
          onExploreCatalog={() => scrollToId('catalogue')}
        />

        <KidsVisionSection
          lang={lang}
          onBrowseKidsFrames={handleBrowseKidsFrames}
          onBookKidsExam={handleBookKidsExam}
        />

        <EditorialBannerSection
          lang={lang}
          onBookAppointment={() => scrollToId('rendez-vous')}
        />

        <InstagramGallerySection lang={lang} />

        <EyeHealthNewsSection lang={lang} />

        <BoutiqueAndBookingSection
          lang={lang}
          requestedReason={requestedBookingReason}
        />

        <GoogleReviewsSection lang={lang} />

        <LocationAndFooter lang={lang} onChangeLang={setLang} />
      </main>

      {configuringProduct && (
        <LensConfiguratorModal
          lang={lang}
          product={configuringProduct.product}
          initialColor={configuringProduct.color}
          onClose={() => setConfiguringProduct(null)}
          onAddToCart={(configuredItem) => {
            addItemToCart(configuredItem);
            setConfiguringProduct(null);
            setCartOpen(true);
          }}
        />
      )}

      {tryOnSession.open && (
        <VirtualTryOnModal
          lang={lang}
          products={PRODUCTS}
          initialProduct={tryOnSession.product ?? null}
          initialColor={tryOnSession.color ?? null}
          onClose={() => setTryOnSession({ open: false })}
          onConfigureLenses={(product, color) => {
            setTryOnSession({ open: false });
            setConfiguringProduct({ product, color });
          }}
          onBookInStoreTryOn={(product, color, faceShape) => {
            setTryOnSession({ open: false });
            setRequestedBookingReason({
              reason: 'frame_styling',
              notes: buildTryOnBookingNote({ product, color, faceShape, lang }),
              token: Date.now(),
            });
            scrollToId('rendez-vous');
          }}
        />
      )}

      {cartOpen && (
        <CartDrawer
          lang={lang}
          isOpen={cartOpen}
          items={cartItems}
          upsellProducts={upsellProducts}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onQuickAddAccessory={(acc) => handleQuickAddProduct(acc)}
          onOrderCompleted={() => setCartItems([])}
        />
      )}
    </div>
  );
}
