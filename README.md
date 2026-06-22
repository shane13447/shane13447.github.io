# shane13447.github.io

Personal portfolio site for Shane Doherty — software engineer, Belfast.

Live at **https://shane13447.github.io**

## Stack

Plain HTML + CSS + a small vanilla-JS file. No build step, no dependencies, no framework.

- `index.html` — the single page
- `styles.css` — all styling (dark / technical theme)
- `main.js` — scroll-reveal, scroll-progress bar, active-section nav (all gated behind `prefers-reduced-motion`)
- `favicon.svg`, `404.html`

## Local preview

Just open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Pushed to `main`; served by GitHub Pages from the repository root.
