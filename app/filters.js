// Search, filter and sort state for the deal list. One job: given the deals and
// the toolbar state, return the deals to show, in the order to show them.

import { percentOff } from "./format.js";

export const CATEGORIES = ["TV", "Audio", "Laptops", "Phones", "Gaming", "Smart Home", "Tablets", "Kitchen", "Toys", "Wearables", "Storage"];
export const STORES = ["Amazon", "Best Buy", "Walmart", "Target"];

export function defaultState() {
  return { query: "", category: "All", store: "All", minOff: 0, newLowsOnly: false, sort: "discount" };
}

// Read a preset from the hash, e.g. #/?q=airpods&store=Amazon&min=40&newlows=1
// so a link (or a screenshot) can open the finder with a filter already on.
export function stateFromHash(hash) {
  const state = defaultState();
  const query = hash.split("?")[1];
  if (!query) return state;
  const params = new URLSearchParams(query);
  if (params.get("q")) state.query = params.get("q");
  if (CATEGORIES.includes(params.get("cat"))) state.category = params.get("cat");
  if (STORES.includes(params.get("store"))) state.store = params.get("store");
  const min = Number(params.get("min"));
  if ([0, 25, 40, 50].includes(min)) state.minOff = min;
  if (params.get("newlows") === "1") state.newLowsOnly = true;
  if (["discount", "price", "verdict", "savings"].includes(params.get("sort"))) state.sort = params.get("sort");
  return state;
}

const VERDICT_RANK = { "new low": 0, "strong price": 1, "routine sale": 2 };

export function applyFilters(all, state) {
  const q = state.query.trim().toLowerCase();
  const shown = all.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (state.newLowsOnly && d.signal !== "new low") return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || a.price - b.price,
    price: (a, b) => a.price - b.price,
    savings: (a, b) => (b.was - b.price) - (a.was - a.price),
    verdict: (a, b) => VERDICT_RANK[a.signal] - VERDICT_RANK[b.signal] || percentOff(b) - percentOff(a),
  }[state.sort];
  return shown.sort(by);
}
