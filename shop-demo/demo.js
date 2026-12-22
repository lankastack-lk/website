// One demo, three shop types. Personal link: demo/index.html#t=bakery&n=Shop%20Name&l=si (l: en, si or ta)
const art = {
  bun: '<path d="M88 36Q100 22 112 36L160 104Q168 122 148 124H52Q32 122 40 104Z" fill="#C9761F"/><path d="M93 48Q100 40 107 48L138 94Q142 104 130 104H70Q58 104 62 94Z" fill="#E39A3A"/><path d="M84 78 96 60" stroke="#FFE1A6" stroke-width="6" stroke-linecap="round"/>',
  kimbula: '<path d="M22 102Q60 40 100 48T178 102Q136 92 100 100T22 102Z" fill="#D58A33"/><path d="M62 66 72 98M88 50 92 98M114 50 110 98M140 64 130 96" stroke="#9A5316" stroke-width="6"/><g fill="#fff"><circle cx="78" cy="74" r="2.5"/><circle cx="101" cy="68" r="2.5"/><circle cx="122" cy="76" r="2.5"/></g>',
  cake: '<path d="M38 62 120 40 164 66V116H38Z" fill="#F3C65B"/><path d="M38 62 120 40 164 66Z" fill="#A85B1C"/><path d="M38 88H164" stroke="#FFF3CF" stroke-width="7"/>',
  loaf: '<path d="M44 62Q44 34 72 36H130Q158 34 158 62 158 72 150 76V118H52V76Q44 72 44 62Z" fill="#C67A2B"/><path d="M58 62Q58 48 76 48H126Q144 48 144 62 144 70 138 72V108H64V72Q58 70 58 62Z" fill="#F7DFA9"/>',
  tee: '<path d="M70 28 40 48 54 74 66 68V126H134V68L146 74 160 48 130 28Q100 48 70 28Z" fill="#2E6F8E"/>',
  frock: '<path d="M78 24H88Q100 40 112 24H122L126 64 152 128H48L74 64Z" fill="#C7345B"/><path d="M74 64H126" stroke="#fff" stroke-width="5"/>',
  shirt: '<path d="M72 28 34 50 40 100 62 98V128H138V98L160 100 166 50 128 28 100 44Z" fill="#E8B23A"/><path d="M100 44V128M72 28 88 56 100 44 112 56 128 28" stroke="#231A2E" stroke-width="3" fill="none"/>',
  sarong: '<path d="M60 26H140L150 128H50Z" fill="#3D3578"/><path d="M58 50H142M56 74H144M53 100H147" stroke="#F4BFD0" stroke-width="5"/><path d="M84 26V128" stroke="#8E86C9" stroke-width="7"/>'
};
const shops = {
  bakery: { bg: '#FFE9A8', items: [['Fish bun', 120, 'bun'], ['Kimbula banis', 90, 'kimbula'], ['Butter cake slice', 150, 'cake'], ['Sandwich bread', 220, 'loaf']] },
  salon: { items: [['Haircut', 1200, '30 minutes'], ['Hair colour', 6500, '2 hours'], ['Facial', 3500, '1 hour'], ['Threading', 500, '15 minutes']] },
  clothing: { bg: '#F5F2F7', items: [['Cotton T-shirt', 1650, 'tee'], ['Evening frock', 4900, 'frock'], ['Linen shirt', 3200, 'shirt'], ['Handloom sarong', 2800, 'sarong']] }
};
const $ = id => document.getElementById(id), rs = n => w.rs + ' ' + n.toLocaleString('en-US');
let w = words.en, lang, type, name, qty, size, service, slot;

function button(text, cls, fn, pressed) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text; b.className = cls; b.onclick = fn;
  if (pressed !== undefined) b.setAttribute('aria-pressed', pressed);
  return b;
}
function load() {
  const p = new URLSearchParams(location.hash.slice(1)), t = Object.hasOwn(shops, p.get('t')) ? p.get('t') : 'bakery';
  lang = Object.hasOwn(words, p.get('l')) ? p.get('l') : 'en'; w = words[lang]; document.documentElement.lang = lang;
  for (const id of ['note', 'pick', 'dt', 'real', 'close']) $(id).textContent = w[id];
  if (t !== type) { type = t; qty = [0, 0, 0, 0]; size = ['M', 'M', 'M', 'M']; service = slot = null; }
  name = (p.get('n') || '').trim().slice(0, 40) || w[type].name;
  document.body.className = type; document.title = name + ' prototype';
  $('name').textContent = name; $('line').textContent = w[type].line; $('heading').textContent = w[type].heading;
  $('when').hidden = type !== 'salon';
  draw();
}
function draw() {
  const s = shops[type], box = $('items');
  box.replaceChildren(...s.items.map(([, price, extra], i) => {
    const title = w[type].items[i];
    if (type === 'salon') {
      const b = button('', 'svc', () => { service = i; draw(); $('items').children[i].focus(); }, service === i);
      b.innerHTML = `<span><b>${title}</b>${w.salon.lengths[i]}</span><span>${rs(price)}</span>`;
      return b;
    }
    const el = document.createElement('article'); el.className = 'item';
    el.innerHTML = `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect y="-50" width="200" height="250" fill="${s.bg}"/>${art[extra]}</svg><div class="body"><h3>${title}</h3><span class="price">${rs(price)}</span></div>`;
    const body = el.lastChild, ctl = document.createElement('div'); ctl.className = 'ctl';
    if (type === 'clothing') {
      const row = document.createElement('div'); row.className = 'sizes'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', `${w.size}: ${title}`);
      row.append(...['S', 'M', 'L'].map((z, k) => button(z, '', () => { size[i] = z; draw(); box.children[i].querySelectorAll('.sizes button')[k].focus(); }, size[i] === z)));
      body.append(row);
    }
    const change = d => { qty[i] += d; draw(); const bs = box.children[i].querySelectorAll('.ctl button'); bs[bs.length - 1].focus(); };
    if (qty[i]) {
      const less = button('−', 'q', () => change(-1)), more = button('+', 'q', () => change(1)), out = document.createElement('output');
      less.setAttribute('aria-label', `${w.less}: ${title}`); more.setAttribute('aria-label', `${w.more}: ${title}`);
      out.textContent = qty[i]; ctl.append(less, out, more);
    } else { const add = button(w.add, '', () => change(1)); add.setAttribute('aria-label', `${w.add}: ${title}`); ctl.append(add); }
    body.append(ctl); return el;
  }));
  if (type === 'salon') $('slots').replaceChildren(...w.salon.slots.map((t, i) => button(t, '', () => { slot = i; draw(); $('slots').children[i].focus(); }, slot === i)));
  const n = qty.reduce((a, b) => a + b), ready = type === 'salon' ? service !== null && slot !== null : n;
  $('order').disabled = !ready;
  $('order').textContent = type === 'salon' ? (ready ? w.book : w.chooseBoth)
    : ready ? `${w.order}, ${rs(total())}` : w.empty;
}
const total = () => shops[type].items.reduce((a, it, i) => a + it[1] * qty[i], 0);
$('order').onclick = () => {
  const it = shops[type].items;
  $('msg').textContent = type === 'salon'
    ? `${w.hi(name)} ${w.wantBook}\n\n${w.salon.items[service]} (${rs(it[service][1])})\n${w.today} ${w.salon.slots[slot]}`
    : `${w.hi(name)} ${w.wantOrder}\n\n${it.map((x, i) => qty[i] ? `${qty[i]} x ${w[type].items[i]}${type === 'clothing' ? ` (${size[i]})` : ''}, ${rs(x[1] * qty[i])}\n` : '').join('')}\n${w.total}: ${rs(total())}`;
  $('dlg').showModal();
};
$('close').onclick = () => $('dlg').close();
addEventListener('hashchange', load); load();
