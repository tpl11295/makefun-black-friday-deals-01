// Filtering and sorting for the board. Pure functions over the deal list so
// the list page, the count line and the hash routes all agree.

import { dealScore, percentOff, saved } from './format.js';

export function filterDeals(deals, state) {
  const q = state.q.trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== 'All' && d.category !== state.cat) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minoff) return false;
    return true;
  });
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a) || percentOff(b) - percentOff(a),
  off: (a, b) => percentOff(b) - percentOff(a) || dealScore(b) - dealScore(a),
  save: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
  price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
};

export function sortDeals(deals, sort) {
  return [...deals].sort(SORTERS[sort] ?? SORTERS.score);
}

export function bestDeals(deals, n) {
  return sortDeals(deals, 'score').slice(0, n);
}

// Read the finder's state from the hash so a filtered view is a link:
// #/?q=airpods&cat=Audio&store=Amazon&minoff=50&sort=off
export function stateFromHash(hash) {
  const raw = hash.replace(/^#\/\?/, '');
  const p = new URLSearchParams(raw);
  return {
    q: p.get('q') ?? '',
    cat: p.get('cat') ?? 'All',
    store: p.get('store') ?? 'All',
    minoff: Number(p.get('minoff') ?? 0) || 0,
    sort: p.get('sort') ?? 'score',
  };
}

export function stateToHash(state) {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat !== 'All') p.set('cat', state.cat);
  if (state.store !== 'All') p.set('store', state.store);
  if (state.minoff) p.set('minoff', String(state.minoff));
  if (state.sort !== 'score') p.set('sort', state.sort);
  const s = p.toString();
  return s ? `#/?${s}` : '#/';
}
