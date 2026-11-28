[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/iqbalmaulana25/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/iqbalmaulana25/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealBeacon — Black Friday 2026 deals, checked

A deal finder for Black Friday and Cyber Monday 2026: **38 real deals** from Amazon, Best Buy, Walmart and Target, each checked on 28 November 2026. Every deal shows its product, store, sale price, usual price, discount, a link to the product at its store, when the price was checked and where it was read — plus an honest verdict: **new low**, **strong price**, or **routine sale**, with the evidence for the call.

## What it does

- **Search** deals, stores and categories as you type.
- **Filter** by category, store, minimum discount (25%+ / 40%+ / 50%+) and new lows only.
- **Sort** by biggest discount, biggest saving, lowest price or best verdict.
- **Compare** the same product across stores on each deal's page (AirPods Pro 3, for example, is $149 at three stores and $149.99 at Target).
- **Verdicts** on every deal, with the evidence: the Switch 2 bundle at 9% off is called a routine sale, while the $149 AirPods Pro 3 is called a new low.

## How prices were checked

Every price was read on 28 November 2026 from a deals source that names the store — The Shortcut's Black Friday hub, 9to5Toys, iClarified, Interfiction, TradingView / Benzinga, DealNews and Passion for Savings. Each deal page names its source and the check time. No price, store or link was invented. See [How prices were checked](app/index.html#/about) in the site itself.

## Run it

The site is static files under `app/` with no build step and no network requests:

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

Open `app/index.html` in a desktop browser or on a phone. `main.ts` (Node 22, standard library only) hands the site in: it copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell
- `app/style.css` — all styling, system type only
- `app/deals.js` — the 38 checked deals
- `app/format.js` — money, discount and check-time formatting
- `app/filters.js` — search, filter and sort state
- `app/views.js` — HTML for the list, deal pages and the about page
- `app/main.js` — hash routing and toolbar wiring
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — renders of the site itself

## Entry

Built for the [black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01) competition on [make.fun](https://make.fun). MIT licensed.
