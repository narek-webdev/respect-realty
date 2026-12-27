// Synthetic event summaries only. Day numbers are UTC calendar labels for Yerevan.
const DAY = 86400000;
export const calendarDay = (now = Date.now()) =>
  Math.floor((now + 4 * 3600000) / DAY);
export const formatDay = (day, full = false) => {
  const [y, m, d] = new Date(day * DAY).toISOString().slice(0, 10).split("-");
  return d + "." + m + (full ? "." + y : "");
};
function generator(seed) {
  let value = seed >>> 0;
  return (limit) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor((value / 4294967296) * limit);
  };
}
export const searches = [
  ["Նորակառույցներ · Կենտրոն", { type: 0, place: "Կենտրոն" }],
  ["Վաճառք · Ավան", { type: 1, place: "Ավան" }],
  ["Վարձակալություն · Արաբկիր", { type: 2, place: "Արաբկիր" }],
  ["Նորակառույցներ · 2 սենյակ", { type: 0, view: "units", rooms: "2" }],
  ["Վարձակալություն · Կենտրոն", { type: 2, place: "Կենտրոն" }],
  ["Վաճառք · 4 սենյակ", { type: 1, rooms: "4" }],
  ["Նորակառույցներ · Աջափնյակ", { type: 0, place: "Աջափնյակ" }],
  ["Գույքի կոդ · C1-02", { type: 0, code: "c1-02" }],
];
const sum = (rows, key) => rows.reduce((s, r) => s + r[key], 0);
const listingFields = ["views", "adds", "removes", "calls", "leads"];
function dayStats(day, catalog, queries) {
  const random = generator(Math.imul(day, 2246822519));
  const visits = 150 + random(91) + [5, 30, 10, 35, 70, 50, 20][day % 7];
  // Repeat visitors use a shared synthetic ID pool. Others occur on just one date.
  const visitors = Array.from({ length: Math.floor(visits * 0.76) }, (_, i) =>
    i % 4 === 0 ? random(550) : day * 1000 + i,
  );
  const listings = catalog.map((p, i) => {
    const views = Math.floor(
      visits *
        (0.17 + random(24) / 100) *
        [1.62, 0.98, 0.8, 0.57, 1.4, 1.1, 1.15][i % 7],
    );
    return {
      id: p.id,
      views,
      adds: Math.floor((views * (2 + random(9))) / 100),
      removes: random(3),
      calls: random(Math.ceil(views / 12)),
      leads: random(Math.ceil(views / 28)),
    };
  });
  const counts = queries.map(
    (q, i) => Math.floor((visits * (i < 4 ? 7 : 1)) / 100) + random(9),
  );
  return {
    day,
    visits,
    visitors,
    unique: new Set(visitors).size,
    listings,
    counts,
    searches: counts.reduce((a, b) => a + b, 0),
    empty: counts.reduce((a, b, i) => a + (queries[i].matches ? 0 : b), 0),
    ...Object.fromEntries(listingFields.map((k) => [k, sum(listings, k)])),
  };
}
export function report(days, catalog, queries, end = calendarDay() - 1) {
  if (![7, 30, 90].includes(days)) throw RangeError("Unsupported period");
  const daily = Array.from({ length: days }, (_, i) =>
    dayStats(end - days + i + 1, catalog, queries),
  );
  const totals = { unique: new Set(daily.flatMap((row) => row.visitors)).size };
  for (const k of ["visits", "searches", "empty", ...listingFields])
    totals[k] = sum(daily, k);
  const listings = catalog.map((p, i) => ({
    ...p,
    ...Object.fromEntries(
      listingFields.map((k) => [
        k,
        sum(
          daily.map((row) => row.listings[i]),
          k,
        ),
      ]),
    ),
  }));
  const terms = queries.map((q, i) => ({
    ...q,
    count: daily.reduce((a, r) => a + r.counts[i], 0),
  }));
  return { daily, totals, listings, terms, start: end - days + 1, end };
}
