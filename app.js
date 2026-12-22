const $ = id => document.getElementById(id);
const menu = document.querySelector('.menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

if ($('try')) {
  const form = $('try'), names = { bakery: 'Your Bakery', salon: 'Your Salon', clothing: 'Your Clothing' };
  const update = () => {
    const t = form.elements.t.value, h = new URLSearchParams({ t }), n = $('shop').value.trim();
    if (n) h.set('n', n);
    $('shop').placeholder = names[t];
    $('open').href = 'shop-demo/index.html#' + h;
    $('frame').contentWindow.location.replace($('open').href);
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); location.href = $('open').href; });
}

if ($('enquiry')) {
  const service = $('service'), description = $('description'), wanted = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(o => o.value === wanted)) service.value = wanted;
  const email = $('mail').getAttribute('href').replace('mailto:', '');
  description.addEventListener('input', () => description.setCustomValidity(''));
  $('enquiry').addEventListener('submit', e => {
    e.preventDefault();
    if (!description.value.trim()) { description.setCustomValidity('Please describe your project.'); description.reportValidity(); return; }
    const label = service.selectedOptions[0].textContent;
    const body = `Hello LankaStack,\n\nI need: ${label}\n\n${description.value.trim()}\n\nTiming: ${$('timeline').value}\nBudget: ${$('budget').value.trim() || 'Please advise'}\n\nThank you.`;
    $('draft').value = body;
    $('mail').href = `mailto:${email}?subject=${encodeURIComponent('Project enquiry: ' + label)}&body=${encodeURIComponent(body)}`;
    $('result').hidden = false; $('status').textContent = ''; $('result').scrollIntoView({ block: 'nearest' });
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('draft').value); $('status').textContent = `Copied. Paste it into an email to ${email}.`; }
    catch { $('draft').select(); $('status').textContent = 'Select the text above and copy it.'; }
  });
}
