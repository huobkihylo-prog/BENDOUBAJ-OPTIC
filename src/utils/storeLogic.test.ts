import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppointmentWhatsAppUrl,
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  calculateConfiguredUnitPrice,
  COD_DELIVERY_FEE_DH,
  filterProducts,
  getAvailableSlotsForDate,
  getBoutiqueOpenStatusFromParts,
  INPUT_LIMITS,
  isSafeAssetOrHttpUrl,
  NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH,
  sanitizeFileName,
  sanitizeStoredCartItems,
  sanitizeTextInput,
  validateAppointmentForm,
  validateCheckoutForm,
  WHATSAPP_NUMBER_INTL,
} from './storeLogic';
import { PRODUCTS } from '../data/products';
import type { CartItem, OrderConfirmation } from '../types/store';

test('configured unit price calculates frame + lens options accurately', () => {
  const frameOnly = calculateConfiguredUnitPrice(690, 'frame_only');
  assert.equal(frameOnly.lensPriceDh, 0);
  assert.equal(frameOnly.unitPriceDh, 690);

  const blueLight = calculateConfiguredUnitPrice(690, 'non_prescription_blue');
  assert.equal(blueLight.lensPriceDh, NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH);
  assert.equal(blueLight.unitPriceDh, 690 + NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH);

  const progressive = calculateConfiguredUnitPrice(690, 'prescription', 'progressive');
  assert.equal(progressive.lensPriceDh, 1150);
  assert.equal(progressive.unitPriceDh, 1840);
});

test('cart totals apply COD delivery fee under threshold and waive fee on pickup or >= 500 DH', () => {
  const accessoryItem: CartItem = {
    cartItemId: 'acc-1',
    productId: 'acc-spray',
    productName: { fr: 'Spray', ar: 'بخاخ', en: 'Spray' },
    category: 'accessories',
    selectedColor: { id: 'turquoise', hex: '#129E91', name: { fr: 'Turquoise', ar: 'تركواز', en: 'Turquoise' } },
    unitPriceDh: 65,
    basePriceDh: 65,
    lensPriceDh: 0,
    quantity: 2,
    visualKind: 'svg-spray',
  };

  const codBelow = calculateCartTotals([accessoryItem], 'cod');
  assert.equal(codBelow.subtotalDh, 130);
  assert.equal(codBelow.deliveryFeeDh, COD_DELIVERY_FEE_DH);
  assert.equal(codBelow.totalDh, 130 + COD_DELIVERY_FEE_DH);

  const pickupBelow = calculateCartTotals([accessoryItem], 'store_pickup');
  assert.equal(pickupBelow.deliveryFeeDh, 0);
  assert.equal(pickupBelow.totalDh, 130);

  const codFree = calculateCartTotals([{ ...accessoryItem, unitPriceDh: 600, quantity: 1 }], 'cod');
  assert.equal(codFree.deliveryFeeDh, 0);
  assert.equal(codFree.totalDh, 600);
});

test('appointment schedule follows exact Chichaoua boutique opening hours', () => {
  // 2026-12-14 is Monday
  const monday = getAvailableSlotsForDate('2026-12-14');
  assert.equal(monday.isClosed, false);
  assert.equal(monday.morningSlots[0], '09:00');
  assert.equal(monday.morningSlots[monday.morningSlots.length - 1], '13:30');
  assert.equal(monday.afternoonSlots[0], '16:00');
  assert.equal(monday.afternoonSlots[monday.afternoonSlots.length - 1], '19:30');

  // 2026-12-19 is Saturday
  const saturday = getAvailableSlotsForDate('2026-12-19');
  assert.equal(saturday.isClosed, false);
  assert.equal(saturday.morningSlots.length, 10);
  assert.equal(saturday.afternoonSlots.length, 0);

  // 2026-12-20 is Sunday
  const sunday = getAvailableSlotsForDate('2026-12-20');
  assert.equal(sunday.isClosed, true);
  assert.equal(sunday.allSlots.length, 0);
});

test('real-time boutique open/closed status matches exact Chichaoua hours', () => {
  // Monday (1)
  assert.equal(getBoutiqueOpenStatusFromParts(1, 8, 59).isOpen, false);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 9, 0).isOpen, true);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 13, 59).isOpen, true);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 14, 0).isOpen, false);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 15, 30).isOpen, false);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 16, 0).isOpen, true);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 19, 59).isOpen, true);
  assert.equal(getBoutiqueOpenStatusFromParts(1, 20, 0).isOpen, false);

  // Saturday (6): 09:00-14:00 only
  assert.equal(getBoutiqueOpenStatusFromParts(6, 11, 15).isOpen, true);
  assert.equal(getBoutiqueOpenStatusFromParts(6, 16, 30).isOpen, false);

  // Sunday (0): always closed
  assert.equal(getBoutiqueOpenStatusFromParts(0, 10, 30).isOpen, false);
});

test('catalog filters match category, shape, gender, color, price, and Arabic search query', () => {
  const opticalRound = filterProducts(PRODUCTS, {
    category: 'optical',
    gender: 'all',
    shape: 'round',
    colorId: 'all',
    maxPriceDh: 2000,
    searchQuery: '',
  });
  assert.ok(opticalRound.length >= 1);
  assert.ok(opticalRound.every((p) => p.category === 'optical' && p.shape === 'round'));

  const arabicSearch = filterProducts(PRODUCTS, {
    category: 'all',
    gender: 'all',
    shape: 'all',
    colorId: 'all',
    maxPriceDh: 2500,
    searchQuery: 'بخاخ',
  });
  assert.equal(arabicSearch.length, 1);
  assert.equal(arabicSearch[0].id, 'acc-spray');
});

test('checkout and appointment validations catch missing fields and closed Sundays', () => {
  const checkoutErrors = validateCheckoutForm(
    {
      fullName: '',
      phone: '123',
      city: '',
      address: '',
      note: '',
      paymentMethod: 'cod',
    },
    'fr'
  );
  assert.ok(checkoutErrors.fullName);
  assert.ok(checkoutErrors.phone);
  assert.ok(checkoutErrors.city);
  assert.ok(checkoutErrors.address);

  const sundayBookingErrors = validateAppointmentForm(
    {
      reason: 'eye_exam',
      dateIso: '2026-12-20',
      timeSlot: '10:00',
      fullName: 'Salma',
      phone: '0661234567',
      notes: '',
    },
    'fr'
  );
  assert.ok(sundayBookingErrors.dateIso);
  assert.ok(sundayBookingErrors.timeSlot);
});

test('WhatsApp order and appointment URLs target 212708034927 with encoded details', () => {
  const sampleOrder: OrderConfirmation = {
    orderNumber: 'BND-2026-4412',
    createdAtIso: '2026-12-14T10:00:00.000Z',
    items: [
      {
        cartItemId: 'item-1',
        productId: 'opt-atlas-round',
        productName: { fr: 'Atlas Or & Écaille', ar: 'أطلس ذهبي', en: 'Atlas Gold' },
        category: 'optical',
        selectedColor: { id: 'tortoise', hex: '#7C4A22', name: { fr: 'Écaille', ar: 'صدفي', en: 'Tortoise' } },
        unitPriceDh: 1140,
        basePriceDh: 790,
        lensPriceDh: 350,
        quantity: 1,
        lensChoice: 'prescription',
        prescriptionLensType: 'single_vision',
        wantsInStoreExam: true,
        visualKind: 'photo',
      },
    ],
    subtotalDh: 1140,
    deliveryFeeDh: 0,
    totalDh: 1140,
    customer: {
      fullName: 'Youssef Amrani',
      phone: '0661234567',
      city: 'Chichaoua',
      address: 'Avenue Mohammed V, N°14',
      note: 'Appel avant livraison',
      paymentMethod: 'cod',
    },
  };

  const waOrder = buildOrderWhatsAppUrl(sampleOrder, 'fr');
  assert.ok(waOrder.startsWith(`https://wa.me/${WHATSAPP_NUMBER_INTL}?text=`));
  const decoded = decodeURIComponent(waOrder);
  assert.ok(decoded.includes('BND-2026-4412'));
  assert.ok(decoded.includes('1140 DH'));
  assert.ok(decoded.includes('Youssef Amrani'));

  const waAppt = buildAppointmentWhatsAppUrl(
    {
      bookingCode: 'RDV-2026-1029',
      reason: 'eye_exam',
      dateIso: '2026-12-15',
      timeSlot: '10:30',
      fullName: 'Nadia Benali',
      phone: '0701122334',
      notes: '',
    },
    'ar'
  );
  assert.ok(waAppt.startsWith(`https://wa.me/${WHATSAPP_NUMBER_INTL}?text=`));
  assert.ok(decodeURIComponent(waAppt).includes('RDV-2026-1029'));
});

test('input sanitizers and stored cart hydration block tampered payloads, negative prices, and unsafe URLs', () => {
  assert.equal(sanitizeTextInput('Salma\r\n<script>alert(1)</script>', 80), 'Salma scriptalert(1)/script');
  assert.equal(sanitizeFileName('../../etc/passwd<img src=x>.pdf'), 'passwdimg src=x.pdf');
  assert.equal(isSafeAssetOrHttpUrl('/images/frame.jpg'), true);
  assert.equal(isSafeAssetOrHttpUrl('https://example.com/frame.jpg'), true);
  assert.equal(isSafeAssetOrHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAssetOrHttpUrl('//evil.example.com/x.png'), false);

  const tamperedCart = [
    {
      cartItemId: 'bad-price',
      productId: 'opt-atlas-round',
      productName: { fr: 'Atlas', ar: 'أطلس', en: 'Atlas' },
      category: 'optical',
      selectedColor: { id: 'gold', hex: '#D4AF37', name: { fr: 'Or', ar: 'ذهبي', en: 'Gold' } },
      unitPriceDh: -500,
      basePriceDh: 790,
      lensPriceDh: 0,
      quantity: 1,
      visualKind: 'photo',
    },
    {
      cartItemId: 'ok-item',
      productId: 'opt-atlas-round',
      productName: { fr: 'Atlas <script>', ar: 'أطلس', en: 'Atlas' },
      category: 'optical',
      selectedColor: { id: 'gold', hex: '#D4AF37', name: { fr: 'Or', ar: 'ذهبي', en: 'Gold' } },
      unitPriceDh: 790,
      basePriceDh: 790,
      lensPriceDh: 0,
      quantity: 2,
      imageUrl: 'javascript:alert(1)',
      visualKind: 'photo',
    },
  ];

  const hydrated = sanitizeStoredCartItems(tamperedCart);
  assert.equal(hydrated.length, 1);
  assert.equal(hydrated[0].cartItemId, 'ok-item');
  assert.equal(hydrated[0].imageUrl, undefined);
  assert.equal(hydrated[0].productName.fr.includes('<'), false);

  const oversizedErrors = validateCheckoutForm(
    {
      fullName: 'A'.repeat(INPUT_LIMITS.fullName + 20),
      phone: '0612345678',
      city: 'C'.repeat(INPUT_LIMITS.city + 20),
      address: 'B'.repeat(INPUT_LIMITS.address + 20),
      note: '',
      paymentMethod: 'cod',
    },
    'en'
  );
  assert.ok(oversizedErrors.fullName);
  assert.ok(oversizedErrors.city);
  assert.ok(oversizedErrors.address);
});
