// HTML for every page, built from the deal data. Every value is escaped before
// it goes into the page. No network loads here: links out to stores are plain
// <a href> links, never fetched.

import { checkTime, escapeHtml, percentOff, saved, usd } from "./format.js";
import { CATEGORIES, STORES } from "./filters.js";
import { sameProduct } from "./deals.js";

const SIGNAL_CLASS = { "new low": "verdict-new", "strong price": "verdict-strong", "routine sale": "verdict-routine" };
const SIGNAL_LABEL = { "new low": "New low", "strong price": "Strong price", "routine sale": "Routine sale" };

function verdictBlock(d) {
  return `<div class="verdict ${SIGNAL_CLASS[d.signal]}">
    <span class="dot">${SIGNAL_LABEL[d.signal]}</span>
    <p>${escapeHtml(d.why)}</p>
  </div>`;
}

export function dealCard(d) {
  return `<li class="deal">
  <div class="deal-top"><span class="store">${escapeHtml(d.store)}</span><span class="cat">${escapeHtml(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escapeHtml(d.title)}</a></h2>
  <p class="prices"><span class="now">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span></p>
  ${verdictBlock(d)}
  <p class="meta">Checked ${checkTime(d.checked)} &middot; read in ${escapeHtml(d.source)}</p>
  <a class="go" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} &rarr;</a>
</li>`;
}

function chipRow(label, name, options, current) {
  const buttons = options
    .map(
      (o) =>
        `<button type="button" class="chip" data-filter="${name}" data-value="${escapeHtml(o)}" aria-pressed="${o === current}">${escapeHtml(o)}</button>`,
    )
    .join("");
  return `<div class="chips"><span class="label">${label}</span>${buttons}</div>`;
}

export function toolbar(state) {
  const minOptions = [
    ["0", "Any discount"],
    ["25", "25%+ off"],
    ["40", "40%+ off"],
    ["50", "50%+ off"],
  ];
  const minButtons = minOptions
    .map(
      ([v, label]) =>
        `<button type="button" class="chip" data-filter="minOff" data-value="${v}" aria-pressed="${Number(v) === state.minOff}">${label}</button>`,
    )
    .join("");
  return `<div class="toolbar">
  <div class="searchrow">
    <input type="search" id="q" placeholder="Search deals, stores, categories&hellip;" value="${escapeHtml(state.query)}" aria-label="Search deals">
    <select id="sort" aria-label="Sort deals">
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount first</option>
      <option value="savings"${state.sort === "savings" ? " selected" : ""}>Biggest saving first</option>
      <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price first</option>
      <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
    </select>
  </div>
  ${chipRow("Category", "category", ["All", ...CATEGORIES], state.category)}
  ${chipRow("Store", "store", ["All", ...STORES], state.store)}
  <div class="chips"><span class="label">Discount</span>${minButtons}
    <button type="button" class="chip" data-filter="newLowsOnly" data-value="1" aria-pressed="${state.newLowsOnly}">New lows only</button>
  </div>
</div>`;
}

function statsLine(all) {
  const newLows = all.filter((d) => d.signal === "new low").length;
  const best = Math.max(...all.map((d) => percentOff(d)));
  const totalSaved = all.reduce((sum, d) => sum + saved(d), 0);
  return `<ul class="stats">
  <li><b>${all.length}</b><span>checked deals</span></li>
  <li><b>4</b><span>stores</span></li>
  <li><b>${newLows}</b><span>new lows</span></li>
  <li><b>${best}%</b><span>biggest cut</span></li>
  <li><b>${usd(totalSaved)}</b><span>total savings on this page</span></li>
</ul>`;
}

export function listPage(all, shown, state) {
  const isDefault =
    state.query === "" && state.category === "All" && state.store === "All" &&
    state.minOff === 0 && !state.newLowsOnly && state.sort === "discount";
  const picks = isDefault ? all.filter((d) => d.signal === "new low").slice(0, 3) : [];
  const resultText =
    shown.length === all.length
      ? `Showing <b>all ${all.length} deals</b>, biggest discount first.`
      : `Showing <b>${shown.length} of ${all.length} deals</b>.`;
  const grid =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. Clear the search or pick another store or category.</p>`
      : `<ul class="deals">${shown.map(dealCard).join("")}</ul>`;
  return `<section class="hero">
  <h1>Black Friday deals, <span class="sale">checked one by one.</span></h1>
  <p class="lede">Real prices from Amazon, Best Buy, Walmart and Target, read on 28 November 2026 — with an honest verdict on each one: a new low, a strong price, or just a routine sale.</p>
  ${statsLine(all)}
</section>
<section class="picks">
  ${picks.length === 0 ? "" : `<h2>New lows worth grabbing first</h2>
  <ul class="deals">${picks.map(dealCard).join("")}</ul>`}
</section>
${toolbar(state)}
<p class="resultline">${resultText}</p>
${grid}`;
}

export function detailPage(d) {
  const others = sameProduct(d.title).filter((x) => x.id !== d.id);
  const compare =
    others.length === 0
      ? ""
      : `<h2>Same product at other stores</h2>
<table class="compare">
<tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Verdict</th></tr>
<tr class="current"><td>${escapeHtml(d.store)}</td><td>${usd(d.price)}</td><td>${usd(d.was)}</td><td>${percentOff(d)}%</td><td>${SIGNAL_LABEL[d.signal]}</td></tr>
${others
  .map(
    (o) =>
      `<tr><td><a href="#/deal/${encodeURIComponent(o.id)}">${escapeHtml(o.store)}</a></td><td>${usd(o.price)}</td><td>${usd(o.was)}</td><td>${percentOff(o)}%</td><td>${SIGNAL_LABEL[o.signal]}</td></tr>`,
  )
  .join("")}
</table>`;
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="deal-top"><span class="store">${escapeHtml(d.store)}</span><span class="cat">${escapeHtml(d.category)}</span></div>
  <h1>${escapeHtml(d.title)}</h1>
  <p class="prices"><span class="now">${usd(d.price)}</span><span class="was">usually ${usd(d.was)}</span><span class="off">${percentOff(d)}% off &middot; save ${usd(saved(d))}</span></p>
  ${verdictBlock(d)}
  <dl>
    <dt>Store</dt><dd>${escapeHtml(d.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
    <dt>Checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(d.source)}</dd>
  </dl>
  ${compare}
  <p><a class="go" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} &rarr;</a></p>
</article>`;
}

export function aboutPage() {
  return `<section class="about">
  <h1>How prices were checked</h1>
  <p>Every deal on DealBeacon was read in this session, on 28 November 2026, from a deals source that names the store — The Shortcut's Black Friday hub, 9to5Toys, iClarified, Interfiction, TradingView / Benzinga, DealNews and Passion for Savings. Each deal page names the source and the time it was read, so any price can be traced back.</p>
  <p>The verdict on each deal is an honest call, not a sales pitch:</p>
  <ul>
    <li><strong>New low</strong> — the source says it is the lowest price yet for that product.</li>
    <li><strong>Strong price</strong> — a deep cut, roughly 25% or more off, or $100 or more off, on a current model.</li>
    <li><strong>Routine sale</strong> — a modest cut of the kind that recurs through the year. Still a saving, not a bargain.</li>
  </ul>
  <p>No price, store or link on this site was invented. Prices change and items sell out; the store page is the final word. DealBeacon is independent and earns nothing from the store links.</p>
  <p><a href="#/">&larr; Back to all deals</a></p>
</section>`;
}

export function missingPage() {
  return `<section class="about">
  <h1>Not found</h1>
  <p>There is no deal at this address.</p>
  <p><a href="#/">&larr; See all deals</a></p>
</section>`;
}
