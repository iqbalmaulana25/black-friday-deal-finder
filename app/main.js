// DealBeacon boot: hash routes, toolbar state, and rendering.
//
//   #/                 the deal list (filters may be preset: #/?q=airpods&store=Amazon)
//   #/deal/<id>        one deal, with the same product at other stores
//   #/about            how prices were checked
//
// The list re-renders in place as the shopper types or taps a filter chip, so
// search and filters work without a page reload. window.__shotReady is false
// while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { CHECKED, deals } from "./deals.js";
import { applyFilters, defaultState, stateFromHash } from "./filters.js";
import { aboutPage, detailPage, listPage, missingPage } from "./views.js";
import { checkTime } from "./format.js";

const app = document.getElementById("app");
let state = defaultState();

function renderList() {
  const hadFocus = document.activeElement && document.activeElement.id === "q";
  const shown = applyFilters(deals, state);
  app.innerHTML = listPage(deals, shown, state);
  document.title = "DealBeacon — Black Friday 2026 deals, checked";
  wireToolbar(hadFocus);
}

function wireToolbar(restoreFocus) {
  const search = document.getElementById("q");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      renderList();
    });
    if (restoreFocus) {
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  }
  const sort = document.getElementById("sort");
  if (sort) {
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      renderList();
    });
  }
  app.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.filter;
      const value = button.dataset.value;
      if (name === "minOff") state.minOff = Number(value);
      else if (name === "newLowsOnly") state.newLowsOnly = !state.newLowsOnly;
      else state[name] = state[name] === value ? "All" : value;
      renderList();
    });
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | DealBeacon`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else if (hash.startsWith("#/about")) {
    document.title = "How prices were checked | DealBeacon";
    app.innerHTML = aboutPage();
  } else {
    state = stateFromHash(hash);
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

// The footer note carries the check time so it is visible on every page.
document.querySelector(".foot p").textContent += ` All ${deals.length} deals checked ${checkTime(CHECKED)}.`;
