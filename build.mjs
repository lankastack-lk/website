// Generates the static pages. Run: node build.mjs
import { writeFileSync } from 'node:fs';
const site = {
  url: 'https://lankastack.pages.dev', email: 'kivorun.technologies@gmail.com', whatsapp: '',
  github: 'https://github.com/kivorun-technologies',
  linkedin: 'https://www.linkedin.com/company/kivorun-technologies/',
  instagram: 'https://www.instagram.com/kivorun.technologies/',
};
const nav = [['services.html', 'Services'], ['work.html', 'Our software'], ['about.html', 'Company']];
const socials = [['LinkedIn', site.linkedin], ['Instagram', site.instagram], ['GitHub', site.github]]
  .map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('');
const wa = site.whatsapp ? `<a href="https://wa.me/${site.whatsapp}">WhatsApp</a>` : '';
const pages = [];
function page(file, title, description, main, { cta = true, index = true } = {}) {
  const path = file === 'index.html' ? '/' : '/' + file;
  if (index) pages.push(path);
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'LankaStack', url: site.url + '/', email: site.email, logo: site.url + '/assets/logo.png', sameAs: [site.linkedin, site.instagram, site.github] };
  writeFileSync(new URL(file, import.meta.url), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${index ? '' : '<base href="/"><meta name="robots" content="noindex">'}
<title>${title}</title><meta name="description" content="${description}"><meta name="theme-color" content="#1B3FD6">
${index ? `<link rel="canonical" href="${site.url}${path}"><meta property="og:url" content="${site.url}${path}">` : ''}<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:image" content="${site.url}/assets/social-cover.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/mark.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gemunu+Libre:wght@500;700;800&family=Noto+Sans+Sinhala:wght@400;600;700&display=swap"><link rel="stylesheet" href="styles.css">
<script type="application/ld+json">${JSON.stringify(org)}</script><script src="app.js" defer></script></head>
<body><a class="skip" href="${index ? '' : '404.html'}#main">Skip to content</a>
<header><div class="wrap bar"><a class="logo" href="index.html"><img src="assets/mark.svg" width="38" height="38" alt="">LankaStack</a>
<button class="menu" aria-controls="nav" aria-expanded="false">Menu</button>
<nav id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn sun" href="contact.html"${file === 'contact.html' ? ' aria-current="page"' : ''}>Start a project</a></nav></div></header>
<main id="main">${main}</main>
${cta ? `<section class="cta"><div class="wrap"><h2>Tell us what slows your work down.</h2><div><p>A few sentences are enough. We reply with questions, then a written scope and price.</p><a class="btn ink" href="contact.html">Start a project</a></div></div></section>` : ''}
<footer><div class="wrap foot"><div><a class="logo" href="index.html"><img src="assets/mark.svg" width="38" height="38" alt="">LankaStack</a><p>Software company<br>Kandana, Sri Lanka</p></div>
<div><h2>Explore</h2>${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="privacy.html">Website privacy</a></div>
<div><h2>Contact</h2><a href="mailto:${site.email}">${site.email}</a>${wa}${socials}</div></div>
<div class="wrap small">© 2026 LankaStack</div></footer></body></html>
`);
}
const shot = (src, alt, eager) => `<figure class="window"><img src="assets/${src}.webp" width="2160" height="1350" alt="${alt}"${eager ? '' : ' loading="lazy"'}></figure>`;
const retailAlt = 'LankaStack Retail dashboard showing daily revenue, sales, stock alerts and a seven-day chart, with example data';
const careAlt = 'LankaStack Care board showing repair jobs moving from intake to pickup, with example data';

page('index.html', 'LankaStack | Software company in Sri Lanka', 'LankaStack designs and builds business software, websites and online ordering for companies in Sri Lanka.', `
<section class="hero"><div class="wrap"><div class="hero-text"><h1>Software shaped around how you work.</h1>
<div><p>LankaStack designs and builds business systems, websites and online ordering for companies in Sri Lanka.</p>
<p class="actions"><a class="btn sun" href="contact.html">Start a project</a><a class="btn line" href="work.html">See our software</a></p></div></div>
${shot('retail', retailAlt, true)}</div></section>
<section class="wrap"><h2>What we build</h2><dl class="rows">
<div><dt>Business systems</dt><dd>Stock, sales, invoices, bookings, job tracking and reports in one place, with access for the people who need it.</dd></div>
<div><dt>Websites and online ordering</dt><dd>Fast sites made for phones first. Orders and bookings can reach you as one clear WhatsApp message.</dd></div>
<div><dt>Improvements to existing software</dt><dd>Fixes, new features and reports for PHP, Laravel, CodeIgniter and Joomla systems you already depend on.</dd></div>
<div><dt>Sinhala, Tamil and Singlish features</dt><dd>Search, forms and text tools that accept the way your customers really type.</dd></div></dl>
<p class="after"><a href="services.html">Services in detail</a></p></section>
<section class="tint"><div class="wrap"><h2>Software you can look at today</h2><p class="lead">We built these to show how we work. They run on example data, and yours would be shaped around your own process.</p>
<div class="pair"><article>${shot('retail-sale', 'LankaStack Retail checkout with a product list and cart, with example data')}<h3>LankaStack Retail</h3><p>Sell, print an invoice and watch stock update itself.</p><a href="work.html#retail">About Retail</a></article>
<article>${shot('care', careAlt)}<h3>LankaStack Care</h3><p>Follow every repair from drop-off to pickup, with a page the customer can check.</p><a href="care-demo/index.html">Try Care in your browser</a></article></div></div></section>
<section class="blue" id="try-shop"><div class="wrap split"><div><h2>Type a shop name. See its website.</h2><p class="lead">A quick prototype with example items and prices. Add something to the cart to see the order the shop would receive.</p>
<form id="try"><label for="shop">Shop name</label><input id="shop" maxlength="40" autocomplete="off" placeholder="Your Bakery">
<fieldset><legend>What it sells</legend><label><input type="radio" name="t" value="bakery" checked><span>Food</span></label><label><input type="radio" name="t" value="salon"><span>Appointments</span></label><label><input type="radio" name="t" value="clothing"><span>Clothes</span></label></fieldset>
<a class="btn sun" id="open" href="shop-demo/index.html#t=bakery">Open it full screen</a></form></div>
<div class="phone"><iframe id="frame" src="shop-demo/index.html#t=bakery" title="Live prototype of a shop website"></iframe></div></div></section>
<section class="wrap"><h2>How a project runs</h2><ol class="steps">
<li><h3>Understand</h3><p>We look at how the work happens now and where time or money is lost.</p></li>
<li><h3>Prototype</h3><p>You try the main screens early, before the full build starts.</p></li>
<li><h3>Agree</h3><p>Scope, price and dates go in writing. Work starts after you approve them.</p></li>
<li><h3>Build and hand over</h3><p>We test the agreed work, put it live and show your team how to use it.</p></li></ol></section>`);

const service = (id, h, p, list, link) => `<article id="${id}"><h2>${h}</h2><div><p class="lead">${p}</p><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul><a href="contact.html?service=${id}">${link}</a></div></article>`;
page('services.html', 'Services | LankaStack', 'Business systems, websites, online ordering, software improvements and language features from LankaStack.', `
<section class="intro"><div class="wrap"><h1>Services</h1><p class="lead">Build something new, or make the software you already have do its job properly.</p></div></section>
<section class="wrap services">
${service('systems', 'Business systems', 'Replace the notebooks and spreadsheets that people keep having to check twice.', ['Stock, sales and invoices', 'Bookings and appointments', 'Repair and job tracking', 'Customer records', 'Dashboards, reports and CSV or Excel exports'], 'Discuss a business system')}
${service('websites', 'Websites and online ordering', 'A clear site customers can use on a phone, and a simple way for them to order or book.', ['Company and shop websites', 'Product and service pages', 'Orders and bookings sent to WhatsApp', 'Hosting and domain setup'], 'Discuss a website')}
${service('improve', 'Improvements to existing software', 'You may not need a new system. Often a fix, a missing report or a faster page is enough.', ['PHP, Laravel, CodeIgniter and Joomla', 'Bug fixes and broken forms', 'New features and reports', 'SQL queries, search and exports'], 'Discuss an existing system')}
${service('language', 'Sinhala, Tamil and Singlish features', 'Customers mix scripts and spellings. We build search and text tools with that in mind, and test them on examples from your own business.', ['Search that accepts Singlish spelling', 'Sorting and tagging customer messages', 'Sinhala, Tamil and English interfaces'], 'Discuss a language feature')}
</section><section class="wrap note"><p>We also help clients with the IT around their software, such as computer setup, configuration and choosing equipment. <a href="contact.html?service=it">Ask about IT help</a>.</p></section>`);

page('work.html', 'Our software | LankaStack', 'See LankaStack Retail, LankaStack Care and shop website prototypes. Demonstration software with example data.', `
<section class="intro"><div class="wrap"><h1>Our software</h1><p class="lead">These are demonstration products we designed and built ourselves. All names, sales and repairs in them are made up.</p></div></section>
<section class="wrap product" id="retail"><h2>LankaStack Retail</h2><div class="product-text"><p class="lead">Shop management for a small store: products, stock, checkout and invoices.</p><ul><li>Checkout that lowers stock as you sell</li><li>Printable invoices in LKR</li><li>Low-stock alerts and a seven-day sales view</li><li>Built with Laravel</li></ul><p><a href="contact.html?service=systems">Ask us for a walkthrough</a></p></div>${shot('retail', retailAlt, true)}</section>
<section class="tint" id="care"><div class="wrap product"><h2>LankaStack Care</h2><div class="product-text"><p class="lead">A service desk for repair shops, from drop-off to pickup.</p><ul><li>Board and list views of every job</li><li>Repair intake and technician updates</li><li>Quote approval on the customer's own page</li><li>Data stays in your browser during the demo</li></ul><p><a class="btn ink" href="care-demo/index.html">Try Care in your browser</a></p></div>${shot('care', careAlt)}</div></section>
<section class="wrap" id="shops"><h2>Shop websites with WhatsApp ordering</h2><p class="lead">Three working prototypes. The customer chooses, and the shop gets one complete message.</p>
<ul class="demos"><li><a href="shop-demo/index.html#t=bakery"><h3>Bakery</h3><p>Order items and see the total before sending.</p></a></li><li><a href="shop-demo/index.html#t=salon"><h3>Salon</h3><p>Pick a service and a time slot.</p></a></li><li><a href="shop-demo/index.html#t=clothing"><h3>Clothing</h3><p>Choose sizes, then order.</p></a></li></ul></section>`);

page('about.html', 'Company | LankaStack', 'LankaStack is a software company in Kandana, Sri Lanka, building practical software for local businesses.', `
<section class="intro"><div class="wrap"><h1>A software company from Kandana.</h1></div></section>
<section class="wrap split top"><h2>Why we started</h2><div><p class="lead">Many local businesses still run on notebooks, phone calls and long chat threads. Large software packages rarely fit them, and custom work can feel risky to buy.</p><p class="lead">So we show the software first. You try a prototype, then decide with a written scope and price in front of you.</p></div></section>
<section class="tint"><div class="wrap"><h2>What you can expect from us</h2><dl class="rows">
<div><dt>Plain answers</dt><dd>We explain the options in everyday words, including when you don't need new software.</dd></div>
<div><dt>Written agreements</dt><dd>Scope, price and dates are agreed before work begins. Changes are priced before we make them.</dd></div>
<div><dt>Honest examples</dt><dd>We are a new company. The products on this site are our own demonstrations, and we label them that way.</dd></div>
<div><dt>A proper handover</dt><dd>We test the agreed work, show your team how it runs and explain what to do if something breaks.</dd></div></dl></div></section>`);

page('contact.html', 'Start a project | LankaStack', 'Tell LankaStack about the software, website or feature you need.', `
<section class="intro"><div class="wrap"><h1>Start a project</h1><p class="lead">Describe what happens now and what you want to change.</p></div></section>
<section class="wrap split top"><div><h2>Contact us directly</h2><p class="links"><a href="mailto:${site.email}">${site.email}</a>${wa}${socials}</p></div>
<div><form id="enquiry"><label for="service">What do you need?</label><select id="service" required><option value="">Choose one</option><option value="systems">Business system</option><option value="websites">Website or online ordering</option><option value="improve">Improve existing software</option><option value="language">Sinhala, Tamil or Singlish feature</option><option value="it">IT help</option><option value="unsure">Not sure yet</option></select>
<label for="description">Your project</label><textarea id="description" rows="6" maxlength="4000" required placeholder="We write every order in a notebook and lose some of them."></textarea>
<label for="timeline">When do you need it? (optional)</label><select id="timeline"><option>Not specified</option><option>Flexible</option><option>Within a month</option><option>Within two weeks</option><option>I have a fixed date</option></select>
<label for="budget">Budget (optional)</label><input id="budget" maxlength="80">
<p class="hint">Please leave out passwords and private customer details. This form does not send anything. It writes an email for you to check and send.</p><button class="btn blue-btn">Write my email</button></form>
<section id="result" hidden aria-label="Your email"><h3>Check your email</h3><textarea id="draft" rows="10" aria-label="Email text" readonly></textarea><p class="actions"><a id="mail" class="btn blue-btn" href="mailto:${site.email}">Open email app</a><button id="copy" class="btn outline" type="button">Copy text</button></p><p id="status" role="status"></p></section>
<noscript><p>The form needs JavaScript. Please email <a href="mailto:${site.email}">${site.email}</a>.</p></noscript></div></section>`, { cta: false });

page('privacy.html', 'Website privacy | LankaStack', 'How the LankaStack website handles information.', `
<section class="intro"><div class="wrap"><h1>Website privacy</h1></div></section><section class="wrap prose">
<h2>Browsing</h2><p>This website has no advertising trackers, analytics or newsletter sign-up. It is hosted on Cloudflare Pages and loads its fonts from Google Fonts. Both providers may process ordinary connection information, such as your IP address, to deliver the site.</p>
<h2>The project form</h2><p>The form writes an email in your browser. It does not send your information to us or save it. Nothing leaves your device until you send the email yourself.</p>
<h2>Demonstrations</h2><p>The Care demo saves its example jobs in your own browser. You can clear them with the reset button in the demo. Please don't enter real customer details.</p>
<h2>Email</h2><p>Emails you send reach the LankaStack business Gmail inbox. The email providers involved process those messages.</p>
<h2>Questions</h2><p>Write to <a href="mailto:${site.email}">${site.email}</a>.</p></section>`, { cta: false });

page('404.html', 'Page not found | LankaStack', 'This page does not exist.', `<section class="intro tall"><div class="wrap"><h1>This page doesn't exist.</h1><p class="lead">The link may be old. <a href="index.html">Go to the home page</a> or <a href="contact.html">contact us</a>.</p></div></section>`, { cta: false, index: false });

writeFileSync(new URL('sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${site.url}${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(new URL('robots.txt', import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
