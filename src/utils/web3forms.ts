import type {
  AppointmentConfirmation,
  CartItem,
  OrderConfirmation,
} from '../types/store';
import {
  getAppointmentReasonLabel,
  PRESCRIPTION_LENS_OPTIONS,
} from './storeLogic';

export const WEB3FORMS_ACCESS_KEY = 'a5e7dbf6-f845-4e12-a940-22890d5f1287';
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
export const WEB3FORMS_FROM_NAME = 'Boutique BENDOUBAJ Optic';

export interface OrderWeb3FormsPayload {
  access_key: string;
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
  access_key: string;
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
    return `Photo d’ordonnance à envoyer sur WhatsApp (fichier sélectionné : ${item.prescriptionFileName})`;
  }
  return 'Photo d’ordonnance à envoyer sur WhatsApp';
}

export function formatOrderItemsForEmail(items: CartItem[]): string {
  return items
    .map((item, idx) => {
      const model = item.productName.fr;
      const color = item.selectedColor.name.fr;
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
  const clientName = order.customer.fullName.trim();
  const isCod = order.customer.paymentMethod === 'cod';
  const paymentLabel = isCod
    ? 'Paiement à la livraison (Cash on Delivery)'
    : 'Retrait en boutique (Chichaoua)';

  return {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: `Nouvelle Commande BENDOUBAJ Optic — ${clientName} (${order.totalDh} DH)`,
    from_name: WEB3FORMS_FROM_NAME,
    botcheck,
    Numero_Commande: order.orderNumber,
    Client: clientName,
    Telephone: order.customer.phone.trim(),
    Ville: isCod ? order.customer.city.trim() : 'Chichaoua (Retrait en boutique)',
    Adresse: isCod
      ? order.customer.address.trim()
      : 'Retrait en boutique — Avenue Ennahda, Bloc 1, Chichaoua',
    Mode_Paiement: paymentLabel,
    Produits_Commandes: formatOrderItemsForEmail(order.items),
    Total_A_Payer: `${order.totalDh} DH`,
    Note_Client: order.customer.note.trim() || 'Aucune',
  };
}

export function buildAppointmentWeb3FormsPayload(
  booking: AppointmentConfirmation,
  botcheck = false
): AppointmentWeb3FormsPayload {
  const clientName = booking.fullName.trim();
  const motif = getAppointmentReasonLabel(booking.reason, 'fr');

  return {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: `Nouveau Rendez-vous BENDOUBAJ Optic — ${clientName} (${booking.dateIso} à ${booking.timeSlot})`,
    from_name: WEB3FORMS_FROM_NAME,
    botcheck,
    Numero_Rendez_Vous: booking.bookingCode,
    Motif: motif,
    Date: booking.dateIso,
    Heure: booking.timeSlot,
    Client: clientName,
    Telephone: booking.phone.trim(),
    Note_Client: booking.notes.trim() || 'Aucune',
  };
}

export async function submitWeb3Form(
  payload: OrderWeb3FormsPayload | AppointmentWeb3FormsPayload,
  fetchImpl: typeof fetch = fetch
): Promise<Web3FormsSubmitResult> {
  try {
    const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    let data: { success?: boolean; message?: string } | null = null;
    try {
      data = (await response.json()) as { success?: boolean; message?: string };
    } catch {
      data = null;
    }

    if (response.ok && data?.success === true) {
      return { ok: true, message: data.message };
    }

    return {
      ok: false,
      error: data?.message || `HTTP ${response.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}
