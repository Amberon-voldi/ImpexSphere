# ImpexSphere mobile

The iOS and Android app for ImpexSphere, built with [Expo](https://expo.dev) (SDK 58), Expo Router and TypeScript. It talks to the website's JSON API (`/api/m/*`, plus the existing `/api/enquiry` and `/api/rfq`), so the website must be running for the app to work.

## What's in it

| Tab / screen | What it does |
| --- | --- |
| **Home** | Headline stats, categories, trending offers, recently viewed, open buying requests; search and shortlist in the header |
| **Market** | Every live listing: search, category chips, lab-report and verified-supplier filters, sorting |
| **Messages** | Inbox with unread counts (tab badge), live conversations (refreshes every 5 s), offer cards |
| **Account / Business** | Buying requests, quote & sample requests, profile & password, sign out |
| Listing | Indicative price (the firm price comes in the supplier's quotation), specs, order-value calculator, **request a quote / sample**, supplier card, **save to shortlist**, share |
| Search | Categories, offers and suppliers in one search (like the website's ⌘K) |
| Shortlist | Saved listings compared side by side (price, supplier level, MOQ, stock, lab report…), stored on the device |
| Supplier, Suppliers | Directory and profiles with live offers |
| Buying requests | Board, request detail, **post a request**; suppliers without an account can **send their details** |
| Your request | Offers shared by the trade desk, cheapest (US$/MT) first, **accept / decline** |
| Supplier dashboard | Company status, stats, **views analytics**, listings with **quick price/stock/status update**, quote requests, matching buying requests, sent offers; **send / withdraw offers** |
| Listing editor | **Create, fully edit and delete listings**: category, price preview (₹/kg and US$/MT), MOQ, stock, Incoterms, specification rows (suggested per category), certifications, lab report, status |
| Company profile | Name, location, about, capabilities, certifications, contact email |
| Trade desk (admins) | Overview of what needs attention; offers (share / don't share, notes), enquiries (status, notes, email/call), suppliers (approve, suspend, verification level), buying requests, listings (status, featured), users (role, disable) |
| Sell, About, Contact | The website's pages, with the supplier-application and contact forms |

## Run it

```sh
cd mobile
npm install
npm start          # then press i (iOS simulator), a (Android) or scan the QR code with Expo Go
```

In development the app calls the Next.js dev server on the same machine as Metro, port 3000 (`npm run dev` in the repo root). A phone on the same Wi-Fi works because the app uses Metro's LAN address.

To point it at a deployed site, copy `.env.example` to `.env` and set:

```sh
EXPO_PUBLIC_API_URL=https://your-impexsphere-domain.com
```

| Command | Does |
| --- | --- |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (Expo config) |
| `npx expo-doctor` | Checks dependency versions and config |
| `npx expo install <pkg>` | Adds a package at the version that matches the SDK |

## Build for the stores

Use EAS Build. `eas.json` has two profiles, both pointed at the live site (`https://impexsphere.com`):

- `npx eas-cli@latest build --profile preview` makes an internal test build (an installable APK on Android, ad-hoc on iOS).
- `npx eas-cli@latest build --profile production` makes store builds; the build number goes up by itself. Then `npx eas-cli@latest submit`.

The first run asks you to sign in to an Expo account and link the project, and sets up signing (Apple developer account / Android keystore). Release builds talk to `https://impexsphere.com` even without `eas.json`; only development uses the local dev server. The bundle id / package is `com.matiumtech.impexsphere` (in `app.json`).

The app icon, Android adaptive icon layers, favicon and splash in `assets/` are the website's logo (`public/logo.png`) with IMPEX stacked over SPHERE: navy on white for the icon, light on navy for the splash. `logo-wide.png` and `logo-stacked.png` are the in-app versions.

The launch screen has two parts. The native splash (`splash-icon.png`, set in `app.json`) shows while the app starts. `src/components/AnimatedSplash.tsx` then draws the same picture over it from `assets/splash/` (IMPEX, SPHERE and the gold dot, cut from `splash-icon.png` on the same canvas so they line up), hides the native splash, and animates: the dot pulses and sends out rings, a tagline rises, and once the saved sign-in has been checked the words part and the dot blooms open onto the app. With Reduce Motion on, it simply fades. If you change `splash-icon.png` or its `imageWidth`, recut the layers and update the sizes at the top of that file.

## Motion and feel

`src/components/motion.tsx` holds the shared pieces: `PressableScale` (cards and buttons shrink slightly when pressed, with a light haptic), `FadeIn` (staggered entrance for lists and sections), `Skeleton` (shimmering placeholders while data loads) and `haptic`. All of them respect the system Reduce Motion setting. Photos load through `expo-image` with a short cross-fade.

## Photos

Listing cards, listing pages, buying requests and category tiles show photos of the commodity (`assets/commodities/<category>-<n>.jpg`, 720 × 540). A listing always gets the same photo of its category, chosen from its slug. They're freely licensed photos from Wikimedia Commons. `src/lib/photos.ts` lists each one's author, licence and source; the app credits them under the photo on listing pages and on the Photo credits screen (About → Photo credits), which CC BY and CC BY-SA require. When you add a category, add photos for it there, or its listings show a blank panel.

## How sign-in works

`POST /api/m/auth/login` (or `/signup`) returns a session token. The app keeps it in the device keychain (`expo-secure-store`) and sends `Authorization: Bearer <token>` on every request. The server stores it hashed in `impexsphere.sessions`, the same as website sessions (30 days). Signing out deletes it, and changing the password signs out every other device. Sign-in, sign-up and password-reset rate limits are the same as on the website.

## Layout

```
src/app/            screens (Expo Router: every file is a route)
  (tabs)/           Home, Market, Messages, Account
  listing/[slug]    supplier/[slug]   rfq/…   request/[ref]   thread/[id]
  dashboard/…       index, editor (listings), company, listing/[id] (quick update)
  admin/            index (overview), [resource] (offers, enquiries, suppliers, rfqs, listings, users)
  search  shortlist  sell  about  contact  quote  offer  login  signup  forgot  settings
src/components/     ui.tsx (buttons, cards, fields…), market.tsx (cards, charts, art), brand.tsx (logo), LeadForm
src/lib/            api.ts (fetch + token), auth.tsx, query.ts (React Query), saved.ts (shortlist, recently viewed),
                    content.ts (fixed copy from the website), theme, format, types
```

Data comes through React Query (`useApi(path)`). It refreshes when the app returns to the foreground and on pull-to-refresh. After a change, call `invalidate(prefix)` so screens reload.
