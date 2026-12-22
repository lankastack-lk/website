import test from 'node:test';
import assert from 'node:assert/strict';
import { trades } from '../systems-demo/data.mjs';
import { open, sell, advance, receive, available } from '../systems-demo/core.mjs';
import { words, units } from '../systems-demo/words.mjs';
const kinds = r => r.events.map(e => e.k);

test('every shop has complete names and valid stock links', () => {
  for (const t of Object.values(trades)) {
    const ids = t.stock.map(s => s[0]);
    for (const n of [t.name, t.line, ...t.stock.map(s => s[1]), ...t.items.map(i => i[1])]) { assert.equal(n.length, 3); assert.ok(n.every(Boolean)); }
    for (const i of t.items) for (const id of Object.keys(i[3])) assert.ok(ids.includes(id));
    const s = open(t); for (const id of ids) assert.ok(available(s.stock[id]) > s.stock[id].min, id + ' starts above its reorder level');
  }
});
test('every language has the same words and every unit', () => {
  const keys = o => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? keys(v).map(x => k + '.' + x) : [k]).sort();
  for (const l of ['si', 'ta']) assert.deepEqual(keys(words[l]), keys(words.en));
  for (const l of ['en', 'si', 'ta']) for (const t of Object.values(trades)) for (const s of t.stock) if (s[2] !== 'Rs.') assert.ok(units[l][s[2]], l + ' ' + s[2]);
});
test('restaurant sale uses the recipe and opens a kitchen ticket', () => {
  const t = trades.restaurant, r = sell(t, open(t), { kottu: 2 });
  assert.equal(r.state.sales, 1500); assert.equal(r.state.stock.roti.qty, 18); assert.equal(r.state.stock.egg.qty, 26);
  assert.deepEqual(r.state.queue, [{ no: 101, stage: 0 }]);
  const a = advance(t, r.state, 101), b = advance(t, a.state, 101);
  assert.deepEqual([kinds(a), kinds(b), b.state.queue.length], [['moved'], ['done'], 0]);
});
test('low stock is ordered once, then received', () => {
  const t = trades.grocery, a = sell(t, open(t), { milk: 2 });
  assert.equal(a.events.find(e => e.k === 'order').qty, 20);
  const b = sell(t, a.state, { milk: 1 }); assert.ok(!kinds(b).includes('order'));
  const c = receive(b.state, 'milk'); assert.equal(c.state.stock.milk.qty, 23); assert.equal(c.state.stock.milk.order, 0);
  assert.equal(receive(c.state, 'milk').state.stock.milk.qty, 23);
});
test('pharmacy never sells expired stock and sells the earliest expiry first', () => {
  const t = trades.pharmacy, s = open(t);
  assert.deepEqual(s.events, [{ k: 'expired', id: 'para', qty: 9 }]); assert.equal(available(s.stock.para), 17);
  assert.deepEqual(sell(t, s, { para: 7 }).events.filter(e => e.k === 'batch').map(e => [e.days, e.qty]), [[24, 5], [310, 2]]);
  assert.equal(sell(t, s, { para: 18 }).error, 'short');
});
test('prescription items wait for the pharmacist', () => {
  const t = trades.pharmacy;
  assert.equal(sell(t, open(t), { amox: 1 }).error, 'check'); assert.ok(sell(t, open(t), { amox: 1 }, { checked: true }).state);
});
test('credit is recorded separately and stops at the limit', () => {
  const t = trades.grocery, r = sell(t, open(t), { milk: 2 }, { credit: true });
  assert.equal(r.state.owed, 4050); assert.equal(r.state.sales, 0);
  assert.equal(sell(t, r.state, { milk: 1 }, { credit: true }).error, 'limit');
  assert.equal(sell(trades.restaurant, open(trades.restaurant), { kottu: 1 }, { credit: true }).error, 'limit');
});
test('failed sales change nothing', () => {
  const t = trades.hardware, s = open(t), before = structuredClone(s);
  assert.equal(sell(t, s, { cement: 99 }).error, 'short'); assert.equal(sell(t, s, {}).error, 'empty'); assert.deepEqual(s, before);
});
test('reload uses the balance and does not open a print job', () => {
  const t = trades.communication, r = sell(t, open(t), { reload: 3 });
  assert.equal(r.state.stock.float.qty, 1000); assert.equal(r.state.queue.length, 0); assert.ok(kinds(r).includes('order'));
});
