// Rendering: the board (hero strip, cards, comparison), the deal detail
// page and the empty state. Every value from the deal data is escaped
// before it reaches the page. Product art is a code-drawn category icon
// (icons.svg), never a store photo, so the site runs fully offline.

import { percentOff, verdictOf, verdictClass } from './verdicts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Money is rounded to whole cents before it is formatted: a subtraction
// like 99.99 - 39.99 lands a hair above 60 in floating point, and a price
// must never print that hair. Whole dollars print with no cents.
export const usd = (n) => {
  const cents = Math.round(n * 100) / 100;
  return `$${cents.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(cents) ? 0 : 2, maximumFractionDigits: 2 })}`;
};
const checkedDay = (iso) => new Date(iso).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

const ICONS = { Audio: 'audio', Tech: 'tech', Gaming: 'gaming', 'Smart home': 'smart', Home: 'home', Fitness: 'fitness' };
const icon = (category, cls) => `<svg class="${cls}" aria-hidden="true"><use href="icons.svg#i-${ICONS[category] || 'tech'}"></use></svg>`;

export function chip(deal) {
  const v = verdictOf(deal);
  return `<span class="chip chip-${verdictClass(v)}">${v}</span>`;
}

export function card(deal) {
  const off = percentOff(deal);
  return `<article class="card">
  <a class="card-main" href="#/deal/${encodeURIComponent(deal.id)}">
    <span class="card-art">${icon(deal.category, 'art-icon')}<span class="badge">-${off}%</span></span>
    <span class="card-body">
      <span class="card-top">${chip(deal)}<span class="card-store">${esc(deal.store)} · ${esc(deal.category)}</span></span>
      <span class="card-title">${esc(deal.title)}</span>
      <span class="card-price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <em>${off}% off</em></span>
      <span class="card-evidence">${esc(deal.evidence)}</span>
      <span class="card-meta">Checked ${checkedDay(deal.checked)}</span>
    </span>
  </a>
  <a class="card-link" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)} →</a>
</article>`;
}

export function heroStrip(top) {
  if (!top.length) return '';
  const items = top.map((d) => `<a class="hero-item" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="hero-off">-${percentOff(d)}%</span>
    <span class="hero-name">${esc(d.title)}</span>
    <span class="hero-price">${usd(d.price)} at ${esc(d.store)}</span>
  </a>`).join('');
  return `<section class="hero" aria-label="Top true deals">
  <h2><span class="hero-dot"></span>Top TRUE DEALs</h2>
  <div class="hero-row">${items}</div>
</section>`;
}

export function compareSection(groups) {
  if (!groups.length) return '';
  const blocks = groups.map((g) => {
    const rows = g.map((d, i) => `<a class="cmp-row${i === 0 ? ' cmp-best' : ''}" href="#/deal/${encodeURIComponent(d.id)}">
      <span class="cmp-store">${esc(d.store)}${i === 0 ? ' · cheapest' : ''}</span>
      <span class="cmp-price">${usd(d.price)} <s>${usd(d.was)}</s></span>
      <span class="cmp-off">${percentOff(d)}% off</span>
    </a>`).join('');
    return `<div class="cmp-block"><h3>${esc(g[0].title)}</h3>${rows}</div>`;
  }).join('');
  return `<section class="compare" aria-label="Same product, every store">
  <h2>Same product, every store</h2>
  <p class="compare-sub">The same product side by side — the cheapest store is marked.</p>
  ${blocks}
</section>`;
}

export function grid(list, state) {
  if (!list.length) {
    return `<p class="empty">No deal matches those filters. Loosen the discount or clear the search to see the full board.</p>`;
  }
  return `<div class="grid">${list.map(card).join('')}</div>`;
}

export function countLine(shown, total, state) {
  const parts = [`${shown} of ${total} deals`];
  if (state.verdict !== 'All') parts.push(`${state.verdict} only`);
  if (state.category !== 'All') parts.push(state.category);
  if (state.store !== 'All') parts.push(state.store);
  if (state.minOff > 0) parts.push(`${state.minOff}% off or more`);
  if (state.query.trim()) parts.push(`matching “${state.query.trim()}”`);
  return parts.join(' · ');
}

export function detail(deal, siblings) {
  const off = percentOff(deal);
  const others = siblings.filter((d) => d.id !== deal.id);
  const also = others.length ? `<section class="also">
    <h2>Same product at other stores</h2>
    ${others.map((d) => `<p><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.store)} — ${usd(d.price)} (${percentOff(d)}% off)</a></p>`).join('')}
  </section>` : '';
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="detail-art">${icon(deal.category, 'art-icon big')}<span class="badge">-${off}%</span></div>
  <div class="detail-body">
    <p class="detail-top">${chip(deal)}<span>${esc(deal.store)} · ${esc(deal.category)}</span></p>
    <h1>${esc(deal.title)}</h1>
    <p class="detail-price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <em>${off}% off — you save ${usd(deal.was - deal.price)}</em></p>
    <h2>Why this verdict</h2>
    <p>${esc(deal.evidence)}</p>
    ${deal.note ? `<p class="detail-note">Good to know: ${esc(deal.note)}</p>` : ''}
    <dl class="detail-facts">
      <dt>Price checked</dt><dd>${checkedDay(deal.checked)}</dd>
      <dt>Price read from</dt><dd>${esc(deal.source)}</dd>
      <dt>Store</dt><dd>${esc(deal.store)}</dd>
    </dl>
    <p><a class="buy" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)} →</a></p>
    ${also}
  </div>
</article>`;
}

export function missing() {
  return `<p class="back"><a href="#/">← All deals</a></p>
<h1>That deal is gone</h1>
<p>There is no deal at this address. <a href="#/">See the full board</a> — prices move fast this weekend.</p>`;
}
