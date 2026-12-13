# BENDOUBAJ OPTIC & OPTOMETRY

Trilingual (**French / Arabic RTL / English**) e-commerce storefront, lens configurator, in-store appointment booking system, and live eye-health news feed for **BENDOUBAJ OPTIC & OPTOMETRY**, directed by **Zayneb Bendoubaj (Optician & Optometrist)** in Chichaoua, Morocco.

## Features

- **Trilingual Experience (FR / AR RTL / EN):** Dedicated language welcome screen, instant header language switcher, and full right-to-left (`dir="rtl"`) Arabic typography using `IBM Plex Sans Arabic`.
- **Optical Storefront & 3-Step Lens Configurator:** Filterable catalog (Frames, Sunglasses, Lenses, Contact Lenses, Accessories), color swatch preview, face-shape fit guide, prescription upload or in-store eye exam option, slide-over shopping bag, Cash on Delivery (COD) guest checkout, and WhatsApp order confirmation.
- **Live Eye Health & Optometry News:** 100% automatic ophthalmology and optometry news feed calling the public `https://api.rss2json.com/v1/api.json?rss_url=...` endpoint directly—no API key, environment variables, or `.env` file required—adapting automatically to the active language (`FR`, `AR`, `EN`) with 2-hour per-language `localStorage` caching and an on-demand refresh button.
- **In-Store Appointment Booking:** Live slot selection aligned with the Chichaoua boutique hours (Monday–Friday `09:00–14:00` & `16:00–20:00`, Saturday `09:00–14:00`, Sunday automatically closed) with one-click WhatsApp confirmation.

## Getting Started Locally

### Prerequisites

- Node.js 18+ and npm

### Installation & Development

No environment variables or `.env` file are needed.

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server on http://localhost:3000
npm run dev
```

### Build, Type-Check & Unit Tests

```bash
# TypeScript type-check
npm run lint

# Run unit tests (pricing, schedule rules, RSS feed parsing & 2-hour cache)
npx tsx --test src/utils/storeLogic.test.ts src/utils/newsFeed.test.ts

# Production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

## Automatic Eye Health & Optometry News Feed

The **Actualités Optique & Santé Visuelle / أخبار طب العيون والبصريات / Eye Health & Optometry News** section fetches fresh headlines automatically from Google News RSS via the public `https://api.rss2json.com/v1/api.json?rss_url=...` endpoint:

- **French (`FR`):** Ophthalmology, optometry, visual health, and myopia headlines (`hl=fr&gl=MA`).
- **Arabic (`AR`):** Ophthalmology, eye health, and optics headlines (`hl=ar&gl=MA`).
- **English (`EN`):** Ophthalmology, optometry, eye health, and vision care headlines (`hl=en&gl=US`).
- **Caching:** Headlines are cached per language in `localStorage` for **2 hours** to keep page loads instant and minimize API calls. Visitors can click the refresh icon button at any time to request fresh headlines.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide Icons + Official Brand SVGs (WhatsApp, Instagram, Facebook)
