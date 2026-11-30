# AquaNova — Water Purifier E-Commerce (Android + Admin + Spring Boot + Firebase)

Califnco Round 1 assignment. One Android app for **customers** and **dealers**, a live **admin panel** on Vercel,
and a **Spring Boot** backend that uses **Firebase Auth + Firestore + FCM**.

```
taqui-android-app/
├── mobile/     Expo (React Native, TypeScript) Android app — customer & dealer
├── admin/      React + Vite + Tailwind admin panel (Vercel)
├── backend/    Java 21 + Spring Boot 4 REST API (Firebase Admin SDK) — open in IntelliJ
├── scripts/    catalog generator, AI product-image generator, end-to-end smoke test
├── firestore.rules / firebase.json   security rules + local emulator config
└── render.yaml Render blueprint for the backend
```

## Architecture

```
 Android app (Expo)            Admin panel (React, Vercel)
   │  Firebase Auth login         │  Firebase Auth login (ADMIN)
   │  ID token in every request   │  ID token for actions ─────────┐
   ▼                              │  onSnapshot() live listeners ──┼──► Firestore (real time)
 Spring Boot API  ◄───────────────┘                                │
   Controller → Service → Repository (Firestore)                   │
   • verifies Firebase ID token, loads role from users/{uid}       │
   • decides retail vs dealer price, validates stock, MOQ          │
   • Firestore transaction: deduct stock + write order ────────────┘
   • Razorpay order + signature verification
   • FCM push · EmailJS e-mail · TextBee SMS
```

**Why a backend and not direct Firestore writes?** Dealer prices, stock and order status must not be
changeable from a phone. Clients can only *read* what they need (rules in `firestore.rules`); every
write goes through Spring Boot, which re-prices the cart on the server. Changing a request field can
never give a customer the dealer price.

**How "order appears automatically in the admin panel" works:** the backend writes `orders/{id}` →
the admin panel has an `onSnapshot` listener on `orders` → the new row flashes in with a toast and
a sound. The admin changes status → the backend updates Firestore and sends an FCM push → the
customer's order screen, which also listens to its own order document, updates its timeline live.

### Backend (follows the original Aureza repo's conventions)
Same package layout and naming as the original project — `Controller / Service (interface + *impl) /
Repositories / Model / Payload (DTOs) / Exception / config / security / utils`, field injection,
`APIResponce` error body, `MyGlobalExceptionHandler`, `AppConst`, ModelMapper. What changed:

| Original (Aureza) | Now |
|---|---|
| PostgreSQL + JPA `JpaRepository` | Firestore via `FirestoreRepository<T>` base class (one subclass per collection) |
| Custom JWT + BCrypt passwords | `FirebaseAuthFilter` verifies Firebase ID tokens; role from Firestore + custom claim |
| Signup could request `admin` role | Role is decided only by the server; dealers need admin approval |
| Stripe | Razorpay test mode (REST + HMAC signature + payment re-check) |
| Local `images/` folder | Cloudinary URLs |
| No stock checks | Firestore transaction prevents overselling; cancel restocks exactly once |

Main endpoints (`/api/public/**` open, `/api/admin/**` ADMIN only, everything else signed-in):

| Area | Endpoints |
|---|---|
| Catalog | `GET /public/products?category&keyword&sortBy&pageNumber`, `GET /public/products/{id}`, `GET /public/categories` |
| Auth/profile | `POST /auth/register`, `GET /auth/me`, `PUT /users/profile`, `POST /users/fcm-token` |
| Cart & orders | `POST /cart/quote`, `POST /orders/checkout`, `POST /orders/{id}/verify-payment`, `GET /orders/my`, `GET /orders/{id}`, `POST /orders/{id}/cancel` |
| Addresses | `GET/POST /addresses`, `PUT/DELETE /addresses/{id}` |
| Dealer | `POST /dealer/applications`, `GET /dealer/applications/me` |
| Service | `POST /service-bookings`, `GET /service-bookings/my`, `POST /service-bookings/{id}/cancel` |
| Admin | orders + status, dealer approve/reject, service desk, products CRUD, users, analytics, `POST /admin/seed` |

Swagger UI: `http://localhost:8080/swagger-ui.html`

### Firestore collections
`users`, `products` (60 docs, id = `WP001`…), `categories`, `orders`, `addresses`, `dealerApplications`,
`serviceBookings`, `notifications`. The cart lives on the device (persisted) and is priced by `/cart/quote`.

### Mobile app
Expo SDK 58 · Expo Router (protected routes) · TanStack Query · Zustand (persisted cart/settings) ·
React Hook Form + Zod · Reanimated animations · FlashList · expo-image · Lucide icons ·
Firebase JS SDK · expo-notifications (native FCM token) · Razorpay Checkout in a WebView ·
OpenStreetMap (Leaflet) + Nominatim address picker · light/dark mode.

Screens: onboarding, customer/dealer login, register, forgot password, home (banners, categories,
bestsellers, dealer dashboard), shop (search, category chips, sort, infinite grid), product detail
(pinch-zoom lightbox, specs, MOQ), cart (server-priced), checkout (address + Razorpay/COD),
payment, order success, orders & live order tracking, service booking & tickets, addresses with map,
notifications, dealer application, profile (referral code, theme).

**Dealer flow:** customer signs up → *Become a dealer* form → admin approves in the panel → user's role
becomes `DEALER` → logging in through the **Dealer** tab shows the violet wholesale theme, dealer prices,
minimum order quantities and a bulk cart.

### Admin panel
Dashboard (revenue chart, KPIs, live latest orders), Orders (live table, filters, detail drawer,
status workflow), Dealers (approve/reject), Service Desk (assign technician), Products (edit prices,
stock, Cloudinary upload, seed catalog), Customers.

## Verification done
- `backend`: compiles; unit test for Razorpay signature; **30-step end-to-end smoke test**
  (`scripts/smoke-test.mjs`) against the Firebase emulators — roles, 401/403, pricing, stock
  transaction, ownership checks, status workflow, dealer approval & wholesale MOQ, restock on cancel,
  service desk, analytics — all passing.
- `mobile`: `tsc` clean, full Metro/Hermes Android bundle builds, `expo-doctor` 20/20.
- `admin`: `tsc` clean, production build succeeds (built in Docker — see note below).

> Note for this Windows machine: Smart App Control blocks unsigned native Node binaries (Vite's
> rolldown, Tailwind oxide). The admin panel builds fine on Vercel/Linux and in Docker:
> `docker run --rm -v "%cd%/admin:/src:ro" -w /work node:24-alpine sh -c "cp -r /src/. . && rm -rf node_modules && npm ci && npm run build"`

See **[SETUP.md](SETUP.md)** for the step-by-step account setup, local run, deploy and demo-recording guide.
