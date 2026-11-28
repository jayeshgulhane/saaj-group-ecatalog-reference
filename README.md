# SAAJ Group Digital E-Catalogue

A local React + TypeScript digital flipbook that displays the supplied SAAJ Group PDF as-is. The PDF pages are rendered from the original document; the brochure artwork, text, layout, and page order are not recreated or redesigned.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
1. Extract the ZIP.
2. Open the extracted `SAAJ-GROUP-ECATALOGUE` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed by Vite (normally http://localhost:5173).

## Replace the brochure later
Replace `public/catalogue.pdf` with your new PDF and keep the exact same filename. Refresh the browser. The application reads the PDF page count automatically.

For a different filename or hosted PDF URL, change the argument in `src/App.tsx`:
`usePdf("/catalogue.pdf")`

## Features
- Original PDF pages displayed without redesign
- Page-turn flipbook interaction
- Desktop spread / portrait single-page mode on narrow screens
- Page navigation, page jump, keyboard arrows
- Page thumbnails (loaded in batches)
- Zoom, fullscreen, PDF download
- Responsive layout
- PDF.js worker bundled by Vite

## Build
```bash
npm run build
```

The included PDF is the supplied source brochure. Keep a backup before replacing it.
