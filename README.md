# LankaStack website

Static company website in English, Sinhala (`si/`) and Tamil (`ta/`), with working browser demos.

- `text.mjs` holds all page text, one block per language.
- `build.mjs` holds contact details, social links and page layout. `street.mjs` draws the home page shops.
- After editing any of these, run `node build.mjs`. It rewrites the HTML pages.
- `styles.css` and `app.js` are edited directly.

## Demos

- `systems-demo/`: automated systems for a restaurant, grocery, pharmacy, communication and hardware shop. Open `systems-demo/index.html#t=pharmacy&l=ta`. Items and prices are in `data.mjs`, the rules in `core.mjs`. Everything runs in the browser and no messages are sent.
- `shop-demo/`: shop website prototype. Personalise it with `shop-demo/index.html#t=bakery&n=Shop Name&l=si` (`bakery`, `salon` or `clothing`).
- `care-demo/`: a copy of `dist/` from the care-demo repository, in English.

Test the shop rules: `node --test tests/`

Preview: `python3 -m http.server 8791`, then open http://localhost:8791.

Publish the folder to Cloudflare Pages, leaving out Git files, `tests/`, `text.mjs`, `build.mjs`, `street.mjs` and this README. Keep the `.mjs` files inside `systems-demo/`.
