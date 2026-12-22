import { trades } from './data.mjs';
import { words, units } from './words.mjs';
import { open, sell, advance, receive, available } from './core.mjs';
const $ = id => document.getElementById(id), langs = ['en', 'si', 'ta'];
let key, trade, w, li, state, cart, feed;
const money = n => `${w.rs} ${n.toLocaleString('en-US')}`;
const stockRow = id => trade.stock.find(s => s[0] === id), nameOf = id => stockRow(id)[1][li];
const amount = (id, n) => stockRow(id)[2] === 'Rs.' ? money(n) : `${n} ${units[langs[li]][stockRow(id)[2]][n === 1 ? 0 : 1]}`.trim();
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, fn, cls, label) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b; };

function sentence(e) {
  const v = w.ev, stage = i => trade.queue.stages[i][li];
  switch (e.k) {
    case 'bill': return v.bill(e.no, money(e.total));
    case 'credit': return v.credit(money(e.total), money(e.owed));
    case 'stock': return v.stock(nameOf(e.id), amount(e.id, e.qty), amount(e.id, e.left));
    case 'batch': return v.batch(nameOf(e.id), amount(e.id, e.qty), e.days);
    case 'queue': return v.queue(trade.queue.name[li], e.no);
    case 'moved': return v.moved(e.no, stage(e.stage));
    case 'done': return v.done(e.no, stage(trade.queue.stages.length - 1));
    default: return v[e.k](nameOf(e.id), amount(e.id, e.qty));
  }
}
function apply(r) {
  if (r.error) { $('error').textContent = r.error === 'short' ? w.err.short(nameOf(r.id)) : w.err[r.error]; return false; }
  $('error').textContent = ''; state = r.state; feed = [r.events, ...feed].slice(0, 6); draw(true); return true;
}
function pay(credit) {
  if (apply(sell(trade, state, cart, { credit, checked: $('check').checked }))) { cart = {}; $('check').checked = false; draw(); }
}
function draw(fresh) {
  $('today').textContent = w.today(state.count, money(state.sales));
  $('items').replaceChildren(...trade.items.map(([id, name, price]) => {
    const box = el('div', '', 'item' + (cart[id] ? ' on' : '')), n = cart[id] || 0;
    const change = d => { cart[id] = Math.min(99, n + d); $('error').textContent = ''; draw(); $('items').children[trade.items.findIndex(i => i[0] === id)].querySelector('.add').focus(); };
    const add = button('', () => change(1), 'add', `${w.more}: ${name[li]}`); add.append(el('b', name[li]), el('span', money(price)));
    box.append(add); if (n) box.append(button('−', () => change(-1), 'less', `${w.less}: ${name[li]}`), el('output', n)); return box;
  }));
  const total = trade.items.reduce((a, i) => a + i[2] * (cart[i[0]] || 0), 0);
  $('cash').textContent = total ? `${w.pay}, ${money(total)}` : w.pay; $('cash').classList.toggle('idle', !total);
  $('credit').hidden = !trade.credit; if (trade.credit) $('credit').textContent = w.credit(trade.credit.who[li]);
  $('checkRow').hidden = !trade.items.some(i => i[4] && cart[i[0]]);
  if (fresh !== undefined || !$('feed').children.length) {
    const flat = feed.flatMap((g, i) => g.map((e, k) => { const x = el('li', sentence(e), e.k + (i ? ' old' : '')); x.style.setProperty('--n', k); return x; }));
    $('feed').replaceChildren(...(flat.length ? flat : [el('li', w.start, 'hint')])); $('feed').scrollTop = 0;
  }
  $('queueBox').hidden = !trade.queue;
  if (trade.queue) {
    $('queueName').textContent = trade.queue.name[li];
    $('queue').replaceChildren(...(state.queue.length ? state.queue.map(t => { const x = el('li'); x.append(el('b', t.no), el('span', trade.queue.stages[t.stage][li]), button(w.move, () => apply(advance(trade, state, t.no)), '', `${w.move}: ${t.no}`)); return x; }) : [el('li', w.nothing, 'hint')]));
  }
  $('stock').replaceChildren(...trade.stock.map(([id, name]) => {
    const s = state.stock[id], have = available(s), x = el('li', '', have <= s.min ? 'low' : ''), bar = el('i'); bar.style.setProperty('--w', Math.min(100, have / s.max * 100) + '%');
    x.append(el('b', name[li]), el('span', `${amount(id, have)} ${w.left}`), bar);
    if (s.order) { const o = el('div', w.ordered(amount(id, s.order))); o.append(button(w.receive, () => apply(receive(state, id)), '', `${w.receive}: ${name[li]}`)); x.append(o); }
    return x;
  }));
}
function restart() { state = open(trade); cart = {}; feed = state.events.length ? [state.events] : []; $('error').textContent = ''; $('check').checked = false; draw(true); }
function load() {
  const p = new URLSearchParams(location.hash.slice(1)), t = Object.hasOwn(trades, p.get('t')) ? p.get('t') : 'restaurant', l = langs.includes(p.get('l')) ? p.get('l') : 'en';
  w = words[l]; li = langs.indexOf(l); document.documentElement.lang = l; document.body.className = t;
  for (const e of document.querySelectorAll('[data-w]')) e.textContent = w[e.dataset.w];
  const changed = t !== key; key = t; trade = trades[t];
  $('name').textContent = trade.name[li]; $('line').textContent = trade.line[li]; document.title = `${trade.name[li]} | LankaStack`;
  if (changed) restart(); else draw(true);
}
$('cash').onclick = () => pay(false); $('credit').onclick = () => pay(true); $('reset').onclick = restart;
$('close').onclick = () => {
  $('msg').textContent = w.sum({ name: trade.name[li], count: state.count, sales: money(state.sales), owed: trade.credit ? money(state.owed) : '', who: trade.credit?.who[li], orders: trade.stock.filter(s => state.stock[s[0]].order).map(s => `${s[1][li]} ${amount(s[0], state.stock[s[0]].order)}`).join(', ') });
  $('dlg').showModal();
};
$('ok').onclick = () => $('dlg').close();
addEventListener('hashchange', load); load();
