export type Language = 'fr' | 'ar' | 'en';

export type LocalizedText = {
  fr: string;
  ar: string;
  en: string;
};

export type ProductCategory =
  | 'optical'
  | 'sunglasses'
  | 'lenses'
  | 'contacts'
  | 'accessories';

export type Gender = 'women' | 'men' | 'kids' | 'unisex';

export type FrameShape =
  | 'round'
  | 'square'
  | 'rectangular'
  | 'cat-eye'
  | 'aviator'
  | 'none';

export type VisualKind =
  | 'photo'
  | 'svg-round'
  | 'svg-square'
  | 'svg-rectangular'
  | 'svg-cat-eye'
  | 'svg-aviator'
  | 'svg-lens'
  | 'svg-contacts'
  | 'svg-spray'
  | 'svg-case'
  | 'svg-cord';

export interface ColorOption {
  id: string;
  hex: string;
  secondaryHex?: string;
  name: LocalizedText;
}

export interface Product {
  id: string;
  sku: string;
  category: ProductCategory;
  gender: Gender;
  shape: FrameShape;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  priceDh: number;
  colors: ColorOption[];
  visualKind: VisualKind;
  imageUrl?: string;
  isFeatured?: boolean;
  isQuickUpsell?: boolean;
  material: LocalizedText;
  dimensions?: string;
}

export type LensChoice = 'frame_only' | 'non_prescription_blue' | 'prescription';

export type PrescriptionLensType =
  | 'single_vision'
  | 'progressive'
  | 'thinned'
  | 'photochromic'
  | 'prescription_sun';

export interface LensOptionMeta {
  id: PrescriptionLensType;
  priceDh: number;
  label: LocalizedText;
  description: LocalizedText;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: LocalizedText;
  category: ProductCategory;
  selectedColor: ColorOption;
  unitPriceDh: number;
  basePriceDh: number;
  lensPriceDh: number;
  quantity: number;
  lensChoice?: LensChoice;
  prescriptionLensType?: PrescriptionLensType;
  prescriptionFileName?: string;
  wantsInStoreExam?: boolean;
  visualKind: VisualKind;
  imageUrl?: string;
}

export type PaymentMethod = 'cod' | 'store_pickup';

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  note: string;
  paymentMethod: PaymentMethod;
}

export interface OrderConfirmation {
  orderNumber: string;
  createdAtIso: string;
  items: CartItem[];
  subtotalDh: number;
  deliveryFeeDh: number;
  totalDh: number;
  customer: CheckoutFormData;
}

export type AppointmentReason =
  | 'eye_exam'
  | 'frame_styling'
  | 'contact_fitting'
  | 'free_adjustment';

export interface AppointmentFormData {
  reason: AppointmentReason;
  dateIso: string;
  timeSlot: string;
  fullName: string;
  phone: string;
  notes: string;
}

export interface AppointmentConfirmation {
  bookingCode: string;
  reason: AppointmentReason;
  dateIso: string;
  timeSlot: string;
  fullName: string;
  phone: string;
  notes: string;
}

export interface CatalogFilters {
  category: ProductCategory | 'all';
  gender: Gender | 'all';
  shape: FrameShape | 'all';
  colorId: string | 'all';
  maxPriceDh: number;
  searchQuery: string;
}
