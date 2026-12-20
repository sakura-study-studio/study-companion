# Sakura Desk — My Study Studio 🌸💜

An **offline-first, 100% on-iPad** independent study companion PWA tailored for Evelyn's Hong Kong local primary school curriculum (**British English UI & advanced English**, **Traditional Chinese 繁體中文** for Chinese with **普教中 Putonghua dictation**, **Maths** with 橫式/直式/答句 conventions, and the 50/50 split **小學人文** & **小學科學**).

**Privacy & Zero Cloud Database:** All study data, mistakes, scanned textbook pages, Knowledge Vault cards, and books are stored strictly locally inside Evelyn's iPad using **IndexedDB** (with Persistent Storage requested and 1-tap JSON backup to iPad Files / iCloud Drive). No cloud database or always-on Mac is required.

---

## Deploy Free to Evelyn's iPad via GitHub Pages (5-Minute Setup)

1. Create a new GitHub repository (e.g., `sakura-desk`).
2. Push this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial Sakura Desk offline PWA"
   git branch -M main
   git remote add origin https://github.com/<your-username>/sakura-desk.git
   git push -u origin main
   ```
3. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source**, and choose **GitHub Actions**.
4. Wait ~1 minute for the included workflow (`.github/workflows/deploy-pages.yml`) to finish. Your permanent HTTPS link will be:
   `https://<your-username>.github.io/sakura-desk/`
5. On **Evelyn's iPad**:
   - Open that link in **Safari**.
   - Tap the **Share** button → **Add to Home Screen** → **Add**.
   - Launch **Sakura Desk** from her Home Screen! It opens full-screen and works **100% offline**—even with Wi-Fi turned off.

*(Only the empty app files live on GitHub Pages—none of Evelyn's personal study records or photos ever leave her iPad.)*

---

## Local Preview on Your Computer

```bash
npm install
npm run build
npx serve out -p 3000
```
*(Or `npm run dev` during development.)*

## Optional: Live Gemini Vision Textbook OCR (No Server Needed)
- Open **Parent Hub → Settings** on Evelyn's iPad and paste your optional **Gemini API Key**.
- The key stays strictly inside her iPad's local IndexedDB. When online, scanning a textbook page sends the image directly to Gemini Vision and extracts editable HK curriculum Knowledge Cards. When offline (or without a key), it uses the built-in HK Curriculum Demo Extractor.
