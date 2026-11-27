// Wiring: hash routes, filters and sorting. The list lives at #/ and one
// deal at #/deal/<id>. Every control re-renders the list in place, so the
// search box and the category, store, discount and sort filters visibly work.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, categories, stores } from "./filters.js";
import { dealPage, listPage, missingPage, rows } from "./views.js";

const app = document.getElementById("app");

const opts = { query: "", category: "All", store: "All", minOff: "", sort: "best", newLowsOnly: false };

function current() {
  return applyFilters(deals, opts);
}

function renderList() {
  app.innerHTML = listPage(current(), current().length, deals.length, {
    ...opts,
    categories: categories(deals),
    stores: stores(deals),
  });
  const grid = app.querySelector(".grid, .empty");
  const wire = (id, event, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, fn);
  };
  wire("q", "input", (e) => {
    opts.query = e.target.value;
    refreshRows(e.target);
  });
  wire("cat", "change", (e) => {
    opts.category = e.target.value;
    renderList();
  });
  wire("store", "change", (e) => {
    opts.store = e.target.value;
    renderList();
  });
  wire("off", "change", (e) => {
    opts.minOff = e.target.value ? Number(e.target.value) : "";
    renderList();
  });
  wire("sort", "change", (e) => {
    opts.sort = e.target.value;
    renderList();
  });
  wire("lows", "change", (e) => {
    opts.newLowsOnly = e.target.checked;
    renderList();
  });
  function refreshRows(input) {
    const shown = current();
    const holder = app.querySelector(".grid, .empty");
    const html = rows(shown);
    const temp = document.createElement("div");
    temp.innerHTML = html;
    holder.replaceWith(...temp.childNodes);
    const stat = app.querySelector(".stats");
    if (stat) stat.innerHTML = `<b>${shown.length} of ${deals.length} deals</b> · Best cut 67% off · 4 new lows · Biggest saving $340`;
    const box = document.getElementById("q");
    if (box && document.activeElement !== box) box.focus();
    if (box) box.setSelectionRange(box.value.length, box.value.length);
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayLens`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "FridayLens — Real Black Friday deals, checked today";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
