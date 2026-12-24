import type {
  AppointmentConfirmation,
  CartItem,
  OrderConfirmation,
} from '../types/store';
import {
  getAppointmentReasonLabel,
  INPUT_LIMITS,
  PRESCRIPTION_LENS_OPTIONS,
  sanitizeFileName,
  sanitizePhoneInput,
  sanitizeTextInput,
} from './storeLogic';

export const FORM_SUBMIT_ENDPOINT = '/api/submit-form';
export const WEB3FORMS_FROM_NAME = 'Boutique BENDOUBAJ Optic';

export interface OrderWeb3FormsPayload {
  formType: 'order';
  subject: string;
  from_name: string;
  botcheck: boolean;
  Numero_Commande: string;
  Client: string;
  Telephone: string;
  Ville: string;
  Adresse: string;
  Mode_Paiement: string;
  Produits_Commandes: string;
  Total_A_Payer: string;
  Note_Client: string;
}

export interface AppointmentWeb3FormsPayload {
  formType: 'appointment';
  subject: string;
  from_name: string;
  botcheck: boolean;
  Numero_Rendez_Vous: string;
  Motif: string;
  Date: string;
  Heure: string;
  Client: string;
  Telephone: string;
  Note_Client: string;
}

export type Web3FormsSubmitResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

function getFrenchLensOptionLabel(item: CartItem): string {
  if (!item.lensChoice) {
    return 'Aucune option de verres (Accessoire / Produit standard)';
  }
  if (item.lensChoice === 'frame_only') {
    return 'Monture seule';
  }
  if (item.lensChoice === 'non_prescription_blue') {
    return 'Sans correction — Anti-lumière bleue';
  }
  const opt = PRESCRIPTION_LENS_OPTIONS.find((o) => o.id === item.prescriptionLensType);
  return opt ? opt.label.fr : 'Verres correcteurs';
}

function getFrenchPrescriptionDetail(item: CartItem): string {
  if (item.lensChoice !== 'prescription') {
    return 'Non requise';
  }
  if (item.wantsInStoreExam) {
    return 'Examen de vue souhaité en boutique avec Zayneb Bendoubaj';
  }
  if (item.prescriptionFileName) {
    const cleanFile = sanitizeFileName(item.prescriptionFileName);
    return `Photo d’ordonnance à envoyer sur WhatsApp (fichier sélectionné : ${cleanFile})`;
  }
  return 'Photo d’ordonnance à envoyer sur WhatsApp';
}

export function formatOrderItemsForEmail(items: CartItem[]): string {
  return items
    .map((item, idx) => {
      const model = sanitizeTextInput(item.productName.fr, 120);
      const color = sanitizeTextInput(item.selectedColor.name.fr, 60);
      const lensOption = getFrenchLensOptionLabel(item);
      const prescription = getFrenchPrescriptionDetail(item);
      return `${idx + 1}. Modèle : ${model} | Couleur : ${color} | Verres : ${lensOption} | Ordonnance : ${prescription} | Quantité : ${item.quantity} | Prix unitaire : ${item.unitPriceDh} DH`;
    })
    .join('\n');
}

export function buildOrderWeb3FormsPayload(
  order: OrderConfirmation,
  botcheck = false
): OrderWeb3FormsPayload {
  const clientName = sanitizeTextInput(order.customer.fullName, INPUT_LIMITS.fullName);
  const isCod = order.customer.paymentMethod === 'cod';
  const paymentLabel = isCod
    ? 'Paiement à la livraison (Cash on Delivery)'
    : 'Retrait en boutique (Chichaoua)';

  return {
    formType: 'order',
    subject: `Nouvelle Commande BENDOUBAJ Optic — ${clientName} (${order.totalDh} DH)`,
    from_name: WEB3FORMS_FROM_NAME,
    botcheck,
    Numero_Commande: sanitizeTextInput(order.orderNumber, 32),
    Client: clientName,
    Telephone: sanitizePhoneInput(order.customer.phone),
    Ville: isCod
      ? sanitizeTextInput(order.customer.city, INPUT_LIMITS.city)
      : 'Chichaoua (Retrait en boutique)',
    Adresse: isCod
      ? sanitizeTextInput(order.customer.address, INPUT_LIMITS.address)
      : 'Retrait en boutique — Avenue Ennahda, Bloc 1, Chichaoua',
    Mode_Paiement: paymentLabel,
    Produits_Commandes: formatOrderItemsForEmail(order.items),
    Total_A_Payer: `${order.totalDh} DH`,
    Note_Client: sanitizeTextInput(order.customer.note, INPUT_LIMITS.note) || 'Aucune',
  };
}

export function buildAppointmentWeb3FormsPayload(
  booking: AppointmentConfirmation,
  botcheck = false
): AppointmentWeb3FormsPayload {
  const clientName = sanitizeTextInput(booking.fullName, INPUT_LIMITS.fullName);
  const motif = getAppointmentReasonLabel(booking.reason, 'fr');

  return {
    formType: 'appointment',
    subject: `Nouveau Rendez-vous BENDOUBAJ Optic — ${clientName} (${booking.dateIso} à ${booking.timeSlot})`,
    from_name: WEB3FORMS_FROM_NAME,
    botcheck,
    Numero_Rendez_Vous: sanitizeTextInput(booking.bookingCode, 32),
    Motif: motif,
    Date: sanitizeTextInput(booking.dateIso, 20),
    Heure: sanitizeTextInput(booking.timeSlot, 16),
    Client: clientName,
    Telephone: sanitizePhoneInput(booking.phone),
    Note_Client: sanitizeTextInput(booking.notes, INPUT_LIMITS.note) || 'Aucune',
  };
}

export async function submitWeb3Form(
  payload: OrderWeb3FormsPayload | AppointmentWeb3FormsPayload,
  fetchImpl: typeof fetch = fetch
): Promise<Web3FormsSubmitResult> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? globalThis.setTimeout(() => controller.abort(), 12000) : null;

  try {
    const response = await fetchImpl(FORM_SUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller?.signal,
    });

    let data: { ok?: boolean; success?: boolean; message?: string; error?: string } | null = null;
    try {
      data = (await response.json()) as {
        ok?: boolean;
        success?: boolean;
        message?: string;
        error?: string;
      };
    } catch {
      data = null;
    }

    if (response.ok && (data?.ok === true || data?.success === true)) {
      return { ok: true, message: data.message };
    }

    return {
      ok: false,
      error: data?.error || data?.message || `HTTP ${response.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  } finally {
    if (timeoutId !== null) {
      globalThis.clearTimeout(timeoutId);
    }
  }
}
