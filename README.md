# RealDeal Radar — Black Friday deals, truth-checked

A static Black Friday & Cyber Monday deal finder whose deals were found and
price-checked by hand, each with an honest verdict — **TRUE DEAL**,
**STRONG**, **ROUTINE** or **INFLATED** — and the one line of evidence
behind it.

[![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Klowor2002/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Klowor2002/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

Entry for the make.fun competition
[black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01).

## What it does

- 28 real deals across Audio, Tech, Gaming, Smart home, Home and Fitness at
  Amazon, Best Buy, Walmart and Target — each with product, store, sale
  price, usual price, discount, a link to the product at that store, the
  time its price was checked (UTC) and the source the price was read from.
- Every deal carries a verdict computed in `app/verdicts.js` from its price
  evidence: the lowest price tracked, near that low, the usual sale price,
  or a headline discount the numbers do not back up.
- Live search, filters by category, store, verdict and minimum discount,
  and sorting with "Best deals first" as the default.
- A "Top TRUE DEALs" strip, a "Same product, every store" comparison for
  products sold at more than one store, and a detail page per deal on hash
  routes (`#/deal/<id>`).
- Runs 100% offline from `app/` — no build step, no framework, no network
  request; product art is code-drawn category icons.

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

Hand-in (what the competition runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the hand-in program (copies `app/` + `screenshots/`, writes the dossier)
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unchanged
- `app/index.html` — the shell: header, search, filters, board mounts
- `app/data.js` — the deals, each with its check time and source
- `app/verdicts.js` — verdict ranking and scoring
- `app/filters.js` — search, filters, sorting, store comparison groups
- `app/render.js` — cards, hero strip, comparison, detail page
- `app/icons.svg` — code-drawn category icons
- `app/main.js` — boot and hash routing
- `screenshots/` — renders of the site itself

## License

MIT — see `LICENSE`.
