// RealDeal Radar: the board and one page per deal, on hash routes.
//
//   #/            the board: Top TRUE DEALs strip, search and filters,
//                 the deal grid and the same-product comparison
//   #/deal/<id>   one deal, with its verdict evidence and store link
//
// The board's filter state can be deep-linked for a screenshot or a
// shared view: #/?verdict=TRUE%20DEAL starts with that filter active.
// window.__shotReady is false while a page renders and true once it is
// on screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { VERDICTS } from './verdicts.js';
import { SORTS, applyFilters, compareGroups, emptyState } from './filters.js';
import { topTrueDeals } from './verdicts.js';
import { card, compareSection, countLine, detail, grid, heroStrip, missing } from './render.js';

const app = document.getElementById('app');
const state = emptyState();
let boardBuilt = false;

const categories = ['All', ...new Set(deals.map((d) => d.category))];
const stores = ['All', ...new Set(deals.map((d) => d.store))];

function options(values, current) {
  return values.map((v) => `<option value="${v}"${v === current ? ' selected' : ''}>${v}</option>`).join('');
}

// The minimum-discount choices carry their own labels from the start:
// the value is the percent the filter tests, the label is what a shopper
// reads. No patching of option text after the board is built.
const MIN_OFFS = [
  { value: 0, label: 'Any discount' },
  { value: 25, label: '25% off or more' },
  { value: 40, label: '40% off or more' },
  { value: 50, label: '50% off or more' },
];

function minOffOptions(current) {
  return MIN_OFFS.map((o) => `<option value="${o.value}"${o.value === current ? ' selected' : ''}>${o.label}</option>`).join('');
}

function boardShell() {
  return `<section class="controls" aria-label="Search and filters">
  <label class="search">Search deals
    <input id="f-query" type="search" placeholder="Try “headphones”, “Dyson”, “Switch”…" value="">
  </label>
  <div class="filter-row">
    <label>Category <select id="f-category">${options(categories, state.category)}</select></label>
    <label>Store <select id="f-store">${options(stores, state.store)}</select></label>
    <label>Verdict <select id="f-verdict">${options(['All', ...VERDICTS], state.verdict)}</select></label>
    <label>Min. discount <select id="f-minoff">${minOffOptions(state.minOff)}</select></label>
    <label>Sort <select id="f-sort">${SORTS.map((s) => `<option value="${s.id}"${s.id === state.sort ? ' selected' : ''}>${s.label}</option>`).join('')}</select></label>
  </div>
  <p class="count" id="count" role="status"></p>
</section>
<div id="hero"></div>
<section id="results"></section>
<div id="compare"></div>`;
}

function refresh() {
  const shown = applyFilters(deals, state);
  document.getElementById('count').textContent = countLine(shown.length, deals.length, state);
  document.getElementById('results').innerHTML = grid(shown, state);
  const plain = state.query === '' && state.category === 'All' && state.store === 'All' && state.verdict === 'All' && state.minOff === 0;
  document.getElementById('hero').innerHTML = plain ? heroStrip(topTrueDeals(deals)) : '';
  document.getElementById('compare').innerHTML = plain ? compareSection(compareGroups(deals)) : '';
  window.__shotReady = true;
}

function buildBoard() {
  app.innerHTML = boardShell();
  const bind = (id, key, parse = (v) => v) => {
    document.getElementById(id).addEventListener('input', (e) => { state[key] = parse(e.target.value); refresh(); });
  };
  bind('f-query', 'query');
  bind('f-category', 'category');
  bind('f-store', 'store');
  bind('f-verdict', 'verdict');
  bind('f-minoff', 'minOff', Number);
  bind('f-sort', 'sort');
  boardBuilt = true;
  refresh();
}

function render() {
  window.__shotReady = false;
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const match = path.match(/^deal\/([^/]+)$/);
  if (match) {
    boardBuilt = false;
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} | RealDeal Radar` : 'Deal not found | RealDeal Radar';
    app.innerHTML = found ? detail(found, deals.filter((d) => d.group && d.group === found.group)) : missing();
    window.scrollTo(0, 0);
    window.__shotReady = true;
    return;
  }
  document.title = 'RealDeal Radar — Black Friday deals, truth-checked';
  const params = new URLSearchParams(qs || '');
  if (params.has('verdict')) state.verdict = params.get('verdict');
  if (params.has('sort')) state.sort = params.get('sort');
  if (!boardBuilt) buildBoard(); else refresh();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
