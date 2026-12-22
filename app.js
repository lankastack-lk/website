const $ = id => document.getElementById(id);
const menu = document.querySelector('.menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

if ($('system')) {
  const frame = $('system'), shops = [...document.querySelectorAll('.shop')];
  const fit = () => { const d = frame.contentDocument?.body; if (d) frame.style.height = d.scrollHeight + 'px'; };
  const watch = () => { fit(); new ResizeObserver(fit).observe(frame.contentDocument.body); };
  frame.addEventListener('load', watch); if (frame.contentDocument?.readyState === 'complete') watch();
  for (const shop of shops) shop.addEventListener('click', () => {
    for (const s of shops) s.setAttribute('aria-pressed', s === shop);
    const h = new URLSearchParams({ t: shop.dataset.shop });
    if (frame.dataset.lang !== 'en') h.set('l', frame.dataset.lang);
    frame.contentWindow.location.replace(frame.dataset.demo + '#' + h);
    if (frame.getBoundingClientRect().top > innerHeight - 160) frame.scrollIntoView({ block: 'center' });
  });
}

if ($('try')) {
  const form = $('try');
  const update = () => {
    const t = form.elements.t.value, h = new URLSearchParams({ t }), n = $('shop').value.trim();
    if (form.dataset.lang !== 'en') h.set('l', form.dataset.lang);
    if (n) h.set('n', n);
    $('open').href = form.dataset.demo + '#' + h;
    $('frame').contentWindow.location.replace($('open').href);
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); location.href = $('open').href; });
}

if ($('enquiry')) {
  const w = JSON.parse($('words').textContent), service = $('service'), description = $('description'), wanted = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(o => o.value === wanted)) service.value = wanted;
  const email = $('mail').getAttribute('href').replace('mailto:', '');
  description.addEventListener('input', () => description.setCustomValidity(''));
  $('enquiry').addEventListener('submit', e => {
    e.preventDefault();
    if (!description.value.trim()) { description.setCustomValidity(w.empty); description.reportValidity(); return; }
    const label = service.selectedOptions[0].textContent;
    const body = `${w.hello}\n\n${w.need}: ${label}\n\n${description.value.trim()}\n\n${w.timing}: ${$('timeline').value}\n${w.budget}: ${$('budget').value.trim() || w.advise}\n\n${w.thanks}`;
    $('draft').value = body;
    $('mail').href = `mailto:${email}?subject=${encodeURIComponent(w.subject + ': ' + label)}&body=${encodeURIComponent(body)}`;
    $('result').hidden = false; $('status').textContent = ''; $('result').scrollIntoView({ block: 'nearest' });
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('draft').value); $('status').textContent = w.copied; }
    catch { $('draft').select(); $('status').textContent = w.select; }
  });
}
