# Onboarding-444

Simple new-hire onboarding site: fill **Form I-9** and **WH-151PS** PDFs in the browser, then download both filled PDFs.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000 (Next.js may pick another port if 3000 is busy).

Use **Ctrl+Shift+R** for a hard refresh after pulling changes.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server (webpack mode) |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run smoke` | Quick sanity check |

## Flow

1. **Step 1** — Scroll through all 4 pages of Form I-9 and fill fields
2. **Step 2** — Fill WH-151PS
3. **Step 3** — Submit and download both PDFs

No fields are required to click **Next**. Fill only what you need.

Each form also has its own **Download filled …** button.

**Hard reset — clear all drafts** clears saved browser data and reloads blank forms.

## Stack

- Next.js (App Router)
- react-acroform + pdfjs-dist (in-browser PDF viewer)
- pdf-lib (write field values into downloaded PDFs)

## PDF templates

- `public/documents/i-9.pdf`
- `public/documents/wh-151ps-2024.pdf`

## Important

This app stores draft data in the browser (`localStorage`) only. Do not use for real SSNs or sensitive HR data in production without proper security, encryption, authentication, and legal review.
