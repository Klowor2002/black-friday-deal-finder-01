// Search, filters and sorting for the deal board. Pure functions over the
// deal list: the page holds the current filter state, calls applyFilters,
// and renders whatever comes back — so the count a shopper reads always
// matches the cards on screen.

import { percentOff, verdictOf, RANK } from './verdicts.js';

export const SORTS = [
  { id: 'best', label: 'Best deals first' },
  { id: 'discount', label: 'Biggest discount' },
  { id: 'price-low', label: 'Price: low to high' },
  { id: 'price-high', label: 'Price: high to low' },
];

export function emptyState() {
  return { query: '', category: 'All', store: 'All', verdict: 'All', minOff: 0, sort: 'best' };
}

export function matches(deal, state) {
  const q = state.query.trim().toLowerCase();
  if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
  if (state.category !== 'All' && deal.category !== state.category) return false;
  if (state.store !== 'All' && deal.store !== state.store) return false;
  if (state.verdict !== 'All' && verdictOf(deal) !== state.verdict) return false;
  if (percentOff(deal) < state.minOff) return false;
  return true;
}

export function sortDeals(list, sort) {
  const byDiscount = (a, b) => percentOff(b) - percentOff(a);
  const out = [...list];
  if (sort === 'discount') out.sort((a, b) => byDiscount(a, b) || a.price - b.price);
  else if (sort === 'price-low') out.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') out.sort((a, b) => b.price - a.price);
  else out.sort((a, b) => RANK[verdictOf(a)] - RANK[verdictOf(b)] || byDiscount(a, b) || a.price - b.price);
  return out;
}

export function applyFilters(deals, state) {
  return sortDeals(deals.filter((d) => matches(d, state)), state.sort);
}

// Products sold at more than one store, cheapest first inside each group,
// so a shopper can see at a glance where the same product costs least.
export function compareGroups(deals) {
  const byGroup = new Map();
  for (const d of deals) {
    if (!d.group) continue;
    if (!byGroup.has(d.group)) byGroup.set(d.group, []);
    byGroup.get(d.group).push(d);
  }
  return [...byGroup.values()]
    .filter((g) => g.length > 1)
    .map((g) => [...g].sort((a, b) => a.price - b.price));
}
