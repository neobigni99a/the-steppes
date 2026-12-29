# THE STEPPES

An immersive, responsive historical experience exploring the Mongol Empire through five interactive chapters.

## Experience

- Procedural 3D steppe landscape rendered with Three.js / WebGL.
- Scroll-led narrative with five historical chapters.
- Interactive timeline navigation.
- Responsive desktop and mobile layouts.
- Reduced-motion support and a motion toggle.
- No build step or package installation required.

## Run locally

Because the 3D scene uses JavaScript modules, serve the folder through a local web server rather than opening `index.html` directly.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

Three.js is loaded from jsDelivr and fonts from Google Fonts, so those external services are required for the enhanced presentation. The page retains a CSS-based visual fallback if WebGL is unavailable.

## Deploy with GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the repository root to GitHub Pages when pushed to `main`.

In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions** if it is not already selected. The workflow needs the repository's Pages deployment permissions enabled.

Expected site URL:

https://neobigni99a.github.io/the-steppes/

## Historical framing

Dates and chapter summaries are intentionally concise. The Mongol Empire was politically and culturally diverse; this experience is an introductory visual narrative rather than a comprehensive academic account. The year 1368 marks the end of Yuan rule in China, not the end of every Mongol successor state.
