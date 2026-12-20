# Sakura Desk — My Study Studio 🌸💜

An **offline-first, 100% on-iPad** independent study companion PWA tailored for Hong Kong local primary school learners (**British English UI & advanced English**, **Traditional Chinese 繁體中文** for Chinese with **普教中 Putonghua dictation**, **Maths** with 橫式/直式/答句 conventions, and the 50/50 split **小學人文** & **小學科學**).

**Privacy & Zero Cloud Database:** All study data, mistakes, scanned textbook pages, Knowledge Vault cards, and books are stored strictly locally inside the iPad using **IndexedDB** (with Persistent Storage requested and 1-tap JSON backup to iPad Files / iCloud Drive). No cloud database or always-on Mac is required.

---

## First-Time Setup on iPad
1. Open the deployed Sakura Desk link in **Safari** on the iPad.
2. Tap **Share → Add to Home Screen → Add**.
3. Open **Sakura Desk** from the Home Screen, tap **Parent Hub**, and complete the **First-Time Parent Setup** to enter your child's name and create your private Parent PIN (saved strictly on the iPad).

---

## Deploy Free via GitHub Pages

1. Push this repository to the `main` branch on GitHub.
2. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source**, and choose **GitHub Actions**.
3. Wait ~1 minute for `.github/workflows/deploy-pages.yml` to finish. Your permanent HTTPS link will be:
   `https://<your-username>.github.io/<repo-name>/`

*(Only the empty app code lives on GitHub Pages—none of your family's study records, names, PINs, or photos ever leave the iPad.)*

---

## Local Preview

```bash
npm install
npm run build
npx serve out -p 3000
```

## Optional: Live Gemini Vision Textbook OCR (No Server Needed)
- Open **Parent Hub → Settings** on the iPad and paste your optional **Gemini API Key**.
- The key stays strictly inside the iPad's local IndexedDB. When online, scanning a textbook page sends the image directly to Gemini Vision and extracts editable HK curriculum Knowledge Cards. When offline (or without a key), it uses the built-in HK Curriculum Demo Extractor.
