# SwiftSell Buyer Qualification Form
### Complete Deployment Guide

---

## STEP 1 — Add Your Google Script URL

Open `src/App.jsx` and find this at the top:

```js
const CONFIG = {
  GOOGLE_SCRIPT_URL: "PASTE_YOUR_APPS_SCRIPT_URL_HERE",
  WHATSAPP_NUMBER: "918668924908",
};
```

Replace `PASTE_YOUR_APPS_SCRIPT_URL_HERE` with your Apps Script Web App URL.
(Get this from Google Apps Script → Deploy → Web App URL)

---

## STEP 2 — Deploy to Vercel (3 ways)

### Way A — Drag & Drop (Easiest, no coding)
1. Go to https://vercel.com → Sign up free with Google
2. Click "Add New Project"
3. Choose "Upload" or drag this entire folder
4. Vercel auto-detects Vite + React → click Deploy
5. Done. You get a URL like: https://swiftsell-form.vercel.app

### Way B — GitHub (Recommended for updates)
1. Create free account at github.com
2. Create new repository → upload all these files
3. Go to vercel.com → "Import Git Repository"
4. Select your repo → Deploy
5. Every time you update files on GitHub → Vercel auto-redeploys

### Way C — Vercel CLI (For developers)
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## STEP 3 — Custom Domain (Optional)

If you want qualify.swiftsellrealestate.com:
1. Vercel Dashboard → Your Project → Settings → Domains
2. Add: qualify.swiftsellrealestate.com
3. Vercel shows you DNS records to add
4. Add those in your domain registrar (GoDaddy / Namecheap etc)
5. Done in ~10 mins

---

## STEP 4 — Google Apps Script Setup

1. Go to sheets.google.com → create new sheet
2. Name it: SwiftSell Buyer Leads
3. Extensions → Apps Script → paste the script from README_SCRIPT.gs
4. Deploy → New Deployment → Web App → Execute as Me → Anyone
5. Copy the URL → paste in CONFIG above

---

## Files in this project

```
swiftsell-form/
├── index.html          ← Entry point
├── vite.config.js      ← Build config
├── package.json        ← Dependencies
├── public/
│   └── favicon.svg     ← Browser tab icon
└── src/
    ├── main.jsx        ← React entry
    └── App.jsx         ← YOUR FORM (edit this)
```

---

## Local Testing (Optional)

```bash
npm install
npm run dev
```
Opens at http://localhost:5173
