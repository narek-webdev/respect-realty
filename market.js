import { values, covers, aliases, developers } from "./catalog.js";
export { developers } from "./catalog.js";
export const profiles = {
  opus: {
    developer: "arm-construct",
    summary:
      "Դրոյի փողոցում կառուցվող համալիրը ներառում է երեք մասնաշենք՝ մինչև 24 հարկով։ Մոտակայքում կան դպրոցներ, մանկապարտեզներ, խանութներ և այգի։",
    year: 2031,
  },
  firdus: { developer: "artcompany", address: "Տիգրան Մեծի պողոտա 11" },
  gyur: { developer: "artcompany", address: "Գյուրջյան 14/1" },
  antar: { developer: "artcompany", address: "Աղբյուր Սերոբի 44–48" },
};
export const plans = [
  {
    id: "opus-c1",
    project: "opus",
    img: "plan.png",
    rooms: 2,
    area: 47.65,
    living: 16.74,
  },
];
// The source shows one card. Neither its availability nor its building is confirmed.
export const units = [
  {
    id: "c1-02",
    code: "C1-02",
    project: "opus",
    plan: "opus-c1",
    building: null,
    floor: 1,
    price: 40000000,
    status: "unknown",
  },
];
const ok = (filter, actual) =>
  !filter || values(filter).includes(String(actual));
function locationMatches(p, f) {
  return !f.place || values(f.place).some((v) => covers(v, p.place));
}
function projectMatches(title, f) {
  return (
    !f.project ||
    values(f.project).some(
      (v) => (Object.hasOwn(aliases, v) ? aliases[v] : v) === title,
    )
  );
}
export function matches(p, f) {
  return (
    locationMatches(p, f) &&
    ok(f.rooms, p.rooms >= 5 ? "5+" : p.rooms) &&
    ["kind", "building", "condition", "baths", "fresh", "balcony"].every((k) =>
      ok(f[k], p[k]),
    ) &&
    (!f.min || p.price >= +f.min) &&
    (!f.max || p.price <= +f.max) &&
    (!f.area || p.area >= +f.area) &&
    (!f.areaMax || p.area <= +f.areaMax) &&
    (f.sold === "1" || p.status !== "sold")
  );
}
export function results(data, apartments, f) {
  const type = +f.type || 0,
    code = normalizeCode(f.code);
  if (code)
    return [...data, ...apartments].filter(
      (p) => p.id === code && (p.status !== "sold" || f.sold === "1"),
    );
  if (type) {
    const rows = data.filter(
      (p) =>
        p.type === type &&
        matches(p, f) &&
        ok(f.floor, p.floor) &&
        ok(f.floors, p.floors),
    );
    if (["price", "priceDesc", "area", "areaDesc"].includes(f.sort)) {
      const field = f.sort.startsWith("price") ? "price" : "area";
      rows.sort(
        (a, b) => (a[field] - b[field]) * (f.sort.endsWith("Desc") ? -1 : 1),
      );
    }
    return rows;
  }
  const projects = data.filter(
    (p) =>
      !p.type &&
      ok(f.developer, developers.find((d) => d.id === p.developer)?.title) &&
      ok(f.year, p.year) &&
      locationMatches(p, f) &&
      projectMatches(p.title, f),
  );
  const subset = apartments.filter(
    (p) => projects.some((t) => t.id === p.project) && matches(p, f),
  );
  if (f.view === "units") return subset;
  return projects.filter(
    (p) =>
      !(f.rooms || f.min || f.max || f.area || f.areaMax || f.kind) ||
      subset.some((u) => u.project === p.id),
  );
}

export function normalizeCode(value = "") {
  return value
    .trim()
    .replace(/^#\s*/, "")
    .replace(/[‐‑–—−]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .toLowerCase();
}

export function cleanFilters(raw, catalog) {
  const type = [1, 2].includes(+raw.type) ? +raw.type : 0;
  const code = normalizeCode(raw.code);
  if (code) {
    const item = catalog.find((p) => p.id === code);
    return {
      type: item?.type ?? type,
      code,
      ...(item?.code ? { view: "units" } : {}),
      ...(raw.sold === "1" ? { sold: "1" } : {}),
    };
  }
  const out = { type };
  if (type && ["price", "priceDesc", "area", "areaDesc"].includes(raw.sort))
    out.sort = raw.sort;
  if (!type) {
    for (const k of ["developer", "year"]) if (raw[k]) out[k] = raw[k];
  }
  if (type) {
    for (const k of ["floor", "floors"]) if (raw[k]) out[k] = raw[k];
  }
  for (const key of [
    "place",
    "rooms",
    "kind",
    "area",
    "areaMax",
    "min",
    "max",
    ...(type ? ["building", "condition", "baths", "fresh", "balcony"] : []),
  ])
    if (raw[key]) out[key] = raw[key];
  if (!type) {
    if (raw.project) out.project = raw.project;
    if (raw.view === "units") out.view = "units";
    if (raw.sold === "1") out.sold = "1";
  }
  return out;
}

export function schedule(loan, rate, years, declining = false) {
  const n = years * 12,
    r = rate / 1200;
  if (
    !(
      loan > 0 &&
      loan <= 1e14 &&
      rate >= 0 &&
      rate <= 100 &&
      Number.isInteger(years) &&
      years >= 1 &&
      years <= 50
    )
  )
    throw new RangeError("Invalid loan");
  // Stable even when the fixed instalment is nearly all interest.
  const first = r ? (loan * r) / Math.expm1(n * Math.log1p(r)) : loan / n;
  let balance = loan,
    interest = 0;
  const rows = Array.from({ length: n }, (_, index) => {
    const fee = balance * r;
    const principal =
      index === n - 1
        ? balance
        : declining
          ? loan / n
          : first * Math.exp(index * Math.log1p(r));
    interest += fee;
    balance = Math.max(0, balance - principal);
    return {
      month: index + 1,
      principal,
      fee,
      payment: principal + fee,
      balance,
    };
  });
  return { rows, interest, total: loan + interest };
}
