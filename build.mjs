// Generates the static pages in English, Sinhala and Tamil. Run: node build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { en, si, ta } from './text.mjs';
import { keys, shopfront } from './street.mjs';
import { trades } from './systems-demo/data.mjs';
const site = {
  url: 'https://lankastack.pages.dev', email: 'kivorun.technologies@gmail.com', whatsapp: '',
  github: 'https://github.com/lankastack-lk',
  linkedin: 'https://www.linkedin.com/company/kivorun-technologies/',
  instagram: 'https://www.instagram.com/kivorun.technologies/',
};
const langs = [['en', 'English', en, ''], ['si', 'සිංහල', si, 'si/'], ['ta', 'தமிழ்', ta, 'ta/']];
const fonts = 'https://fonts.googleapis.com/css2?family=Gemunu+Libre:wght@500;700;800&family=Noto+Sans+Sinhala:wght@400;600;700';
const socials = [['LinkedIn', site.linkedin], ['Instagram', site.instagram], ['GitHub', site.github]]
  .map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('');
const wa = site.whatsapp ? `<a href="https://wa.me/${site.whatsapp}">WhatsApp</a>` : '';
const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
const org = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'LankaStack', url: site.url + '/', email: site.email, logo: site.url + '/assets/logo.png', sameAs: [site.linkedin, site.instagram, site.github] });
const address = (dir, file) => `${site.url}/${dir}${file === 'index.html' ? '' : file}`;
const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const rows = items => `<dl class="rows">${items.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const urls = [];
const colours = { restaurant: '#B3261E', grocery: '#1E6B34', pharmacy: '#006B70', communication: '#8A1C74', hardware: '#A34700' };

for (const [lang, , t, dir] of langs) {
  if (dir) mkdirSync(new URL(dir, import.meta.url), { recursive: true });
  const up = dir ? '../' : '', nav = [['services.html', t.nav[0]], ['work.html', t.nav[1]], ['about.html', t.nav[2]]];
  const shot = (src, alt, eager) => `<figure class="window"><img src="${up}assets/${src}.webp" width="2160" height="1350" alt="${alt}"${eager ? '' : ' loading="lazy"'}></figure>`;
  const demo = type => `${up}shop-demo/index.html#t=${type}${lang === 'en' ? '' : '&l=' + lang}`;
  const li = langs.findIndex(l => l[0] === lang), system = key => `${up}systems-demo/index.html#t=${key}${lang === 'en' ? '' : '&l=' + lang}`;
  const care = `${up}care-demo/index.html`;
  const intro = (h1, text = '') => `<section class="intro"><div class="wrap"><h1>${h1}</h1>${text && `<p class="lead">${text}</p>`}</div></section>`;

  function page(file, p, main, { cta = true, missing = false } = {}) {
    if (!missing) urls.push(address(dir, file));
    const logo = `<a class="logo" href="index.html"><img src="${up}assets/mark.svg" width="38" height="38" alt="">LankaStack</a>`;
    const alternates = missing ? '' : `<link rel="canonical" href="${address(dir, file)}"><meta property="og:url" content="${address(dir, file)}">${langs.map(([l, , , d]) => `<link rel="alternate" hreflang="${l}" href="${address(d, file)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${address('', file)}">`;
    writeFileSync(new URL(dir + file, import.meta.url), `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${missing ? '<base href="/"><meta name="robots" content="noindex">' : ''}
<title>${p.title}</title><meta name="description" content="${p.desc}"><meta name="theme-color" content="#1B3FD6">
${alternates}<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:type" content="website"><meta property="og:image" content="${site.url}/assets/social-cover.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}assets/mark.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}&family=Catamaran:wght@700;800&family=Noto+Sans+Tamil:wght@400;600;700&display=swap"><link rel="stylesheet" href="${up}styles.css">
<script type="application/ld+json">${org}</script><script src="${up}app.js" defer></script></head>
<body><a class="skip" href="${missing ? '404.html' : ''}#main">${t.skip}</a>
<header><nav class="langs wrap" aria-label="${t.language}">${langs.map(([l, n, , d]) => `<a lang="${l}" hreflang="${l}" href="${up}${d}${missing ? 'index.html' : file}"${l === lang && !missing ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</nav>
<div class="wrap bar">${logo}<button class="menu" aria-controls="nav" aria-expanded="false">${t.menu}</button>
<nav id="nav" aria-label="LankaStack">${nav.map(([h, n]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a class="btn sun" href="contact.html"${file === 'contact.html' ? ' aria-current="page"' : ''}>${t.start}</a></nav></div></header>
<main id="main">${main}</main>
${cta ? `<section class="cta"><div class="wrap"><h2>${t.ctaTitle}</h2><div><p>${t.ctaText}</p><a class="btn ink" href="contact.html">${t.start}</a></div></div></section>` : ''}
<footer><div class="wrap foot"><div>${logo}<p>${t.company}<br>${t.place}</p></div>
<div><h2>${t.explore}</h2>${nav.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="privacy.html">${t.privacy}</a></div>
<div><h2>${t.contact}</h2>${mail}${wa}${socials}</div></div>
<div class="wrap small">© 2026 LankaStack</div></footer></body></html>
`);
  }

  const h = t.home;
  page('index.html', h, `
<section class="hero"><div class="wrap hero-text"><h1>${h.h1}</h1><div><p>${h.intro}</p>
<p class="actions"><a class="btn sun" href="contact.html">${t.start}</a><a class="btn line" href="work.html">${h.see}</a></p></div></div>
<div class="street" role="group" aria-label="${h.street}">${keys.map((k, i) => shopfront(k, i, li)).join('')}</div></section>
<section class="inside"><div class="wrap"><iframe id="system" src="${system('restaurant')}" title="${h.inside}" data-demo="${up}systems-demo/index.html" data-lang="${lang}"></iframe>
<p class="plan">${h.plan} <a href="contact.html?service=systems">${h.ask}</a></p></div></section>
<section class="wrap"><h2>${h.build}</h2>${rows(h.rows)}<p class="after"><a href="services.html">${h.more}</a></p></section>
<section class="tint"><div class="wrap"><h2>${h.look}</h2><p class="lead">${h.lookText}</p>
<div class="pair"><article>${shot('retail-sale', t.saleAlt)}<h3>LankaStack Retail</h3><p>${h.retail}</p><a href="work.html#retail">${h.aboutRetail}</a></article>
<article>${shot('care', t.careAlt)}<h3>LankaStack Care</h3><p>${h.care}</p><a href="${care}">${t.tryCare}</a></article></div></div></section>
<section class="blue" id="try-shop"><div class="wrap split"><div><h2>${h.tool}</h2><p class="lead">${h.toolText}</p>
<form id="try" data-demo="${up}shop-demo/index.html" data-lang="${lang}"><label for="shop">${h.shop}</label><input id="shop" maxlength="40" autocomplete="off" placeholder="${h.shop}">
<fieldset><legend>${h.sells}</legend>${['bakery', 'salon', 'clothing'].map((v, i) => `<label><input type="radio" name="t" value="${v}"${i ? '' : ' checked'}><span>${h.kinds[i]}</span></label>`).join('')}</fieldset>
<a class="btn sun" id="open" href="${demo('bakery')}">${h.full}</a></form></div>
<div class="phone"><iframe id="frame" src="${demo('bakery')}" title="${h.frame}"></iframe></div></div></section>
<section class="wrap"><h2>${h.how}</h2><ol class="steps">${h.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>`);

  const s = t.services;
  page('services.html', s, `${intro(s.h1, s.intro)}<section class="wrap services">
${s.list.map(([id, name, text, items, link]) => `<article id="${id}"><h2>${name}</h2><div><p class="lead">${text}</p>${list(items)}<a href="contact.html?service=${id}">${link}</a></div></article>`).join('\n')}
</section><section class="wrap note"><p>${s.it} <a href="contact.html?service=it">${s.askIt}</a></p></section>`);

  const w = t.work;
  page('work.html', w, `${intro(w.h1, w.intro)}
<section class="wrap" id="systems"><h2>${w.systems}</h2><p class="lead">${w.systemsText}</p><ul class="trades">${keys.map(k => `<li style="--s:${colours[k]}"><a href="${system(k)}"><h3>${trades[k].name[li]}</h3><p>${trades[k].line[li]}</p><span>${w.open}</span></a></li>`).join('')}</ul></section>
<section class="tint" id="retail"><div class="wrap product"><h2>LankaStack Retail</h2><div><p class="lead">${w.retail}</p>${list(w.retailList)}<p><a href="contact.html?service=systems">${w.walk}</a></p></div>${shot('retail', t.retailAlt)}</div></section>
<section class="wrap product" id="care"><h2>LankaStack Care</h2><div><p class="lead">${w.care}</p>${list(w.careList)}<p><a class="btn ink" href="${care}">${t.tryCare}</a></p></div>${shot('care', t.careAlt)}</section>
<section class="tint" id="shops"><div class="wrap"><h2>${w.shops}</h2><p class="lead">${w.shopsText}</p>
<ul class="demos">${['bakery', 'salon', 'clothing'].map((v, i) => `<li><a href="${demo(v)}"><h3>${w.demos[i][0]}</h3><p>${w.demos[i][1]}</p></a></li>`).join('')}</ul></div></section>`);

  const a = t.about;
  page('about.html', a, `${intro(a.h1)}<section class="wrap split top"><h2>${a.why}</h2><div>${a.text.map(x => `<p class="lead">${x}</p>`).join('')}</div></section>
<section class="tint"><div class="wrap"><h2>${a.expect}</h2>${rows(a.rows)}</div></section>`);

  const f = t.form, values = ['systems', 'websites', 'improve', 'language', 'it', 'unsure'];
  page('contact.html', f, `${intro(t.start, f.intro)}<section class="wrap split top"><div><h2>${f.direct}</h2><p class="links">${mail}${wa}${socials}</p></div>
<div><form id="enquiry"><label for="service">${f.need}</label><select id="service" required><option value="">${f.choose}</option>${values.map((v, i) => `<option value="${v}">${f.options[i]}</option>`).join('')}</select>
<label for="description">${f.project}</label><textarea id="description" rows="6" maxlength="4000" required placeholder="${f.example}"></textarea>
<label for="timeline">${f.when}</label><select id="timeline">${f.times.map(x => `<option>${x}</option>`).join('')}</select>
<label for="budget">${f.budget}</label><input id="budget" maxlength="80">
<p class="hint">${f.hint}</p><button class="btn blue-btn">${f.write}</button></form>
<section id="result" hidden aria-label="${f.check}"><h3>${f.check}</h3><textarea id="draft" rows="10" aria-label="${f.textLabel}" readonly></textarea><p class="actions"><a id="mail" class="btn blue-btn" href="mailto:${site.email}">${f.open}</a><button id="copy" class="btn outline" type="button">${f.copy}</button></p><p id="status" role="status"></p></section>
<script type="application/json" id="words">${JSON.stringify(f.js)}</script><noscript><p>${f.nojs} ${mail}</p></noscript></div></section>`, { cta: false });

  const p = t.privacyPage;
  page('privacy.html', p, `${intro(t.privacy)}<section class="wrap prose">${p.parts.map(([x, y], i) => `<h2>${x}</h2><p>${y}${i === p.parts.length - 1 ? ' ' + mail : ''}</p>`).join('')}</section>`, { cta: false });

  if (lang === 'en') page('404.html', { title: 'Page not found | LankaStack', desc: 'This page does not exist.' }, `<section class="intro tall"><div class="wrap"><h1>This page doesn't exist.</h1><p class="lead">The link may be old. <a href="index.html">Go to the home page</a> or <a href="contact.html">contact us</a>.</p></div></section>`, { cta: false, missing: true });
}

writeFileSync(new URL('sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${u}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(new URL('robots.txt', import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
