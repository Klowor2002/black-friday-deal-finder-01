// Verdicts: the honest "is it really a deal" signal on every card.
// A verdict is computed here from the deal's price evidence (its kind in
// data.js) and its discount — never typed onto a card by hand — so the
// same evidence always earns the same verdict:
//
//   TRUE DEAL  the lowest price tracked for the product
//   STRONG     near that low, or half price or better on a typical sale
//   ROUTINE    a real cut, but the price this product sees at most sales
//   INFLATED   a headline discount the numbers do not back up
//
// Rank orders the board: "Best deals first" sorts by rank, then discount.

export const VERDICTS = ['TRUE DEAL', 'STRONG', 'ROUTINE', 'INFLATED'];

export const RANK = { 'TRUE DEAL': 0, STRONG: 1, ROUTINE: 2, INFLATED: 3 };

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function verdictOf(deal) {
  if (deal.kind === 'weak') return 'INFLATED';
  if (deal.kind === 'lowest') return 'TRUE DEAL';
  if (deal.kind === 'near') return 'STRONG';
  return percentOff(deal) >= 50 ? 'STRONG' : 'ROUTINE';
}

export function verdictClass(verdict) {
  return verdict.toLowerCase().replace(' ', '-');
}

// The deals a shopper should see first: every TRUE DEAL, best discount
// first, capped so the strip stays a strip.
export function topTrueDeals(deals, limit = 5) {
  return deals
    .filter((d) => verdictOf(d) === 'TRUE DEAL')
    .sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price)
    .slice(0, limit);
}
