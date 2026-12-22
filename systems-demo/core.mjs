// The rules behind every demo. No page code here, so tests can run them directly.
const round = n => Math.round(n * 1000) / 1000;
export const available = s => round(s.batches ? s.batches.reduce((a, b) => a + (b.days >= 0 ? b.qty : 0), 0) : s.qty);

export function open(trade) {
  const stock = {};
  for (const [id, , , now, min, max] of trade.stock) stock[id] = { min, max, order: 0, ...(Array.isArray(now) ? { batches: now.map(([days, qty]) => ({ days, qty })) } : { qty: now }) };
  const events = [];
  for (const [id, s] of Object.entries(stock)) for (const b of s.batches || []) if (b.days < 0) events.push({ k: 'expired', id, qty: b.qty });
  return { stock, sales: 0, count: 0, owed: trade.credit?.owed ?? 0, queue: [], next: 101, events };
}

// Returns { error } and changes nothing, or { state, events } after a completed sale.
export function sell(trade, state, cart, { credit = false, checked = false } = {}) {
  const lines = trade.items.filter(i => cart[i[0]] > 0).map(i => ({ id: i[0], price: i[2], uses: i[3], check: i[4], qty: cart[i[0]] }));
  if (!lines.length) return { error: 'empty' };
  if (lines.some(l => l.check) && !checked) return { error: 'check' };
  const need = {};
  for (const l of lines) for (const [id, n] of Object.entries(l.uses)) need[id] = round((need[id] || 0) + n * l.qty);
  for (const id in need) if (need[id] > available(state.stock[id])) return { error: 'short', id };
  const total = lines.reduce((a, l) => a + l.price * l.qty, 0);
  if (credit && (!trade.credit || state.owed + total > trade.credit.limit)) return { error: 'limit' };

  const s = structuredClone(state), no = s.next++, events = [{ k: 'bill', no, total }];
  s.count++; if (credit) s.owed += total; else s.sales += total;
  if (credit) events.push({ k: 'credit', total, owed: s.owed });
  for (const id in need) {
    const item = s.stock[id];
    if (item.batches) {
      let left = need[id];
      for (const b of item.batches.filter(b => b.days >= 0).sort((a, b) => a.days - b.days)) {
        const take = Math.min(left, b.qty); if (!take) continue;
        b.qty = round(b.qty - take); left = round(left - take); events.push({ k: 'batch', id, qty: take, days: b.days });
      }
      item.batches = item.batches.filter(b => b.qty > 0);
    } else item.qty = round(item.qty - need[id]);
    events.push({ k: 'stock', id, qty: need[id], left: available(item) });
  }
  const q = trade.queue;
  if (q && lines.some(l => !q.only || q.only.includes(l.id))) { s.queue.push({ no, stage: 0 }); events.push({ k: 'queue', no }); }
  for (const id in need) {
    const item = s.stock[id], have = available(item);
    if (have <= item.min && !item.order) { item.order = round(item.max - have); events.push({ k: 'order', id, qty: item.order }); }
  }
  return { state: s, events };
}

export function advance(trade, state, no) {
  const s = structuredClone(state), t = s.queue.find(x => x.no === no), last = trade.queue.stages.length - 1;
  if (!t) return { state: s, events: [] };
  t.stage++;
  if (t.stage < last) return { state: s, events: [{ k: 'moved', no, stage: t.stage }] };
  s.queue = s.queue.filter(x => x.no !== no);
  return { state: s, events: [{ k: 'done', no }] };
}

export function receive(state, id) {
  const s = structuredClone(state), item = s.stock[id], qty = item.order;
  if (!qty) return { state: s, events: [] };
  if (item.batches) item.batches.push({ days: 365, qty }); else item.qty = round(item.qty + qty);
  item.order = 0;
  return { state: s, events: [{ k: 'received', id, qty, left: available(item) }] };
}
