// Real Deal Friday — the finder itself. Hash routes, so every view is a link:
//   #/                  the board, with search and filters
//   #/?q=airpods&cat=Audio&minoff=50   a filtered board
//   #/deal/<id>         one deal, with its verdict and check time
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, comparisons } from './data.js';
import { filterDeals, sortDeals, stateFromHash, stateToHash } from './filters.js';
import { dealPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');
const q = document.getElementById('q');
const cat = document.getElementById('cat');
const store = document.getElementById('store');
const minoff = document.getElementById('minoff');
const sort = document.getElementById('sort');

function fillSelect(select, values, keep) {
  select.innerHTML = ['All', ...values]
    .map((v) => `<option value="${v}"${v === keep ? ' selected' : ''}>${v === 'All' ? 'All' : v}</option>`)
    .join('');
}
fillSelect(cat, [...new Set(deals.map((d) => d.category))].sort(), 'All');
fillSelect(store, [...new Set(deals.map((d) => d.store))].sort(), 'All');

function currentState() {
  return {
    q: q.value,
    cat: cat.value,
    store: store.value,
    minoff: Number(minoff.value),
    sort: sort.value,
  };
}

function applyStateToControls(state) {
  q.value = state.q;
  if ([...cat.options].some((o) => o.value === state.cat)) cat.value = state.cat;
  if ([...store.options].some((o) => o.value === state.store)) store.value = state.store;
  minoff.value = String(state.minoff);
  sort.value = state.sort;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Real Deal Friday`;
    app.innerHTML = found ? dealPage(found, comparisons) : missingPage();
  } else {
    const state = stateFromHash(location.hash);
    applyStateToControls(state);
    const shown = sortDeals(filterDeals(deals, state), state.sort);
    document.title = 'Real Deal Friday — Black Friday deals checked today';
    app.innerHTML = listPage(deals, shown, comparisons);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Typing or changing a filter re-renders in place and writes the state back
// to the hash, so the filtered view stays shareable.
let hashTimer = 0;
function onControl() {
  const state = currentState();
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  document.title = 'Real Deal Friday — Black Friday deals checked today';
  app.innerHTML = listPage(deals, shown, comparisons);
  window.__shotReady = true;
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => {
    const next = stateToHash(state);
    if (next !== location.hash) history.replaceState(null, '', next);
  }, 300);
}

[q, cat, store, minoff, sort].forEach((el) => {
  el.addEventListener('input', onControl);
  el.addEventListener('change', onControl);
});

window.addEventListener('hashchange', render);
render();
