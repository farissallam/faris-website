# Faris Sallam: landing page

Static, bilingual (English / Arabic RTL) landing page built on the Nagham design system.

## Files

- `index.html`: page content (English text is the default)
- `styles.css`: Nagham tokens and layout
- `script.js`: Arabic translations, language toggle, WhatsApp links, case-study filters, lead form
- `assets/`: compressed hero character and About photo

## Run locally

```bash
python -m http.server 5173
```

Then open http://localhost:5173. Add `?lang=ar` to open in Arabic.

## Lead form

The form posts to Web3Forms, which emails each submission to
`faressallam1000@gmail.com`. The access key (`WEB3FORMS_KEY` in `script.js`)
is public by design: it can only send to that address. If sending ever
fails, the form offers a one-tap WhatsApp message with the same details.

## Editing

- WhatsApp number and Web3Forms key: top of `script.js`.
- Arabic text: the `AR` object in `script.js`, keyed by each element's `data-i18n`.
- Hosting: any static host (Vercel, Netlify, GitHub Pages, cPanel). No build step.
