import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import type {
  CartItem,
  CheckoutFormData,
  Language,
  OrderConfirmation,
  Product,
} from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import {
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  formatPriceDh,
  generateReferenceCode,
  getLensSummaryLabel,
  INPUT_LIMITS,
  sanitizePhoneInput,
  sanitizeTextInput,
  validateCheckoutForm,
  type ValidationErrors,
} from '../utils/storeLogic';
import { buildOrderWeb3FormsPayload, submitWeb3Form } from '../utils/web3forms';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  lang: Language;
  isOpen: boolean;
  items: CartItem[];
  upsellProducts: Product[];
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onQuickAddAccessory: (product: Product) => void;
  onOrderCompleted: (order: OrderConfirmation) => void;
}

type DrawerView = 'cart' | 'checkout' | 'confirmation';

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  city: 'Chichaoua',
  address: '',
  note: '',
  paymentMethod: 'cod',
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  lang,
  isOpen,
  items,
  upsellProducts,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onQuickAddAccessory,
  onOrderCompleted,
}) => {
  const t = TRANSLATIONS[lang].cart;
  const isRtl = lang === 'ar';

  const [view, setView] = useState<DrawerView>('cart');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFailedOrder, setSubmitFailedOrder] = useState<OrderConfirmation | null>(null);
  const [botcheck, setBotcheck] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, form.paymentMethod);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateCheckoutForm(form, lang);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitFailedOrder(null);

    const order: OrderConfirmation = {
      orderNumber: generateReferenceCode('BO'),
      createdAtIso: new Date().toISOString(),
      items: [...items],
      subtotalDh: totals.subtotalDh,
      deliveryFeeDh: totals.deliveryFeeDh,
      totalDh: totals.totalDh,
      customer: {
        ...form,
        fullName: sanitizeTextInput(form.fullName, INPUT_LIMITS.fullName),
        phone: sanitizePhoneInput(form.phone),
        city: sanitizeTextInput(form.city, INPUT_LIMITS.city),
        address: sanitizeTextInput(form.address, INPUT_LIMITS.address),
        note: sanitizeTextInput(form.note, INPUT_LIMITS.note),
      },
    };

    setIsSubmitting(true);
    const payload = buildOrderWeb3FormsPayload(order, botcheck);
    const result = await submitWeb3Form(payload);
    setIsSubmitting(false);

    if (result.ok) {
      setConfirmedOrder(order);
      setView('confirmation');
      onOrderCompleted(order);
    } else {
      setSubmitFailedOrder(order);
    }
  };

  const handleCloseDrawer = () => {
    if (isSubmitting) return;
    if (view === 'confirmation') {
      setView('cart');
      setConfirmedOrder(null);
      setForm(INITIAL_FORM);
    }
    setSubmitFailedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[1100] flex justify-end bg-[#14171A]/12 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseDrawer();
      }}
    >
      {/* 440px Pure White Slide-Over Panel matching Maquette 3 (RTL-Aware) */}
      <aside className="w-full sm:w-[440px] bg-white h-full flex flex-col shadow-luxury border-s border-[#E6E4DF] animate-slide-in-end">
        {/* Editorial Serif Header matching Maquette 3 */}
        <div className="px-6 py-5 border-b border-[#E6E4DF] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {view === 'checkout' && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setSubmitFailedOrder(null);
                  setView('cart');
                }}
                aria-label={t.backToCart}
                className="w-9 h-9 rounded-full border border-[#E6E4DF] hover:bg-[#F7F6F2] disabled:opacity-50 text-[#14171A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} strokeWidth={1.5} />
              </button>
            )}
            <h2 className="font-display text-[24px] font-medium text-[#14171A] leading-tight truncate">
              {view === 'cart'
                ? t.title
                : view === 'checkout'
                  ? t.checkoutTitle
                  : t.confirmationTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Fermer le panier"
            className="w-9 h-9 rounded-full hover:bg-[#F7F6F2] text-[#14171A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* VIEW 1: CART CONTENTS (Maquette 3) */}
        {view === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#F7F6F2] border border-[#E6E4DF] text-[#0F8B80] mx-auto flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <p className="mt-5 font-display text-2xl font-medium text-[#14171A]">
                    {t.emptyTitle}
                  </p>
                  <p className="mt-2 text-[14px] text-[#5A626A] leading-relaxed">{t.emptyBody}</p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-6 min-h-[48px] px-7 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    {t.browseBtn}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E6E4DF]">
                  {items.map((item) => {
                    const lensLabel = getLensSummaryLabel(item, lang);
                    return (
                      <li key={item.cartItemId} className="py-4 first:pt-0 flex gap-4">
                        <div className="w-[76px] h-[64px] rounded-[12px] overflow-hidden border border-[#E6E4DF] bg-[#F7F6F2] shrink-0">
                          <ProductVisual
                            product={{
                              visualKind: item.visualKind,
                              imageUrl: item.imageUrl,
                              category: item.category,
                            }}
                            color={item.selectedColor}
                            alt={item.productName[lang]}
                            className="h-full"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[14px] font-semibold text-[#14171A] leading-snug">
                              {item.productName[lang]}
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartItemId)}
                              aria-label={`${t.removeItem} ${item.productName[lang]}`}
                              className="text-[#8C949C] hover:text-[#B91C1C] p-1 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          {lensLabel ? (
                            <p className="mt-0.5 text-[12px] text-[#5A626A] leading-snug">
                              {lensLabel}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-[12px] text-[#5A626A]">
                              {item.selectedColor.name[lang]}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <span className="text-[15px] font-semibold text-[#14171A] tabular-price">
                              {formatPriceDh(item.unitPriceDh * item.quantity, lang)}
                            </span>

                            {/* Compact Pill Quantity Stepper (- 1 +) matching Maquette 3 */}
                            <div className="inline-flex items-center rounded-full border border-[#E6E4DF] bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                                aria-label={`Diminuer quantité ${item.productName[lang]}`}
                                className="w-8 h-8 inline-flex items-center justify-center text-[#14171A] hover:text-[#0F8B80] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                              <span className="w-6 text-center text-[13px] font-semibold text-[#14171A] tabular-price">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                                aria-label={`Augmenter quantité ${item.productName[lang]}`}
                                className="w-8 h-8 inline-flex items-center justify-center text-[#14171A] hover:text-[#0F8B80] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Quick Suggestions (Spray nettoyant, Étui rigide) */}
              <div className="pt-5 border-t border-[#E6E4DF]">
                <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-[#8C949C] mb-3">
                  {t.upsellTitle}
                </p>
                <div className="space-y-2.5">
                  {upsellProducts.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-[14px] bg-[#F7F6F2] border border-[#E6E4DF]"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#14171A] truncate">
                          {acc.name[lang]}
                        </p>
                        <p className="text-[12px] text-[#0B6E65] font-medium tabular-price">
                          {formatPriceDh(acc.priceDh, lang)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAddAccessory(acc)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#E6E4DF] hover:border-[#0F8B80] hover:text-[#0B6E65] text-[12px] font-medium text-[#14171A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t.addQuick}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#E6E4DF] bg-white space-y-4">
                {/* Highlighted Mint-Mist Cash on Delivery Banner matching Maquette 3 */}
                <div className="px-4 py-3 rounded-[12px] bg-[#E8F6F4] text-[#0B6E65] flex items-center gap-2.5 text-[13px] font-medium">
                  <CreditCard className="w-4 h-4 text-[#0F8B80] shrink-0" strokeWidth={1.5} />
                  <span>{t.paymentCod}</span>
                </div>

                {/* Delivery note + Total Row */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[13px] text-[#5A626A]">
                    <span>{t.delivery}</span>
                    <span className="tabular-price font-medium text-[#0B6E65]">
                      {totals.deliveryFeeDh === 0
                        ? t.freeDelivery
                        : formatPriceDh(totals.deliveryFeeDh, lang)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-[18px] font-semibold text-[#14171A]">
                    <span>{t.total}</span>
                    <span className="tabular-price">{formatPriceDh(totals.totalDh, lang)}</span>
                  </div>
                </div>

                {/* Emerald Pill Primary CTA matching Maquette 3 */}
                <button
                  type="button"
                  onClick={() => setView('checkout')}
                  className="w-full min-h-[50px] py-3 px-6 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[15px] transition-colors cursor-pointer"
                >
                  {t.proceedCheckout}
                </button>
              </div>
            )}
          </>
        )}

        {/* VIEW 2: SINGLE-COLUMN GUEST COD CHECKOUT FORM */}
        {view === 'checkout' && (
          <form onSubmit={handleSubmitOrder} noValidate className="flex-1 flex flex-col overflow-hidden">
            {/* Invisible Web3Forms anti-spam honeypot */}
            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <p className="text-[13px] text-[#5A626A]">{t.noAccountNote}</p>

              {/* Payment Method Choice (COD Default) */}
              <div className="space-y-2.5">
                <p className="text-[13px] font-semibold text-[#14171A]">{t.paymentTitle}</p>

                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, paymentMethod: 'cod' }))}
                  className={`w-full text-start p-4 rounded-[14px] border transition-colors cursor-pointer flex items-start gap-3 ${
                    form.paymentMethod === 'cod'
                      ? 'border-[#0F8B80] bg-[#E8F6F4]/70'
                      : 'border-[#E6E4DF] bg-white hover:bg-[#F7F6F2]'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#0F8B80] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[14px] font-semibold text-[#14171A]">{t.paymentCod}</p>
                    <p className="mt-0.5 text-[12px] text-[#5A626A]">{t.paymentCodDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, paymentMethod: 'store_pickup' }))}
                  className={`w-full text-start p-4 rounded-[14px] border transition-colors cursor-pointer flex items-start gap-3 ${
                    form.paymentMethod === 'store_pickup'
                      ? 'border-[#0F8B80] bg-[#E8F6F4]/70'
                      : 'border-[#E6E4DF] bg-white hover:bg-[#F7F6F2]'
                  }`}
                >
                  <Store className="w-4 h-4 text-[#0F8B80] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[14px] font-semibold text-[#14171A]">{t.paymentPickup}</p>
                    <p className="mt-0.5 text-[12px] text-[#5A626A]">{t.paymentPickupDesc}</p>
                  </div>
                </button>
              </div>

              <div>
                <label
                  htmlFor="cod-name"
                  className="block text-[13px] font-medium text-[#14171A] mb-1.5"
                >
                  {t.fullNameLabel} *
                </label>
                <input
                  id="cod-name"
                  type="text"
                  required
                  maxLength={INPUT_LIMITS.fullName}
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-[#F7F6F2] focus:bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1.5 text-[12px] text-[#B91C1C]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cod-phone"
                  className="block text-[13px] font-medium text-[#14171A] mb-1.5"
                >
                  {t.phoneLabel} *
                </label>
                <input
                  id="cod-phone"
                  type="tel"
                  required
                  maxLength={INPUT_LIMITS.phone}
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder={t.phonePlaceholder}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-[#F7F6F2] focus:bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1.5 text-[12px] text-[#B91C1C]">
                    {errors.phone}
                  </p>
                )}
              </div>

              {form.paymentMethod === 'cod' && (
                <>
                  <div>
                    <label
                      htmlFor="cod-city"
                      className="block text-[13px] font-medium text-[#14171A] mb-1.5"
                    >
                      {t.cityLabel} *
                    </label>
                    <input
                      id="cod-city"
                      type="text"
                      required
                      maxLength={INPUT_LIMITS.city}
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      placeholder={t.cityPlaceholder}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-[#F7F6F2] focus:bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                    />
                    {errors.city && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#B91C1C]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cod-address"
                      className="block text-[13px] font-medium text-[#14171A] mb-1.5"
                    >
                      {t.addressLabel} *
                    </label>
                    <textarea
                      id="cod-address"
                      rows={2}
                      required
                      maxLength={INPUT_LIMITS.address}
                      value={form.address}
                      onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                      placeholder={t.addressPlaceholder}
                      className="w-full px-4 py-3 rounded-[12px] border border-[#E6E4DF] bg-[#F7F6F2] focus:bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] resize-none transition-colors"
                    />
                    {errors.address && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#B91C1C]">
                        {errors.address}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="cod-note"
                  className="block text-[13px] font-medium text-[#14171A] mb-1.5"
                >
                  {t.noteLabel}
                </label>
                <input
                  id="cod-note"
                  type="text"
                  maxLength={INPUT_LIMITS.note}
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder={t.notePlaceholder}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-[#F7F6F2] focus:bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                />
              </div>
            </div>

            <div className="px-6 py-5 border-t border-[#E6E4DF] bg-white space-y-4">
              {submitFailedOrder && (
                <div
                  role="alert"
                  className="rounded-[14px] border border-[#DC2626]/25 bg-[#FEF2F2] p-3.5 space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0"
                      strokeWidth={1.75}
                    />
                    <div className="space-y-0.5">
                      <p className="text-[13px] font-semibold text-[#991B1B]">
                        {t.submitErrorTitle}
                      </p>
                      <p className="text-[12px] text-[#7F1D1D] leading-relaxed">
                        {t.submitErrorBody}
                      </p>
                    </div>
                  </div>
                  <a
                    href={buildOrderWhatsAppUrl(submitFailedOrder, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[40px] py-2 px-4 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>{t.fallbackWhatsAppBtn}</span>
                  </a>
                </div>
              )}

              <div className="flex justify-between text-[16px] font-semibold text-[#14171A]">
                <span>{t.total}</span>
                <span className="text-[#0B6E65] tabular-price">
                  {formatPriceDh(totals.totalDh, lang)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full min-h-[50px] py-3 px-6 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] disabled:opacity-70 disabled:cursor-wait text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />}
                <span>{isSubmitting ? t.submittingOrderBtn : t.confirmOrderBtn}</span>
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: ORDER CONFIRMATION & WHATSAPP LINK */}
        {view === 'confirmation' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-[#E8F6F4] text-[#0F8B80] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium text-[#14171A]">
                  {t.confirmationTitle}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#5A626A]">
                  {t.orderNumberLabel} :{' '}
                  <span className="font-semibold text-[#0B6E65] tabular-price">
                    {confirmedOrder.orderNumber}
                  </span>
                </p>
                <p className="mt-3 text-[14px] text-[#5A626A] leading-relaxed">
                  {t.confirmationBody}
                </p>
              </div>

              <div className="rounded-[16px] border border-[#E6E4DF] bg-[#F7F6F2] p-5 space-y-2.5 text-[13px]">
                {confirmedOrder.items.map((item) => (
                  <div key={item.cartItemId} className="flex justify-between gap-3">
                    <span className="text-[#14171A] font-medium">
                      {item.productName[lang]} × {item.quantity}
                    </span>
                    <span className="font-semibold text-[#14171A] tabular-price">
                      {formatPriceDh(item.unitPriceDh * item.quantity, lang)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-[#E6E4DF] flex justify-between text-[15px] font-semibold text-[#14171A]">
                  <span>{t.total}</span>
                  <span className="text-[#0B6E65] tabular-price">
                    {formatPriceDh(confirmedOrder.totalDh, lang)}
                  </span>
                </div>
              </div>

              <div className="rounded-[14px] bg-[#E8F6F4] border border-[#0F8B80]/20 px-4 py-3 text-[12.5px] text-[#0B6E65] leading-relaxed">
                {t.prescriptionWhatsAppNote}
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={buildOrderWhatsAppUrl(confirmedOrder, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[50px] py-3 px-6 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-[17px] h-[17px]" />
                <span>{t.confirmWhatsAppBtn}</span>
              </a>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full min-h-[48px] py-3 px-6 rounded-full border border-[#E6E4DF] hover:bg-[#F7F6F2] text-[#14171A] font-medium text-[14px] transition-colors cursor-pointer"
              >
                {t.continueShoppingBtn}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
