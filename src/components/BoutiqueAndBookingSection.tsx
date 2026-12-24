import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Phone } from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import type {
  AppointmentConfirmation,
  AppointmentFormData,
  AppointmentReason,
  Language,
} from '../types/store';
import { BOUTIQUE_IMAGES } from '../data/products';
import { TRANSLATIONS } from '../data/translations';
import {
  buildAppointmentWhatsAppUrl,
  generateReferenceCode,
  getAppointmentReasonLabel,
  getAvailableSlotsForDate,
  getUpcomingDates,
  INPUT_LIMITS,
  parseLocalDateIso,
  sanitizePhoneInput,
  sanitizeTextInput,
  STORE_PHONE_LOCAL,
  validateAppointmentForm,
  WHATSAPP_NUMBER_INTL,
  type ValidationErrors,
} from '../utils/storeLogic';
import { buildAppointmentWeb3FormsPayload, submitWeb3Form } from '../utils/web3forms';
import { ScrollReveal } from './ScrollReveal';

interface BoutiqueAndBookingSectionProps {
  lang: Language;
  requestedReason?: { reason: AppointmentReason; notes?: string; token: number } | null;
}

const REASONS: Array<{
  id: AppointmentReason;
  shortLabel: Record<Language, string>;
}> = [
  {
    id: 'eye_exam',
    shortLabel: {
      fr: 'Examen de la vue',
      ar: 'فحص النظر',
      en: 'Eye Examination',
    },
  },
  {
    id: 'frame_styling',
    shortLabel: {
      fr: 'Conseil & Essayage',
      ar: 'استشارة وتجربة',
      en: 'Styling & Try-On',
    },
  },
  {
    id: 'free_adjustment',
    shortLabel: {
      fr: 'Réglage gratuit',
      ar: 'ضبط مجاني',
      en: 'Free Adjustment',
    },
  },
];

function formatDateChip(
  dateIso: string,
  lang: Language
): { weekday: string; dayNum: string; month: string } {
  const date = parseLocalDateIso(dateIso);
  const locale = lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR';
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date),
    dayNum: String(date.getDate()),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }).format(date),
  };
}

export const BoutiqueAndBookingSection: React.FC<BoutiqueAndBookingSectionProps> = ({
  lang,
  requestedReason,
}) => {
  const tb = TRANSLATIONS[lang].boutique;
  const tr = TRANSLATIONS[lang].booking;

  const upcomingDays = useMemo(() => getUpcomingDates(new Date(), 14), []);
  const firstOpenDay = useMemo(
    () => upcomingDays.find((d) => !d.isClosed) ?? upcomingDays[0],
    [upcomingDays]
  );

  const [form, setForm] = useState<AppointmentFormData>({
    reason: 'eye_exam',
    dateIso: firstOpenDay.dateIso,
    timeSlot: firstOpenDay.allSlots.includes('10:30')
      ? '10:30'
      : firstOpenDay.allSlots[0] ?? '',
    fullName: '',
    phone: '',
    notes: '',
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [confirmation, setConfirmation] = useState<AppointmentConfirmation | null>(null);
  const [showAllSlots, setShowAllSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFailedBooking, setSubmitFailedBooking] =
    useState<AppointmentConfirmation | null>(null);
  const [botcheck, setBotcheck] = useState(false);

  useEffect(() => {
    if (!requestedReason) return;
    setConfirmation(null);
    setSubmitFailedBooking(null);
    setForm((prev) => ({
      ...prev,
      reason: requestedReason.reason,
      notes: requestedReason.notes !== undefined ? requestedReason.notes : prev.notes,
    }));
  }, [requestedReason]);

  const selectedDayAvailability = useMemo(
    () => getAvailableSlotsForDate(form.dateIso),
    [form.dateIso]
  );

  const handleSelectDate = (dateIso: string) => {
    const availability = getAvailableSlotsForDate(dateIso);
    if (availability.isClosed) return;
    setForm((prev) => ({
      ...prev,
      dateIso,
      timeSlot: availability.allSlots.includes(prev.timeSlot)
        ? prev.timeSlot
        : availability.allSlots.includes('10:30')
          ? '10:30'
          : availability.allSlots[0] ?? '',
    }));
    setErrors((prev) => ({ ...prev, dateIso: undefined, timeSlot: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateAppointmentForm(form, lang);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitFailedBooking(null);

    const booking: AppointmentConfirmation = {
      bookingCode: generateReferenceCode('RDV'),
      ...form,
      fullName: sanitizeTextInput(form.fullName, INPUT_LIMITS.fullName),
      phone: sanitizePhoneInput(form.phone),
      notes: sanitizeTextInput(form.notes, INPUT_LIMITS.note),
    };

    setIsSubmitting(true);
    const payload = buildAppointmentWeb3FormsPayload(booking, botcheck);
    const result = await submitWeb3Form(payload);
    setIsSubmitting(false);

    if (result.ok) {
      setConfirmation(booking);
    } else {
      setSubmitFailedBooking(booking);
    }
  };

  // Symmetric 3-column rows matching Maquette 4 (3 morning + 3 afternoon on weekdays; 6 morning on Saturday)
  const visibleMorningSlots = useMemo(() => {
    if (showAllSlots) return selectedDayAvailability.morningSlots;
    const isSaturdayOnly = selectedDayAvailability.afternoonSlots.length === 0;
    const preferred = isSaturdayOnly
      ? ['09:00', '10:00', '11:00', '12:00', '13:00', '13:30']
      : ['09:30', '10:30', '11:30'];
    const filtered = selectedDayAvailability.morningSlots.filter((s) => preferred.includes(s));
    return filtered.length > 0 ? filtered : selectedDayAvailability.morningSlots;
  }, [selectedDayAvailability, showAllSlots]);

  const visibleAfternoonSlots = useMemo(() => {
    if (showAllSlots) return selectedDayAvailability.afternoonSlots;
    const preferred = ['16:30', '17:30', '18:30'];
    const filtered = selectedDayAvailability.afternoonSlots.filter((s) => preferred.includes(s));
    return filtered.length > 0 ? filtered : selectedDayAvailability.afternoonSlots;
  }, [selectedDayAvailability.afternoonSlots, showAllSlots]);

  return (
    <section id="boutique" className="scroll-mt-20 bg-white py-12 lg:py-22 border-b border-[#E6E4DF]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-12">
        {/* Exact 2-Column Split matching Maquette 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN: Real Optometry Space Photo + Zayneb Bendoubaj Profile & Exact Hours */}
          <ScrollReveal className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden bg-[#F7F6F2] border border-[#E6E4DF]">
              <img
                src={BOUTIQUE_IMAGES.examRoom}
                alt="Espace optométrie et miroirs dorés — BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="mt-7">
              <p className="text-[12px] font-medium tracking-[0.14em] uppercase text-[#5A626A]">
                {lang === 'ar'
                  ? 'أخصائية البصريات وقياس النظر'
                  : lang === 'en'
                    ? 'OPTICIAN & OPTOMETRIST'
                    : 'OPTICIENNE OPTOMÉTRISTE'}
              </p>

              <h2 className="mt-1.5 font-display text-[clamp(2.1rem,3.4vw,2.9rem)] font-medium text-[#14171A] leading-[1.1]">
                {tb.title}
              </h2>

              {/* Exact Official Opening Hours matching Maquette 4 */}
              <div className="mt-5 space-y-1.5 text-[14px] sm:text-[15px] text-[#14171A] tabular-price">
                <p>
                  {lang === 'ar'
                    ? 'الإثنين – الجمعة : 09:00 – 14:00 | 16:00 – 20:00'
                    : lang === 'en'
                      ? 'Mon – Fri : 09:00 – 14:00 | 16:00 – 20:00'
                      : 'Lun – Ven : 09h00 – 14h00 | 16h00 – 20h00'}
                </p>
                <p>
                  {lang === 'ar'
                    ? 'السبت : 09:00 – 14:00'
                    : lang === 'en'
                      ? 'Saturday : 09:00 – 14:00'
                      : 'Samedi : 09h00 – 14h00'}
                </p>
                <p className="text-[#5A626A]">
                  {lang === 'ar'
                    ? 'الأحد : مغلق'
                    : lang === 'en'
                      ? 'Sunday : Closed'
                      : 'Dimanche : Fermé'}
                </p>
              </div>

              <a
                href={`tel:+${WHATSAPP_NUMBER_INTL}`}
                className="mt-5 inline-flex items-center gap-2.5 text-[15px] font-medium text-[#14171A] hover:text-[#0F8B80] transition-colors tabular-price"
              >
                <Phone className="w-[17px] h-[17px] text-[#14171A]" strokeWidth={1.5} />
                <span dir="ltr">{STORE_PHONE_LOCAL}</span>
              </a>

              <p className="mt-6 pt-5 border-t border-[#E6E4DF] text-[14px] text-[#5A626A] leading-[1.65] max-w-[52ch]">
                {tb.bio2}
              </p>
            </div>
          </ScrollReveal>

          {/* RIGHT COLUMN: Alabaster Appointment Booking Card matching Maquette 4 */}
          <div id="rendez-vous" className="lg:col-span-6 scroll-mt-24">
            <ScrollReveal delayMs={100}>
            <div className="rounded-[20px] bg-[#F7F6F2] border border-[#E6E4DF] p-6 sm:p-9 lg:p-10">
              <h3 className="font-display text-[clamp(1.85rem,3vw,2.45rem)] font-medium text-[#14171A] leading-[1.12]">
                {tr.title}
              </h3>

              {confirmation ? (
                <div
                  className="mt-7 py-6 text-center space-y-6"
                  data-testid="appointment-confirmed"
                >
                  <div className="w-14 h-14 rounded-full bg-[#E8F6F4] text-[#0F8B80] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-display text-2xl font-medium text-[#14171A]">
                      {tr.confirmedTitle}
                    </h4>
                    <p className="mt-1.5 text-[13px] font-semibold text-[#0B6E65] tabular-price">
                      {confirmation.bookingCode}
                    </p>
                    <p className="mt-2.5 text-[14px] text-[#5A626A] leading-relaxed">
                      {tr.confirmedBody}
                    </p>
                  </div>

                  <div className="rounded-[16px] bg-white border border-[#E6E4DF] p-5 text-start space-y-1.5 text-[14px]">
                    <p className="font-semibold text-[#14171A]">
                      {getAppointmentReasonLabel(confirmation.reason, lang)}
                    </p>
                    <p className="text-[#5A626A] tabular-price">
                      {confirmation.dateIso} · {confirmation.timeSlot}
                    </p>
                    <p className="text-[#5A626A]">
                      {confirmation.fullName} · {confirmation.phone}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <a
                      href={buildAppointmentWhatsAppUrl(confirmation, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <WhatsAppIcon className="w-[17px] h-[17px] shrink-0" />
                      <span>{tr.sendWhatsAppBtn}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="w-full min-h-[46px] px-6 py-2.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] text-[14px] font-medium text-[#14171A] transition-colors cursor-pointer"
                    >
                      {tr.newBookingBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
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

                  {/* 1. Reason Pills matching Maquette 4 */}
                  <div className="flex flex-wrap gap-2.5" role="group" aria-label={tr.step1}>
                    {REASONS.map((reason) => {
                      const active = form.reason === reason.id;
                      return (
                        <button
                          key={reason.id}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, reason: reason.id }))}
                          aria-pressed={active}
                          className={`min-h-[42px] px-5 py-2 rounded-full border text-[13px] sm:text-[14px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#0F8B80] bg-[#0F8B80] text-white'
                              : 'border-[#E6E4DF] bg-white text-[#14171A] hover:border-[#0F8B80] hover:text-[#0F8B80]'
                          }`}
                        >
                          {reason.shortLabel[lang]}
                        </button>
                      );
                    })}
                  </div>

                  {/* 2. Date Picker (Blocks Sunday automatically & adapts Saturday slots) */}
                  <div>
                    <div
                      className="flex items-stretch gap-2 overflow-x-auto pb-1.5"
                      role="group"
                      aria-label={tr.step2}
                    >
                      {upcomingDays.map((day) => {
                        const chip = formatDateChip(day.dateIso, lang);
                        const active = form.dateIso === day.dateIso;
                        return (
                          <button
                            key={day.dateIso}
                            type="button"
                            disabled={day.isClosed}
                            onClick={() => handleSelectDate(day.dateIso)}
                            aria-pressed={active}
                            aria-label={
                              day.isClosed
                                ? `${chip.weekday} ${chip.dayNum} ${chip.month} — ${tr.closedLabel}`
                                : `${chip.weekday} ${chip.dayNum} ${chip.month}`
                            }
                            className={`min-w-[68px] px-2.5 py-2.5 rounded-[14px] border text-center transition-colors shrink-0 flex flex-col items-center justify-center ${
                              day.isClosed
                                ? 'border-[#E6E4DF] bg-[#F7F6F2] text-[#8C949C]/70 cursor-not-allowed'
                                : active
                                  ? 'border-[#0F8B80] bg-[#0F8B80] text-white cursor-pointer'
                                  : 'border-[#E6E4DF] bg-white text-[#14171A] hover:border-[#0F8B80] cursor-pointer'
                            }`}
                          >
                            <span className="text-[11px] font-medium capitalize">
                              {chip.weekday}
                            </span>
                            <span className="text-[16px] font-semibold leading-tight tabular-price mt-0.5">
                              {chip.dayNum}
                            </span>
                            <span className="text-[10px] opacity-80">
                              {day.isClosed ? tr.closedLabel : chip.month}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.dateIso && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#B91C1C]">
                        {errors.dateIso}
                      </p>
                    )}
                  </div>

                  {/* 3. White / Emerald Clickable Pill Time Slots Grid matching Maquette 4 */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      {visibleMorningSlots.map((slot) => {
                        const active = form.timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setForm((f) => ({ ...f, timeSlot: slot }));
                              setErrors((e) => ({ ...e, timeSlot: undefined }));
                            }}
                            aria-pressed={active}
                            className={`min-h-[44px] py-2.5 px-3 rounded-full border text-[14px] font-medium tabular-price transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0F8B80] bg-[#0F8B80] text-white'
                                : 'border-[#E6E4DF] bg-white text-[#14171A] hover:border-[#0F8B80]'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>

                    {visibleAfternoonSlots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2.5">
                        {visibleAfternoonSlots.map((slot) => {
                          const active = form.timeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                setForm((f) => ({ ...f, timeSlot: slot }));
                                setErrors((e) => ({ ...e, timeSlot: undefined }));
                              }}
                              aria-pressed={active}
                              className={`min-h-[44px] py-2.5 px-3 rounded-full border text-[14px] font-medium tabular-price transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#0F8B80] bg-[#0F8B80] text-white'
                                  : 'border-[#E6E4DF] bg-white text-[#14171A] hover:border-[#0F8B80]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#0B6E65] bg-[#E8F6F4] rounded-[12px] px-4 py-2.5">
                        {tr.saturdayNote}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setShowAllSlots((prev) => !prev)}
                        className="text-[12px] font-medium text-[#5A626A] hover:text-[#0F8B80] underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        {showAllSlots
                          ? lang === 'ar'
                            ? 'عرض الأوقات الرئيسية'
                            : lang === 'en'
                              ? 'Show key times'
                              : 'Afficher moins de créneaux'
                          : lang === 'ar'
                            ? 'عرض جميع الأوقات'
                            : lang === 'en'
                              ? 'View all times'
                              : 'Voir tous les créneaux'}
                      </button>
                    </div>

                    {errors.timeSlot && (
                      <p role="alert" className="text-[12px] text-[#B91C1C]">
                        {errors.timeSlot}
                      </p>
                    )}
                  </div>

                  {/* 4. Compact Name & Phone Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label
                        htmlFor="rdv-name"
                        className="block text-[12px] font-medium text-[#5A626A] mb-1.5"
                      >
                        {tr.fullNameLabel} *
                      </label>
                      <input
                        id="rdv-name"
                        type="text"
                        required
                        maxLength={INPUT_LIMITS.fullName}
                        value={form.fullName}
                        onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                        placeholder="Ex : Nadia Benali"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                      />
                      {errors.fullName && (
                        <p role="alert" className="mt-1 text-[12px] text-[#B91C1C]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="rdv-phone"
                        className="block text-[12px] font-medium text-[#5A626A] mb-1.5"
                      >
                        {tr.phoneLabel} *
                      </label>
                      <input
                        id="rdv-phone"
                        type="tel"
                        required
                        maxLength={INPUT_LIMITS.phone}
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="0708034927"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border border-[#E6E4DF] bg-white focus:border-[#0F8B80] focus:outline-none text-[14px] text-[#14171A] placeholder:text-[#8C949C] transition-colors"
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-[12px] text-[#B91C1C]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Note / Desired Frame from Virtual Try-On */}
                  <div>
                    <label
                      htmlFor="rdv-notes"
                      className="block text-[12px] font-medium text-[#5A626A] mb-1.5"
                    >
                      {tr.notesLabel}
                    </label>
                    <input
                      id="rdv-notes"
                      type="text"
                      maxLength={INPUT_LIMITS.note}
                      value={form.notes}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder={tr.notesPlaceholder}
                      className={`w-full min-h-[46px] px-4 py-2.5 rounded-[12px] border text-[14px] text-[#14171A] placeholder:text-[#8C949C] focus:border-[#0F8B80] focus:outline-none transition-colors ${
                        form.notes.trim().length > 0
                          ? 'border-[#0F8B80]/55 bg-[#E8F6F4]/45'
                          : 'border-[#E6E4DF] bg-white'
                      }`}
                    />
                  </div>

                  {submitFailedBooking && (
                    <div
                      role="alert"
                      className="rounded-[14px] border border-[#DC2626]/25 bg-[#FEF2F2] p-4 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle
                          className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0"
                          strokeWidth={1.75}
                        />
                        <div className="space-y-1">
                          <p className="text-[13px] font-semibold text-[#991B1B]">
                            {tr.submitErrorTitle}
                          </p>
                          <p className="text-[12px] text-[#7F1D1D] leading-relaxed">
                            {tr.submitErrorBody}
                          </p>
                        </div>
                      </div>
                      <a
                        href={buildAppointmentWhatsAppUrl(submitFailedBooking, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[42px] py-2 px-4 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span>{tr.fallbackWhatsAppBtn}</span>
                      </a>
                    </div>
                  )}

                  {/* 5. Full-Width Emerald Pill CTA matching Maquette 4 */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="w-full min-h-[50px] px-8 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] disabled:opacity-70 disabled:cursor-wait text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />}
                    <span>{isSubmitting ? tr.submittingBtn : tr.submitBtn}</span>
                  </button>
                </form>
              )}
            </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
