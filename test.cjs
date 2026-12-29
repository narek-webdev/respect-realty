const { buildSync } = require("esbuild"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const src = fs
  .readFileSync("src.jsx", "utf8")
  .split("createRoot(document.getElementById")[0];
const code = buildSync({
  stdin: {
    contents:
      src + "\nexport {App,results,apartments,data,demoQueries,demoCatalog};",
    loader: "jsx",
    resolveDir: __dirname,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  packages: "external",
}).outputFiles[0].text;
const mod = { exports: {} };
new Function("module", "require", code)(mod, require);
const { App, results, apartments, data } = mod.exports;
const renderShell = (hash) => {
  global.location = { hash };
  return require("react-dom/server").renderToStaticMarkup(
    require("react").createElement(App),
  );
};
const html = (hash) => renderShell(hash).split("<main>")[1].split("</main>")[0];
const cases = {
  "#request?service=contact": "Հաղորդագրություն",
  "#request?service=renovation": "Ցանկալի աշխատանքներ",
  "#request": "Փնտրում եմ",
  "#request?property=s101": "97 000 $",
  "#list?type=1": "#item/s101",
  "#list?type=2": "#item/636",
  "#calc": "Հիփոթեքային հաշվիչ",
  "#calc/2791": "225 000",

  "#recent": "Վերջերս դիտված գույքեր",
  "#map?type=0": "Որոնել այս հատվածում",
  "#home": "Նորակառույցներ",
  "#developers": "#developer/arm-construct",
  "#developer/arm-construct": "#item/opus",
  "#developer/artcompany": "#item/gyur",
  "#list?type=0": "#item/firdus",
  "#item/opus": "#apartment/c1-02",
  "#item/antar": "Ճշտել տարբերակները",
  "#apartment/c1-02": "#calc/c1-02",
  "#plan/opus-c1": "#apartment/c1-02",
  "#calc/c1-02": "40 000 000",
  "#calc/opus": "40 000 000",
  "#list?type=0&view=units": "#apartment/c1-02",
  "#list?type=0&code=C1-02": "#apartment/c1-02",
  "#list?type=1&code=S101": "#item/s101",
  "#item/636": "900 $",
  "#item/2791": "75 մ²",
  "#contact": "tel:+37443184000",
  "#about": "#contact",
  "#renovation": "Քննարկել",
  "#submit-property": "Գործարք",
  "#bad": "404",
  "#item/missing": "404",
  "#saved": "Դեռ գույք",
  "#list?view=units&project=OPUS+Residences&max=1": "#item/opus",
};
for (const [hash, match] of Object.entries(cases)) {
  const page = html(hash);
  assert.ok(page.includes(match), hash + " expected " + match);
  for (const [, path] of page.matchAll(/src="(img\/[^"]+)"/g))
    assert.ok(fs.existsSync("dist/" + path), path);
}
const sample = [
  ...apartments,
  { ...apartments[0], id: "test", status: "sold" },
];
for (const [f, expected] of [
  [{ view: "units" }, ["c1-02"]],
  [{ view: "units", sold: "1" }, ["c1-02", "test"]],
  [{ project: "Անտառ", view: "units" }, []],
  [{ max: 39999999 }, []],
  [{ max: 40000000, rooms: 2, area: 47.65 }, ["opus"]],
  [{ area: 48 }, []],
  [{ type: 2, code: "636" }, ["636"]],
  [{ type: 1, floor: "3", floors: "14" }, ["s101"]],
])
  assert.deepEqual(
    results(data, sample, f).map((p) => p.id),
    expected,
  );
console.log(Object.keys(cases).length + " rendered routes and 8 search cases passed");

const market = {};
new Function(
  "exports",
  "module",
  buildSync({
    entryPoints: ["market.js"],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
  }).outputFiles[0].text,
)({}, market);
const { schedule, cleanFilters } = market.exports;
const all = [...data, ...apartments];
assert.deepEqual(cleanFilters({ type: 2, code: " #C1 – 02 ", max: "1" }, all), {
  type: 0,
  code: "c1-02",
  view: "units",
});
assert.deepEqual(cleanFilters({ type: 0, code: " 636 " }, all), {
  type: 2,
  code: "636",
});
assert.deepEqual(
  cleanFilters({ type: 2, view: "units", project: "OPUS", max: "900" }, all),
  { type: 2, max: "900" },
);
assert.ok(html("#list?type=1&max=222").includes("Հանել գնի սահմանը"));
assert.ok(html("#list?code=%23C1-02").includes("#apartment/c1-02"));
assert.ok(html("#list?code=unknown").includes("Համապատասխան արդյունք չկա"));
for (const path of [
  "item/opus",
  "item/2791",
  "item/636",
  "apartment/c1-02",
  "contact",
]) {
  const view = html("#" + path);
  assert.ok(
    view.includes("google.com/maps/search/") &&
      view.includes("yandex.com/maps/") &&
      view.includes("Yandex Maps") &&
      view.includes("Google Maps") &&
      (view.match(/<iframe/g) || []).length === 2,
  );
}
for (const path of ["calc", "calc/2791", "calc/c1-02"]) {
  const view = html("#" + path);
  assert.equal((view.match(/scope="row"/g) || []).length, 120);
  assert.ok(view.includes("Պահել PDF"));
}
assert.ok(html("#calc/636").includes("404"));
assert.equal(schedule(1200, 0, 1).rows[0].payment, 100);
assert.ok(
  Math.abs(schedule(100000, 6, 30).rows[0].payment - 599.550525) < 0.00001,
);
for (const years of [1, 10, 30, 50])
  for (const rate of [0, 0.01, 12, 100])
    for (const mode of [false, true]) {
      const loan = 40000000;
      const { rows, total, interest } = schedule(loan, rate, years, mode);
      assert.equal(rows.length, years * 12);
      assert.equal(rows.at(-1).balance, 0);
      assert.ok(
        Math.abs(rows.reduce((s, v) => s + v.principal, 0) - loan) < 0.001,
      );
      assert.ok(
        Math.abs(rows.reduce((s, v) => s + v.payment, 0) - total) < 0.001,
      );
      if (mode)
        assert.ok(
          Math.abs(interest - (loan * (rate / 1200) * (rows.length + 1)) / 2) <
            0.001,
        );
      rows.forEach((v, i) => {
        assert.ok(v.principal >= 0 && v.fee >= 0 && v.balance >= 0);
        if (i) assert.ok(rows[i - 1].balance >= v.balance);
        if (!mode) assert.ok(Math.abs(rows[0].payment - v.payment) < 0.001);
      });
    }
for (const args of [
  [0, 5, 1],
  [100, -1, 1],
  [100, 10, 1.5],
  [100, 10, 51],
])
  assert.throws(() => schedule(...args), RangeError);
console.log(
  "14 additional route/filter checks, 32 schedules, 2 reference payments and 4 invalid loan cases passed",
);

const preferences = {};
global.localStorage = { getItem: (key) => preferences[key] ?? null };
const visible = (page) => page.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
let renders = 0;
for (const language of ["hy", "en", "ru"]) {
  preferences.respectLanguage = language;
  for (const currency of ["original", "AMD", "USD"]) {
    preferences.respectCurrency = currency;
    for (const path of [
      ...Object.keys(cases),
      ...data.map((p) => "#item/" + p.id),
      ...market.exports.developers.map((d) => "#developer/" + d.id),
      "#item/firdus",
      "#item/gyur",
      "#list?type=0&place=Կենտրոն",
      "#list?type=2&max=10",
      "#list?type=0&project=Անտառ",
    ]) {
      const shell = renderShell(path);
      assert.ok(!shell.includes("<select"), path);
      const header = shell.split("</header>")[0];
      assert.equal((header.match(/role="combobox"/g) || []).length, 2);
      assert.ok(header.includes('class="rrFlag"'));
      assert.ok(
        header.includes('data-field="language" data-value="' + language + '"'),
      );
      assert.ok(
        header.includes('data-field="currency" data-value="' + currency + '"'),
      );
      const page = shell.split("<main>")[1].split("</main>")[0];
      const body = visible(page);
      if (language !== "hy") {
        const leak = body.match(/.{0,25}[Ա-ֆ].{0,35}/g);
        assert.ok(!leak, language + " " + path + " " + leak);
      }
      if (path.startsWith("#calc/") && currency !== "original") {
        assert.equal((page.match(/scope="row"/g) || []).length, 120);
        assert.ok(page.includes("360.04"));
      }
      if (path === "#item/2791" && currency === "AMD")
        assert.match(body, /81[ ,]009[ ,]000 ֏/);
      if (path === "#item/636" && currency === "AMD")
        assert.match(body, /324[ ,]036 ֏/);
      if (path === "#apartment/c1-02" && currency === "USD")
        assert.ok(body.includes("$"));
      renders++;
    }
  }
}
preferences.respectLanguage = "constructor";
preferences.respectCurrency = "EUR";
assert.ok(html("#item/636").includes("900 $"));
console.log(
  renders + " localized renders passed, including price and payment checks",
);

const { demoQueries, demoCatalog } = mod.exports;
const { report, calendarDay, formatDay } = require("./analytics.js");
const end = calendarDay(Date.parse("2026-12-27T20:01:00Z")) - 1;
assert.equal(formatDay(end, true), "27.12.2026");
assert.equal(demoCatalog.length, 82);
assert.ok(demoQueries.some((q) => q.matches === 0));
assert.ok(demoQueries.some((q) => q.matches > 0));
for (const q of demoQueries) {
  const page = html(q.link);
  assert.equal(page.includes("Համապատասխան արդյունք չկա"), !q.matches);
}
for (const days of [7, 30, 90]) {
  const a = report(days, demoCatalog, demoQueries, end);
  const b = report(days, demoCatalog, demoQueries, end - days);
  assert.equal(a.start, b.end + 1);
  assert.equal(a.daily.length, days);
  assert.equal(
    a.totals.unique,
    new Set(a.daily.flatMap((x) => x.visitors)).size,
  );
  assert.ok(a.totals.unique < a.daily.reduce((s, x) => s + x.unique, 0));
  assert.ok(a.totals.unique < a.totals.visits);
  for (const field of ["views", "leads", "calls", "adds", "removes"]) {
    assert.equal(
      a.totals[field],
      a.listings.reduce((s, x) => s + x[field], 0),
    );
  }
  assert.equal(
    a.totals.searches,
    a.terms.reduce((s, q) => s + q.count, 0),
  );
  assert.equal(
    a.totals.empty,
    a.terms.filter((q) => !q.matches).reduce((s, q) => s + q.count, 0),
  );
  assert.deepEqual(
    a.daily.slice(-7),
    report(7, demoCatalog, demoQueries, end).daily,
  );
}
assert.throws(() => report(1, demoCatalog, demoQueries), RangeError);
assert.ok(!html("#home").includes("#admin"));
assert.ok(html("#admin/missing").includes("404"));
console.log(
  "Analytics: Yerevan day boundary, 8 searches, 3 comparison windows, deduplication, totals and routing passed",
);
const { choices, rangeError, choose } = require("./catalog.js");
const list = (f) =>
  results(data, apartments, cleanFilters(f, all)).map((p) => p.id);
assert.equal(market.exports.developers.length, 6);
assert.equal(data.filter((p) => !p.type).length, 13);
for (const dev of market.exports.developers) {
  assert.ok(fs.existsSync("dist/img/" + dev.logo));
  assert.ok(html("#developer/" + dev.id).includes(dev.title));
}
for (const p of data) {
  assert.ok(fs.existsSync("dist/img/" + p.img));
  assert.ok(html("#item/" + p.id).includes(p.title));
}
assert.equal(choices.kind.length, 6);
assert.equal(choices.condition.length, 10);
assert.equal(choices.building.length, 7);
assert.equal(choices.place.length, 53);
assert.equal(choices.project.length, 32);
assert.equal(list({ type: 1 }).length, 38);
assert.equal(list({ type: 2 }).length, 30);
assert.equal(list({ type: 1, sort: "price" })[0], "s126");
assert.equal(list({ type: 2, sort: "areaDesc" })[0], "r119");
assert.deepEqual(
  list({
    type: 1,
    place: "Արաբկիր|Ավան",
    kind: "Բնակարան",
    building: "Մոնոլիտ",
    fresh: "Ոչ",
    rooms: "2|3",
    min: "97000",
    max: "97000",
    area: "59",
    areaMax: "59",
    baths: "1",
  }),
  ["s101"],
);
assert.deepEqual(list({ type: 0, developer: "ARM Construct", year: "2031" }), [
  "opus",
  "address",
]);
for (const type of [1, 2]) {
  const catalog = html("#list?type=" + type);
  const listings = data.filter((p) => p.type === type);
  const cards = catalog
    .split('<article class="listingCard">')
    .slice(1)
    .map((part) => part.split("</article>")[0]);
  assert.equal(cards.length, listings.length);
  for (const p of listings) {
    const card = cards.find((item) =>
      item.includes('href="#item/' + p.id + '"'),
    );
    assert.ok(card, p.id);
    assert.ok(card.includes("ID " + p.id));
    assert.equal(card.includes('class="rentNote"'), type === 2);
    const facts = card.split('class="listingFacts">')[1].split("</div>")[0];
    assert.equal(facts.match(/<svg/g)?.length, 3);
    assert.ok(
      facts.includes(p.rooms + " սենյակ") && facts.includes(p.area + " մ²"),
    );
    assert.ok(
      facts.includes(
        (p.floor == null ? "—" : p.floor + "/" + p.floors) + " հարկ",
      ),
    );
  }
}
assert.ok(!html("#list?type=1").includes("#item/2791"));
assert.equal(new Set(data.map((x) => x.id)).size, data.length);
assert.deepEqual(
  list({
    type: 2,
    fresh: "Ոչ",
    building: "Քարե",
    rooms: "2",
    max: "900",
    min: "900",
    baths: "1",
  }),
  ["636"],
);
assert.deepEqual(list({ type: 0, place: "Տավուշ" }), ["dilijan"]);
assert.deepEqual(list({ project: "Tichina 5|Fuchik" }), ["tichina", "fuchik"]);
assert.deepEqual(
  list({
    type: 0,
    view: "units",
    kind: "Բնակարան",
    area: "47.65",
    areaMax: "47.65",
    min: "40000000",
  }),
  ["c1-02"],
);
assert.deepEqual(list({ type: 1, code: "636", rooms: "5+", min: "9999999" }), [
  "636",
]);
for (const f of [
  { min: "355001" },
  { areaMax: "29.99" },
  { baths: "11" },
  { rooms: "5+" },
  { fresh: "Այո" },
  { balcony: "Ոչ" },
  { condition: "Դիզայներական" },
  { kind: "Թաունհաուս" },
  { building: "Փայտե" },
])
  assert.deepEqual(list({ type: 1, ...f }), []);
assert.equal(choose("Երևան", "place", "Ավան"), "Ավան");
assert.equal(choose("Ավան|Արաբկիր", "place", "Երևան"), "Երևան");
assert.equal(choose("Ավան|Արաբկիր", "place", "Ավան"), "Արաբկիր");
assert.ok(rangeError({ area: "55", areaMax: "54" }));
assert.ok(rangeError({ min: "11", max: "10" }));
assert.ok(rangeError({ min: "-1" }));
assert.equal(rangeError({ min: "11", max: "11" }), "");
assert.equal(rangeError({ code: "2791", min: "99999", max: "1" }), "");
console.log(
  "Directory, image files, filters, location hierarchy, boundaries and invalid ranges passed",
);

const renovation = html("#renovation");
assert.ok(renovation.includes("Նորոգման կարևորագույն սկզբունքները"));
assert.equal((renovation.match(/class="renoDot"/g) || []).length, 4);
assert.ok(!html("#home").includes("#compare"));
assert.ok(html("#home").includes("projectStrip"));
assert.ok(html("#home").includes('class="slideCaption"'));
assert.ok(html("#list?type=1&rooms=2").includes('data-active="true"'));
assert.ok(html("#item/s101").includes('class="listingFacts detailFacts"'));
for (const type of [0, 1, 2]) {
  const view = html("#map?type=" + type);
  assert.equal(
    (view.match(/class="mapThumb"/g) || []).length,
    data.filter((p) => p.type === type).length,
  );
  assert.ok(!view.includes("img/undefined"));
}
const services = html("#home")
  .split('class="serviceGrid"')[1]
  .split("</section>")[0];
assert.equal((services.match(/<article/g) || []).length, 4);
for (const link of [
  "#list?type=1",
  "#renovation",
  "#list?type=2",
  "https://www.instagram.com/respect_cleaning_services",
])
  assert.ok(services.includes('href="' + link + '"'), link);
assert.ok(
  html("#renovation").includes(
    "https://www.instagram.com/respect_construction",
  ),
);

const { clusterPins } = require("./clusters.js");
assert.deepEqual(
  clusterPins([
    { x: 0, y: 0 },
    { x: 1, y: 2 },
    { x: 43, y: 1 },
    { x: 43, y: 1 },
  ]),
  [
    [0, 1],
    [2, 3],
  ],
);
assert.deepEqual(clusterPins([]), []);
assert.equal(list({ type: 1, building: "Քարե" }).length, 6);
assert.equal(list({ type: 1, min: "225001" }).length, 6);
const snapshot = require("./listings.json");
assert.equal(new Set(snapshot.map((row) => row.source)).size, 68);
assert.equal(snapshot.flatMap((row) => row.pics).length, 179);
for (const row of snapshot) {
  assert.ok(row.source.startsWith("https://respectrealty.am/properties/"));
  assert.equal(row.img, row.pics[0]);
  for (const file of row.pics)
    assert.equal(
      fs.readFileSync("dist/img/" + file).toString("ascii", 8, 12),
      "WEBP",
    );
}
assert.ok(html("#list?view=units&sold=1").includes("DEMO-03"));
assert.ok(!html("#list?view=units").includes("DEMO-03"));
for (const suffix of [
  "property=s101",
  "service=contact",
  "service=renovation",
]) {
  const form = html("#request?" + suffix);
  assert.match(form, /class="briefForm"/);
  assert.doesNotMatch(form, /data-field="(intent|region|deal)"/);
  assert.equal(
    /<textarea[^>]*required/.test(form),
    suffix === "service=contact",
  );
  assert.equal(form.includes('name="area"'), suffix === "service=renovation");
}
assert.match(html("#request"), /data-field="intent"/);
assert.match(html("#item/s101"), /class="photoGridButton"/);
assert.ok(html("#request?property=636").includes("900 $"));
assert.ok(html("#request?service=renovation").includes("Վերանորոգման հայտ"));
console.log(
  "68 source records, 179 photos, request context, demo statuses and marker grouping passed",
);
