# LankaStack website

Static company website: home, services, our software, company, contact and privacy pages, plus two browser demos.

- `build.mjs` holds all page text, contact details and social links. Edit it, then run `node build.mjs`.
- `styles.css` and `app.js` are edited directly.
- `care-demo/` is a copy of `dist/` from the care-demo repository.
- `shop-demo/` is the shop prototype. Personalise it with `shop-demo/index.html#t=bakery&n=Shop Name` (`bakery`, `salon` or `clothing`).

Preview: `python3 -m http.server 8791`, then open http://localhost:8791.

Publish the folder to Cloudflare Pages, leaving out Git files, `build.mjs` and this README.
