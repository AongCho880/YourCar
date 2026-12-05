# 🚗 YourCar: Car Marketplace with AI-Generated Ads

A full-stack car marketplace built with **Next.js 15**, **Supabase** and **Google Gemini** (via Genkit). Buyers browse and filter listings and contact the seller on WhatsApp or Messenger in one tap. The admin manages inventory, reviews and complaints from a dashboard, and gets **AI-written ad copy** and **ready-to-post Facebook content** for each car.

![Car listings](docs/screenshots/listings.png)

---

## ✨ Features

### For buyers
- **Browse and filter** cars by make, condition, price range and free-text search, in a **grid or list** view with pagination.
- **Car detail pages** with an image carousel and a full-screen gallery, specs, features and description.
- **One-tap contact:** the WhatsApp message is pre-filled with the car's details and a link to the listing, and Messenger opens a chat with the seller.
- **Reviews and complaints:** submit star-rated reviews or complaints through simple forms. Reviews the admin approves appear as **testimonials** on the homepage. Reviewers' emails are never shown publicly.
- **Responsive** layout, from phone to desktop.

### For the admin
- **Secure login** with Supabase Auth, plus a complete **password reset flow** (email link → set new password) and account management. Every admin API route checks the admin's Supabase access token.
- **Inventory management:** add, edit and delete cars, upload multiple images to Supabase Storage, and **mark cars as sold**. Sold cars move to their own table and disappear from the public site.
- **AI ad copy:** one click generates a polished listing description with **Gemini 2.0 Flash** through a Genkit flow, behind an admin-only API route.
- **Facebook post generator:** creates post text and lets you pick images for the Facebook page.
- **Reviews moderation:** choose which reviews to show as testimonials, or delete them.
- **Complaints inbox**, with a resolved/pending status for each complaint.
- **Contact settings:** WhatsApp number, Messenger link and Facebook page, all editable without a redeploy.
- **Statistics page** (UI prototype with sample data; real analytics is on the roadmap).

## 📸 Screenshots

| Landing page | Car details |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Car details](docs/screenshots/car-details.png) |

| Admin dashboard | Add a car (with AI ad copy) |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Add car form](docs/screenshots/admin-add-car.png) |

| Reviews moderation | Contact settings |
|---|---|
| ![Admin reviews](docs/screenshots/admin-reviews.png) | ![Admin settings](docs/screenshots/admin-settings.png) |

| Write a review | Admin login | Mobile |
|---|---|---|
| ![Review form](docs/screenshots/submit-review.png) | ![Admin login](docs/screenshots/admin-login.png) | <img src="docs/screenshots/mobile.png" width="220" alt="Mobile view"> |

<sub>The screenshots use sample data and illustrated car images.</sub>

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 15 (App Router, Route Handlers, Server Actions), React 18, TypeScript |
| UI | Tailwind CSS, shadcn/ui (Radix UI), Lucide icons, Embla Carousel, Recharts |
| Forms | React Hook Form and Zod |
| Backend | Supabase: Postgres database, Auth, Storage (with Row Level Security) |
| AI | Genkit with the Google AI plugin (Gemini 2.0 Flash) |
| State | React Context (`AuthContext`, `CarContext`) |

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser
      P[Public pages<br/>listings · details · reviews]
      A[Admin pages<br/>dashboard · forms · moderation]
    end
    P -->|fetch| API[Next.js Route Handlers<br/>/api/cars · /api/reviews · /api/complaints<br/>/api/brands · /api/admin-settings · /api/upload]
    A -->|"fetch + Bearer token"| API
    A -->|"fetch + Bearer token"| AIR["/api/ai/ad-copy"]
    AIR --> AI[Genkit flow<br/>generateAdCopy]
    AI --> G[(Google Gemini)]
    A -->|"supabase-js (auth)"| SA[Supabase Auth]
    API -->|service-role client| DB[(Supabase Postgres)]
    API --> ST[(Supabase Storage<br/>car-images bucket)]
    P -->|"wa.me / m.me links"| WM[WhatsApp / Messenger]
```

- **Data access** goes through Next.js Route Handlers that use a server-only Supabase client (`src/lib/supabaseAdmin.ts`). That client bypasses Row Level Security, so every admin route calls `requireAdmin()`, which checks the `Bearer` access token sent by `authFetch()` on the client.
- **Public endpoints** only return safe columns (for example, testimonials without emails), and new reviews can't mark themselves as testimonials.
- **Images** are uploaded through `/api/upload` to a public `car-images` bucket. Deleting a car also removes its images from storage.
- **AI:** `src/ai/flows/generate-ad-copy.ts` defines a typed Genkit flow. Zod schemas describe the car details going in and the ad copy coming out, and the flow calls Gemini.

### Data model (`schema.sql`)

| Table | Purpose |
|---|---|
| `cars` | make, model, year, price, mileage, condition, features[], images[], description, isSold |
| `car_brand` | list of makes used by the filters and the car form |
| `reviews` | name, rating (1–5), comment, occupation, `is_testimonial` |
| `complaints` | name, email, details, `is_resolved` |
| `admin_settings` | WhatsApp number, Messenger link, Facebook page (single row) |

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                # Landing page
│   ├── homepage/               # Car listings with filters
│   ├── cars/[id]/              # Car details + Facebook post generator (admin)
│   ├── contact/review|complaint
│   ├── admin/                  # Login, forgot/update password, dashboard, cars/new,
│   │                           # cars/edit/[id], reviews, complaints, settings, statistics, account
│   └── api/                    # Route handlers (cars, reviews, complaints, brands, upload, ai/ad-copy, …)
├── ai/                         # Genkit setup and flows (ad copy, login notification)
├── components/                 # CarCard, FilterControls, CarForm, Navbar, shadcn/ui…
├── contexts/                   # AuthContext, CarContext
├── lib/                        # Supabase clients (browser + server/requireAdmin), authFetch, utils
└── types/                      # Car, Review, Complaint types
schema.sql                      # Tables, RLS policies, storage bucket, seed data
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or 20
- A free [Supabase](https://supabase.com) project
- A [Gemini API key](https://aistudio.google.com/app/apikey) (for the AI features)

### 1. Install

```bash
git clone https://github.com/AongCho880/YourCar.git
cd YourCar
npm install
```

### 2. Set up Supabase
1. Create a project and open the **SQL Editor**.
2. Run [`schema.sql`](schema.sql). It creates the tables, Row Level Security policies, the `car-images` storage bucket, and some seed brands and reviews.
3. Go to **Authentication → Users → Add user** and create your admin account.
4. Under **Authentication → URL Configuration**, add `http://localhost:9003/admin/update-password` (and your production URL) to **Redirect URLs** so password-reset links work.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service-role key, **server only, never expose it** |
| `GEMINI_API_KEY` | for AI | Google Gemini key used by Genkit |
| `NEXT_PUBLIC_BASE_URL` | optional | Public site URL used in shared car links |
| `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_ACCESS_TOKEN` | optional | Posting straight to a Facebook Page |

> `.env*` files are git-ignored. Only `.env.example` is committed.

### 4. Run

```bash
npm run dev          # http://localhost:9003
npm run genkit:dev   # optional: Genkit developer UI for testing AI flows (http://localhost:4000)
```

Open `/admin` to sign in with the user you created.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server on port 9003 (Turbopack) |
| `npm run build` / `npm start` | Production build and start |
| `npm run genkit:dev` | Genkit developer UI |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |

## 🗺️ Roadmap

- [ ] Real analytics for the statistics page (page views, contact clicks)
- [ ] Fuel type and transmission fields on cars
- [ ] Saved searches and favorite cars for buyers
- [ ] Live deployment

## 👤 Author

**Aong Cho**: [GitHub @AongCho880](https://github.com/AongCho880)
