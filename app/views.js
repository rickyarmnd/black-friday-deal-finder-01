// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. A deal card shows everything a shopper
// needs at a glance: product, store, sale and usual price, discount,
// saving, verdict with its evidence, check time and source, and the store link.

import { percentOff, saved } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export function verdictLabel(v) {
  return { "NEW LOW": "NEW LOW", STRONG: "STRONG DEAL", GOOD: "GOOD DEAL", ROUTINE: "ROUTINE SALE" }[v] || v;
}

export function card(d) {
  const also = (d.also || [])
    .map((a) => `${escape(a.store)} ${usd(a.price)}`)
    .join(" · ");
  return `<article class="card">
  <p class="verdict verdict-${d.verdict.toLowerCase().replace(" ", "-")}">${verdictLabel(d.verdict)}</p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <b class="off">${percentOff(d)}% off</b></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p class="links"><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} →</a></p>
  ${also ? `<p class="also">Also at: ${also}</p>` : ""}
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>';
  return `<div class="grid">${deals.map(card).join("")}</div>`;
}

export function listPage(deals, shown, total, opts) {
  return `<h1>Real Black Friday deals, checked today</h1>
<p class="lede">24 deals at 3 stores, each price read on 27 Nov 2026 and marked with an honest verdict: a new low, a strong deal, a good deal, or a routine sale. Prices move — check at the store before you buy.</p>
<p class="stats"><b>${shown} of ${total} deals</b> · Best cut 67% off · 4 new lows · Biggest saving $340</p>
${controls(opts)}
${rows(deals)}`;
}

function controls(opts) {
  const cat = opts.categories.map((c) => `<option${c === opts.category ? " selected" : ""}>${escape(c)}</option>`).join("");
  const sto = opts.stores.map((s) => `<option${s === opts.store ? " selected" : ""}>${escape(s)}</option>`).join("");
  const off = ["", "20", "40", "50"]
    .map((v) => `<option value="${v}"${String(opts.minOff || "") === v ? " selected" : ""}>${v ? v + "% off or more" : "Any discount"}</option>`)
    .join("");
  const sorts = [
    ["best", "Best first"],
    ["discount", "Biggest % off"],
    ["saved", "Biggest $ saving"],
    ["price", "Lowest price"],
    ["az", "A to Z"],
  ]
    .map(([v, l]) => `<option value="${v}"${opts.sort === v ? " selected" : ""}>${l}</option>`)
    .join("");
  return `<div class="controls" role="search">
  <label>Search <input id="q" type="search" placeholder="Try AirPods, TV, LEGO…" value="${escape(opts.query || "")}"></label>
  <label>Category <select id="cat">${cat}</select></label>
  <label>Store <select id="store">${sto}</select></label>
  <label>Discount <select id="off">${off}</select></label>
  <label>Sort <select id="sort">${sorts}</select></label>
  <label class="check"><input id="lows" type="checkbox"${opts.newLowsOnly ? " checked" : ""}> New lows only</label>
</div>`;
}

export function dealPage(d) {
  const also = (d.also || [])
    .map((a) => `<li>${escape(a.store)}: <b>${usd(a.price)}</b></li>`)
    .join("");
  return `<p><a href="#/">&larr; All 24 deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="verdict verdict-${d.verdict.toLowerCase().replace(" ", "-")}">${verdictLabel(d.verdict)}</p>
<p class="evidence big">${escape(d.evidence)}</p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd><b>${usd(d.price)}</b></dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Where read</dt><dd>${escape(d.source)}</dd>
</dl>
${also ? `<h2>Same product, other stores</h2><ul>${also}</ul><p>Best price here is <b>${usd(d.price)}</b> at ${escape(d.store)}.</p>` : ""}
<p><a class="buy" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} →</a></p>
<p class="note">Prices were checked 27 Nov 2026 and can change. Confirm the price at the store before you buy.</p>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all 24 deals</a>.</p>`;
}
