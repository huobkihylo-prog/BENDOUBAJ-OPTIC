import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppointmentWeb3FormsPayload,
  buildOrderWeb3FormsPayload,
  FORM_SUBMIT_ENDPOINT,
  formatOrderItemsForEmail,
  submitWeb3Form,
} from './web3forms';
import type { AppointmentConfirmation, OrderConfirmation } from '../types/store';

const sampleOrder: OrderConfirmation = {
  orderNumber: 'BO-2026-4821',
  createdAtIso: '2026-12-14T10:00:00.000Z',
  items: [
    {
      cartItemId: 'item-1',
      productId: 'opt-atlas-round',
      productName: { fr: 'Atlas Or & Écaille', ar: 'أطلس ذهبي', en: 'Atlas Gold' },
      category: 'optical',
      selectedColor: {
        id: 'tortoise',
        hex: '#7C4A22',
        name: { fr: 'Écaille Havane', ar: 'صدفي', en: 'Havana Tortoise' },
      },
      unitPriceDh: 1140,
      basePriceDh: 790,
      lensPriceDh: 350,
      quantity: 1,
      lensChoice: 'prescription',
      prescriptionLensType: 'single_vision',
      prescriptionFileName: 'ordonnance-salma.jpg',
      wantsInStoreExam: false,
      visualKind: 'photo',
    },
    {
      cartItemId: 'item-2',
      productId: 'opt-lumiere-crystal',
      productName: { fr: 'Lumière Cristal', ar: 'لوميير كريستال', en: 'Lumiere Crystal' },
      category: 'optical',
      selectedColor: {
        id: 'crystal',
        hex: '#E5E7EB',
        name: { fr: 'Cristal Transparent', ar: 'شفاف', en: 'Clear Crystal' },
      },
      unitPriceDh: 1280,
      basePriceDh: 690,
      lensPriceDh: 590,
      quantity: 2,
      lensChoice: 'prescription',
      prescriptionLensType: 'thinned',
      wantsInStoreExam: true,
      visualKind: 'photo',
    },
  ],
  subtotalDh: 3700,
  deliveryFeeDh: 0,
  totalDh: 3700,
  customer: {
    fullName: 'Salma El Idrissi',
    phone: '0612345678',
    city: 'Chichaoua',
    address: 'Avenue Ennahda, N°12',
    note: 'Livraison après 17h',
    paymentMethod: 'cod',
  },
};

test('formatOrderItemsForEmail includes model, color, lens option, prescription status, qty, and unit price', () => {
  const formatted = formatOrderItemsForEmail(sampleOrder.items);
  const lines = formatted.split('\n');
  assert.equal(lines.length, 2);

  assert.ok(lines[0].includes('Atlas Or & Écaille'));
  assert.ok(lines[0].includes('Écaille Havane'));
  assert.ok(lines[0].includes('Verres Unifocaux HD'));
  assert.ok(lines[0].includes('Photo d’ordonnance à envoyer sur WhatsApp'));
  assert.ok(lines[0].includes('ordonnance-salma.jpg'));
  assert.ok(lines[0].includes('Quantité : 1'));
  assert.ok(lines[0].includes('Prix unitaire : 1140 DH'));

  assert.ok(lines[1].includes('Lumière Cristal'));
  assert.ok(lines[1].includes('Cristal Transparent'));
  assert.ok(lines[1].includes('Verres Amincis (Indice 1.67)'));
  assert.ok(lines[1].includes('Examen de vue souhaité en boutique avec Zayneb Bendoubaj'));
  assert.ok(lines[1].includes('Quantité : 2'));
  assert.ok(lines[1].includes('Prix unitaire : 1280 DH'));
});

test('buildOrderWeb3FormsPayload builds exact required fields without exposing any secret key', () => {
  const codPayload = buildOrderWeb3FormsPayload(sampleOrder, false);
  assert.equal(codPayload.formType, 'order');
  assert.equal('access_key' in codPayload, false);
  assert.equal(
    codPayload.subject,
    'Nouvelle Commande BENDOUBAJ Optic — Salma El Idrissi (3700 DH)'
  );
  assert.equal(codPayload.from_name, 'Boutique BENDOUBAJ Optic');
  assert.equal(codPayload.botcheck, false);
  assert.equal(codPayload.Numero_Commande, 'BO-2026-4821');
  assert.equal(codPayload.Client, 'Salma El Idrissi');
  assert.equal(codPayload.Telephone, '0612345678');
  assert.equal(codPayload.Ville, 'Chichaoua');
  assert.equal(codPayload.Adresse, 'Avenue Ennahda, N°12');
  assert.equal(codPayload.Mode_Paiement, 'Paiement à la livraison (Cash on Delivery)');
  assert.equal(codPayload.Total_A_Payer, '3700 DH');
  assert.equal(codPayload.Note_Client, 'Livraison après 17h');

  const pickupOrder: OrderConfirmation = {
    ...sampleOrder,
    customer: { ...sampleOrder.customer, paymentMethod: 'store_pickup', note: '' },
  };
  const pickupPayload = buildOrderWeb3FormsPayload(pickupOrder);
  assert.equal(pickupPayload.Mode_Paiement, 'Retrait en boutique (Chichaoua)');
  assert.equal(pickupPayload.Note_Client, 'Aucune');
});

test('buildAppointmentWeb3FormsPayload builds exact subject, strips control/HTML chars, and omits access_key', () => {
  const booking: AppointmentConfirmation = {
    bookingCode: 'RDV-2026-3091',
    reason: 'eye_exam',
    dateIso: '2026-12-16',
    timeSlot: '10:30',
    fullName: 'Nadia\r\nBcc:evil@example.com <script>',
    phone: '0701122334',
    notes: 'Test\u0000 note <b>bold</b>',
  };

  const payload = buildAppointmentWeb3FormsPayload(booking, false);
  assert.equal(payload.formType, 'appointment');
  assert.equal('access_key' in payload, false);
  assert.ok(!payload.Client.includes('\r'));
  assert.ok(!payload.Client.includes('\n'));
  assert.ok(!payload.Client.includes('<'));
  assert.ok(!payload.Note_Client.includes('\u0000'));
  assert.ok(!payload.Note_Client.includes('<'));
  assert.equal(payload.from_name, 'Boutique BENDOUBAJ Optic');
  assert.equal(payload.botcheck, false);
  assert.equal(payload.Motif, 'Examen de la vue / Optométrie');
  assert.equal(payload.Date, '2026-12-16');
  assert.equal(payload.Heure, '10:30');
  assert.equal(payload.Telephone, '0701122334');
});

test('submitWeb3Form posts to relative /api/submit-form endpoint without any client key', async () => {
  const payload = buildOrderWeb3FormsPayload(sampleOrder);
  let capturedUrl = '';
  let capturedBody = '';

  const okFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedBody = String(init?.body ?? '');
    return new Response(JSON.stringify({ ok: true, message: 'Email sent' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  const successResult = await submitWeb3Form(payload, okFetch);
  assert.equal(successResult.ok, true);
  assert.equal(capturedUrl, FORM_SUBMIT_ENDPOINT);
  assert.equal(capturedUrl, '/api/submit-form');
  assert.equal(capturedBody.includes('access_key'), false);

  const failApiFetch = (async () =>
    new Response(JSON.stringify({ ok: false, error: 'Validation failed' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  const failApiResult = await submitWeb3Form(payload, failApiFetch);
  assert.equal(failApiResult.ok, false);

  const networkErrorFetch = (async () => {
    throw new Error('Failed to fetch');
  }) as typeof fetch;

  const networkResult = await submitWeb3Form(payload, networkErrorFetch);
  assert.equal(networkResult.ok, false);
});
