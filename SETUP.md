# Setup, deploy & demo guide

Secrets never go into git. Every app has an `.env.example`; copy it and fill in values locally.
`.env`, `.env.local`, service-account JSON and `google-services.json` are git-ignored.

---

## 1. Firebase (Spark / free plan)
1. https://console.firebase.google.com → **Add project** (e.g. `aquanova-app`). Analytics optional.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** → production mode → region `asia-south1` (Mumbai).
4. **Firestore → Rules** → paste the contents of `firestore.rules` → **Publish**.
5. **Project settings → Service accounts → Generate new private key** → save the JSON
   **outside the repo** (e.g. `C:\Users\ADMIN\secrets\aquanova-sa.json`). This is the backend's key.
6. **Project settings → General → Your apps → Web app (`</>`)** → register "admin" → copy the config
   values into `admin/.env.local` (`VITE_FIREBASE_*`) and `mobile/.env` (`EXPO_PUBLIC_FIREBASE_*`).
7. Same page → **Add app → Android** → package name `com.aquanova.app` → download
   `google-services.json` → put it at `mobile/google-services.json` (needed for FCM push).
8. FCM: **Project settings → Cloud Messaging** → make sure *Firebase Cloud Messaging API (V1)* is enabled.

## 2. Cloudinary (product images)
1. https://cloudinary.com sign up (free). Dashboard shows **Cloud name, API key, API secret**.
2. **Settings → Upload → Upload presets → Add** → Signing mode **Unsigned**, folder `aquanova/products`
   → note the preset name → `admin/.env.local`: `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`.

## 3. Hugging Face (AI product photos, free)
1. https://huggingface.co → Settings → **Access Tokens** → New token (type *Read* + "Make calls to Inference Providers").
2. `scripts/.env` (copy from `scripts/.env.example`): `HF_TOKEN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
3. Generate 60 images and upload them:
   ```powershell
   node scripts/generate-product-images.mjs
   node scripts/generate-catalog.mjs
   ```
   Check a few in `scripts/.generated-images/`; regenerate a bad one with `node scripts/generate-product-images.mjs WP003`.
   Then re-seed from the admin panel (**Products → Seed catalog → overwrite**).

## 4. Razorpay (test mode, no KYC)
https://dashboard.razorpay.com → switch to **Test Mode** → Account & Settings → **API Keys → Generate Test Key**
→ `RAZORPAY_KEY_ID` (`rzp_test_…`) + `RAZORPAY_KEY_SECRET` into `backend/.env`.
Test payment: UPI `success@razorpay`, or card `4111 1111 1111 1111`, any future expiry, any CVV, OTP as shown.

## 5. EmailJS + TextBee (optional, 3 marks)
- **EmailJS**: add an e-mail service (Gmail) + a template using `{{to_email}}`, `{{to_name}}`, `{{subject}}`,
  `{{message}}` (set the template's *To Email* to `{{to_email}}`). Account → **Security → allow API for
  non-browser applications** and copy the Private Key. Fill `EMAILJS_*`.
- **TextBee**: install the TextBee app on a spare Android phone, register the device on textbee.dev,
  copy **API key** and **device ID** → `TEXTBEE_*`.
Both are skipped automatically if not configured — orders still work.

## 6. Run locally
**Backend (IntelliJ):** open the `backend` folder as a Maven project (JDK 21). Copy `backend/.env.example`
→ `backend/.env`, set `FIREBASE_PROJECT_ID`, `FIREBASE_CREDENTIALS_PATH`, `ADMIN_EMAILS=<your admin e-mail>`
and Razorpay keys. Run `AquaNovaApplication`. Check http://localhost:8080/api/public/health.
(If port 8080 is busy, add `PORT=8081` to `.env`.)

**Admin:** `admin/.env.local` from the example, `VITE_API_URL=http://localhost:8080`. Locally it must run
in Docker on this PC (Smart App Control), or just deploy to Vercel (step 7).

**First admin login:** create the admin account once in Firebase Console → Authentication → **Add user**
(the e-mail listed in `ADMIN_EMAILS`), then sign in on the admin panel. The backend promotes it to ADMIN.
Click **Seed 60-product catalog** on the dashboard.

**Mobile:**
```powershell
cd mobile
copy .env.example .env    # fill Firebase web config; EXPO_PUBLIC_API_URL=http://10.0.2.2:8080 for the emulator
```

## 7. Deploy
**Backend → Render (free):** push the repo to GitHub → render.com → New → **Blueprint** → choose the repo
(`render.yaml`). Fill env vars; for `FIREBASE_CREDENTIALS_BASE64` run:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\Users\ADMIN\secrets\aquanova-sa.json")) | Set-Clipboard
```
Free instances sleep after 15 min idle — open `/api/public/health` a minute before recording.

**Admin → Vercel:** vercel.com → Add New Project → import repo → **Root Directory `admin`** (Vite preset)
→ add all `VITE_*` env vars with `VITE_API_URL=https://<render-app>.onrender.com` → Deploy.

**Mobile → set** `EXPO_PUBLIC_API_URL=https://<render-app>.onrender.com` in `mobile/.env`.

## 8. Android emulator + app build (no USB needed)
1. Install **Android Studio** → Device Manager → create a **Pixel 8, API 35 (Google Play image)** emulator → start it.
2. Build the development APK in the cloud (avoids local Gradle/Smart App Control problems):
   ```powershell
   cd mobile
   npx eas-cli@latest login
   npx eas-cli@latest build --profile development --platform android
   ```
   Drag the downloaded `.apk` onto the emulator, then run `npx expo start --dev-client` and press `a`.
   (Alternative with a full local SDK: `npx expo run:android`.)
3. For the submission APK: `npx eas-cli@latest build --profile preview --platform android`.

## 9. Screen recording script (assignment requirement)
Arrange three windows: emulator (app) · admin panel (Orders page) · Firebase Console (Firestore → `orders`).
1. App: log in as customer → add a purifier → checkout → **Razorpay test payment** → success screen.
2. Admin panel: the order **appears instantly** with a toast/sound — open it, show items & address.
3. Firestore: open the new `orders/{id}` document (status, items, payment).
4. Admin: **Mark Confirmed → Packed → Shipped** → phone gets a **push notification**, order timeline updates live.
5. Dealer: apply from app → approve in admin **Dealers** → log in via **Dealer** tab → wholesale prices + MOQ → bulk order.
6. Service: book installation in app → admin **Service Desk** assigns technician → push on phone.

## 10. Automated API check
```powershell
npx firebase-tools emulators:start --only auth,firestore --project demo-aquanova
# new terminal, in backend/ :
$env:PORT=8090; $env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8085"; $env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; $env:FIREBASE_PROJECT_ID="demo-aquanova"; $env:ADMIN_EMAILS="admin@aquanova.test"; .\mvnw spring-boot:run
# new terminal, repo root:
node scripts/smoke-test.mjs
```
