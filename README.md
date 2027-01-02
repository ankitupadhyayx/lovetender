# Ek Chhota Sa Safar — Him & Her

Five-page editorial romantic storytelling website built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **React Router**, **Lucide React**, **Web Audio API**, and **EmailJS** (`@emailjs/browser`).

## Personalizing Names (Single File!)

All sender and recipient names, nicknames, ticket station codes, PNR, and wax seal initials live in one file: **`src/config/names.js`**.
Currently set to **`Him`** and **`Her`** — replace those values in `src/config/names.js` anytime to customize for another person in seconds.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Five-Station Journey

1. `/` — **The Beginning**: Twilight metro platform hero, boarding pass, animated sliding metro-door transition, and smart autoplay unlock.
2. `/little-things` — **Chhoti Baatein, Gehre Ehsaas**: Momin Khan Momin's classical sher, diary intro, observations, pocket notes, and 3D flip polaroids.
3. `/kuch-alfaaz` — **Kuch Alfaaz Tumhare Naam**: Hinglish shayari cards, focus reader, bookmarks, and complete original poem (*Dil Ki Kavita*).
4. `/jo-keh-nahi-paaya` — **Jo Kabhi Keh Nahi Paaya**: Wax-sealed cotton envelope opening into the personal letter.
5. `/just-one-question` — **Final Surprise**: Mirza Ghalib's classical sher leading into the minimal YES / NO final question screen with frontend-only **EmailJS** email delivery.

---

## EmailJS Notification Setup (Frontend Only — No Backend Required)

The final question sends notifications directly to **`Hardikupadhyayooo@gmail.com`** using `@emailjs/browser`.

### 1. Create an EmailJS Account & Connect Gmail
1. Sign up at [https://www.emailjs.com/](https://www.emailjs.com/).
2. Go to **Email Services → Add New Service → Gmail**.
3. Connect **`Hardikupadhyayooo@gmail.com`** via Google OAuth (never paste your Gmail password or App Password into this codebase).
4. Copy the generated **Service ID** (`service_xxxxxxx`).

### 2. Create the Email Notification Template
1. Go to **Email Templates → Create New Template**.
2. Set **To Email** to: `Hardikupadhyayooo@gmail.com`
3. Set **Subject** to:
   ```text
   {{subject}}
   ```
   *(Sent as `"Her answered your special question ❤️"` — updates automatically from `src/config/names.js`)*
4. Set the **Email Body** to include all variables sent by `src/services/emailService.js`:
   ```text
   Source Page: {{source_page}}
   Selected Answer: {{selected_answer}} ({{answer_label}})

   Optional Personal Message:
   {{personal_message}}

   Submission Date & Time: {{submitted_at}}
   ISO Timestamp: {{submitted_at_iso}}
   Submission ID: {{submission_id}}
   ```
5. Save and copy the **Template ID** (`template_xxxxxxx`).

### 3. Get Your Public Key & Restrict Allowed Origins
1. Go to **Account → General** and copy your **Public Key** (safe for frontend use).
2. Under **Account → Security**, add your allowed origins (e.g., `https://dastaye.netlify.app` and `http://localhost:5173`) to restrict abuse from unauthorized domains.

### 4. Configure Root `.env` (Committed for Netlify Builds)
Update the root `.env` file with **only** these three public EmailJS frontend identifiers:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

> **Security Note:** Root `.env` is intentionally trackable in `.gitignore` **only** for these three public EmailJS frontend identifiers so Netlify reads them automatically during `vite build`. `.env.local`, `.env.*.local`, and all other `.env.*` files remain strictly ignored. **Never** put Gmail passwords, Google App Passwords, SMTP credentials, or EmailJS private keys in `.env`.

### 5. Testing Checklist
- **YES submission (`Haan! ❤️`)**: Select YES, submit, verify `"Your little answer has reached me. ❤️"` appears **only after** EmailJS returns HTTP 200, and check your inbox + **EmailJS Dashboard → Email History**.
- **NO submission (`Nahi... 🙈`)**: Verify respectful closing note appears and email contains `Selected Answer: NO`.
- **Empty vs. filled optional message**: Verify empty message delivers `"(Koi extra message nahi likha)"`, filled message delivers trimmed text.
- **Failure handling**: Temporarily clear `VITE_EMAILJS_SERVICE_ID` (or go offline), submit, and confirm `"Oops! Message send nahi ho paaya. Please try again."` appears **while preserving both the selected answer and typed message**.
- **Double-click & throttling**: Rapidly clicking `Send My Answer ❤️` sends only once; the submit lock and 15-second session throttle prevent duplicate sends.
- **Mobile layout**: Confirm buttons, textarea, and floating bottom-left music player fit cleanly at `390px` width.

---

## Audio Tracks (`public/audio/`)

Curated tracks served statically and processed through the real-time **Web Audio API** DSP engine (`src/audio/MusicEngine.js` — 5-band EQ, Mid/Side stereo widening, warm reverb, compressor, limiter, and 2.6s equal-power crossfades):
- `tum-ho-toh.mp3` — *Tum Ho Toh*
- `arz-kiya-hai.m4a` — *Arz Kiya Hai – Anuv Jain*
- `apna-bana-le.m4a` — *Apna Bana Le*
- `gerua.m4a` — *Gerua*
