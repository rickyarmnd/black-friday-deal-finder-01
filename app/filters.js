// Filter and sort logic for the deal list. Pure functions: given the deals
// and the control values, they return the deals to show, in order.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdictRank(d) {
  return { "NEW LOW": 3, STRONG: 2, GOOD: 1, ROUTINE: 0 }[d.verdict] ?? 0;
}

export function filterDeals(deals, opts) {
  const q = (opts.query || "").trim().toLowerCase();
  return deals.filter((d) => {
    if (opts.category && opts.category !== "All" && d.category !== opts.category) return false;
    if (opts.store && opts.store !== "All" && d.store !== opts.store) return false;
    if (opts.minOff && percentOff(d) < opts.minOff) return false;
    if (opts.newLowsOnly && d.verdict !== "NEW LOW") return false;
    if (q && `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "discount") list.sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
  else if (sort === "saved") list.sort((a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a));
  else if (sort === "price") list.sort((a, b) => a.price - b.price);
  else if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  else list.sort((a, b) => verdictRank(b) - verdictRank(a) || percentOff(b) - percentOff(a) || saved(b) - saved(a));
  return list;
}

export function applyFilters(deals, opts) {
  return sortDeals(filterDeals(deals, opts), opts.sort || "best");
}

export function categories(deals) {
  return ["All", ...new Set(deals.map((d) => d.category))];
}

export function stores(deals) {
  return ["All", ...new Set(deals.map((d) => d.store))];
}
