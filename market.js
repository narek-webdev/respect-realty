export const developers = [
  { id: "arm-construct", title: "ARM Construct" },
  { id: "artcompany", title: "ARTCOMPANY" },
];
export const profiles = {
  opus: {
    developer: "arm-construct",
    summary:
      "Դրոյի փողոցում կառուցվող համալիրը ներառում է երեք մասնաշենք՝ մինչև 24 հարկով։ Մոտակայքում կան դպրոցներ, մանկապարտեզներ, խանութներ և այգի։",
    year: 2031,
  },
  firdus: { developer: "artcompany", address: "Տիգրան Մեծի պողոտա 11" },
  gyur: { developer: "artcompany", address: "Գյուրջյան 14/1" },
  antar: { developer: "artcompany" },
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
export function matches(p, f) {
  return (
    (!f.place || f.place === p.place) &&
    (!f.rooms || +f.rooms === p.rooms) &&
    (!f.max || p.price <= +f.max) &&
    (!f.area || p.area >= +f.area) &&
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
  if (type) return data.filter((p) => p.type === type && matches(p, f));
  const subset = apartments.filter(
    (p) =>
      matches(p, f) &&
      (!f.project ||
        data.some((t) => t.id === p.project && t.title === f.project)),
  );
  if (f.view === "units") return subset;
  return data.filter(
    (p) =>
      !p.type &&
      (!f.project || p.title === f.project) &&
      (!f.place || p.place === f.place) &&
      (!(f.max || f.rooms || f.area) || subset.some((u) => u.project === p.id)),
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
  for (const key of ["place", "rooms", "area", "max"])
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
