// Run only against the built preview on the CI runner.
const { chromium, firefox, webkit } = require("playwright"),
  fs = require("node:fs");
const url = "http://127.0.0.1:4187/",
  summary = [],
  fail = [];
const routes = [
  "home",
  "request",
  "request?property=s101",
  "request?service=contact",
  "request?service=renovation",
  "item/s101",
  "item/r119",
  "list?type=1&sort=areaDesc",
  "developers",
  ...[
    "arm-construct",
    "cbs",
    "arcada",
    "art-residence",
    "artcompany",
    "founder",
  ].map((id) => "developer/" + id),
  ...[
    "opus",
    "firdus",
    "gyur",
    "antar",
    "address",
    "malkhasyants",
    "ardy",
    "shunch",
    "neo",
    "dilijan",
    "tichina",
    "millennium",
    "fuchik",
    "636",
    "2791",
  ].map((id) => "item/" + id),
  "apartment/c1-02",
  "plan/opus-c1",
  "list?type=0",
  "list?type=0&view=units",
  "list?type=1",
  "list?type=2",
  "list?code=missing",
  "saved",
  "recent",
  "map?type=0",
  "map?type=1",
  "map?type=2",
  "contact",
  "about",
  "renovation",
  "submit-property",
  "calc",
  "calc/opus",
  "calc/c1-02",
  "calc/2791",
  "bad",
  "admin",
];
function layoutAudit() {
  const issues = [];
  const seen = new Set();
  const record = (text) => {
    if (!seen.has(text)) {
      issues.push(text);
      seen.add(text);
    }
  };
  const all = (s) => Array.from(document.querySelectorAll(s));
  const bounds = (el) => el.getBoundingClientRect();
  const name = (el) =>
    el.tagName +
    "." +
    el.className +
    " " +
    (el.innerText || "").slice(0, 25).replace(/\s+/g, " ");
  if (
    document.documentElement.scrollWidth > innerWidth + 1 ||
    document.querySelector("main").scrollWidth > innerWidth + 1
  )
    record("horizontal overflow");
  if (all("select").length) record("native dropdown remains");
  for (const trigger of all(".preferences .rrChoice")) {
    const center = bounds(trigger).top + bounds(trigger).height / 2;
    for (const child of trigger.children) {
      const r = bounds(child);
      if (r.width && Math.abs(r.top + r.height / 2 - center) > 1)
        record("header choice not centered");
    }
  }
  for (const popup of all(".rrMenu")) {
    const r = bounds(popup);
    if (
      r.left < 0 ||
      r.top < 0 ||
      r.right > innerWidth + 1 ||
      r.bottom > innerHeight + 1
    )
      record("offscreen dropdown");
  }
  for (const pair of all(
    ".projectDatum, .slideCaption span, .listingMeta, .footContact a, .ad-dates small",
  )) {
    const icon = pair.querySelector("svg");
    if (!icon || !pair.offsetWidth) continue;
    const box = bounds(pair),
      svg = bounds(icon);
    if (Math.abs(box.top + box.height / 2 - svg.top - svg.height / 2) > 1)
      record("icon not centered " + name(pair));
  }
  for (const row of all(".projectPartners")) {
    const icons = Array.from(row.querySelectorAll("svg"), bounds);
    if (
      icons.length === 2 &&
      row.offsetHeight < 30 &&
      Math.abs(icons[0].top - icons[1].top) > 1
    )
      record("project developer and year not aligned");
  }
  const markets = all(".marketPair > section");
  if (document.querySelector(".homeSections")) {
    if (markets.length !== 2) record("missing home market");
    else {
      const [sale, rent] = Array.from(markets, bounds);
      if (rent.top - sale.bottom < 47)
        record("home markets must stack with spacing");
      if (
        Math.abs(
          sale.width - bounds(document.querySelector(".marketPair")).width,
        ) > 1
      )
        record("home market narrower than container");
    }
  }
  if (all("main h1").length !== 1) record("missing or duplicate title");
  if (document.querySelector('a[href="#compare"],.compareBtn'))
    record("obsolete action");
  for (const el of all(
    "h1,h2,h3,button,footer a,.cardTitle,.copy,.shelfLinks a,.phoneDock a,.info a,.serviceLink,.marketPair section,.controls,.ad-wrap,.bar,.foot,.shortcuts,.devs a,.fields,.filterBody,.ranges,.filterBottom,dialog[open],.menu,.grid:not(.group .grid),.principles article,.serviceGrid article,.price,.mapHead,.switchRow,.seg,.seg a,.facts,.methods,.inventoryRow,.renoIntro,.row,.tabs,.mobileMarket,.pickOptions,.ad-kpis,.ad-intro",
  )) {
    if (
      !el.clientWidth ||
      el.closest(".leaflet-container,.projectStrip,.ad-scroll,.scrollTable")
    )
      continue;
    if (el.scrollWidth > el.clientWidth + 3)
      record("wide " + name(el) + " " + el.scrollWidth + "/" + el.clientWidth);
    if (el.matches("button,h1,h2,h3") && el.scrollHeight > el.clientHeight + 4)
      record("tall " + name(el));
  }
  for (const el of all(
    "header .bar>*,.phoneDock>*,.serviceGrid,.voices>div,.marketPair section,dialog[open],.ad-top .ad-wrap>*",
  )) {
    const r = bounds(el);
    if (r.width && (r.left < -1 || r.right > innerWidth + 1))
      record("out of frame " + name(el));
  }
  // Cards in swipeable rows must fit inside the visible track at every snap point.
  for (const track of all(".serviceGrid,.voices>div")) {
    const swipe = getComputedStyle(track).overflowX === "auto";
    for (const card of track.querySelectorAll("article")) {
      const r = bounds(card);
      if (
        swipe
          ? r.width > track.clientWidth + 1 ||
            getComputedStyle(card).scrollSnapAlign === "none"
          : r.left < -1 || r.right > innerWidth + 1
      )
        record("unreachable card " + name(card));
    }
  }
  for (const group of all(
    ".listingPrice,.listingFacts,.bar,.tools,.tabs,.controls,.phoneDock,.serviceGrid,.marketPair,.newHead,.foot,.principles,.fields,.ranges,.shortcuts,.switchRow,.ad-kpis,.ad-plots,.ad-tabs,.filterBottom>div,.railTop,.renoActions,.seg,.menu",
  )) {
    const els = Array.from(group.children).filter(
      (e) => e.offsetWidth && getComputedStyle(e).position !== "absolute",
    );
    els.forEach((el, i) => {
      const a = bounds(el);
      for (const other of els.slice(i + 1)) {
        const b = bounds(other);
        if (
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
        )
          record("overlap " + group.className);
      }
    });
  }
  for (const [selector, parts] of [
    [".serviceGrid article", ["svg", "h3", "p", "a"]],
    [".marketPair section", [".thumb", "h3"]],
    [".grid > .listingCard", [".thumb", ".listingPrice", ".listingAddress"]],
    [".fields label", ["input:not([type=hidden]),.rrChoice"]],
    [".ranges label", ["input"]],
    [".page .grid>article:not(.ucard)", [".thumb", "h3", ".copy div"]],
  ]) {
    const rows = new Map();
    for (const card of all(selector)) {
      if (!card.offsetWidth) continue;
      const key = Math.round(bounds(card).top);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(card);
    }
    for (const row of rows.values())
      if (row.length > 1)
        for (const part of parts) {
          const positions = row
            .map((card) => card.querySelector(part))
            .filter(Boolean)
            .map((el) => bounds(el).top);
          if (Math.max(...positions) - Math.min(...positions) > 2)
            record("alignment " + selector + " " + part);
        }
  }
  return issues;
}
async function check(engine) {
  const browser = await engine.launch();
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => fail.push(engine.name() + ": " + e.message));
  page.setDefaultTimeout(6000);
  let count = 0;
  try {
    await page.route(
      /^https?:\/\/(maps\.google\.com|yandex\.com|tile\.openstreetmap\.org)\//,
      (r) => r.fulfill({ contentType: "text/html", body: "<p>offline</p>" }),
    );
    await page.goto(url);
    const findings = new Map();
    const checkPage = async (label) => {
      const issues = await page.evaluate(layoutAudit);
      for (const issue of issues) {
        const key = issue.replace(/ \d+\/\d+$/, "");
        if (!findings.has(key)) findings.set(key, label + " " + issue);
      }
    };
    for (const lang of engine === chromium ? ["en", "ru", "hy"] : ["hy"]) {
      await page.goto(url + "#home");
      await page.locator('.preferences [data-field="language"]').click();
      await page.locator('.rrMenu [data-value="' + lang + '"]').click();
      await page.waitForFunction(
        (l) => document.documentElement.lang === l,
        lang,
      );
      for (const width of lang === "hy"
        ? [320, 390, 768, 1024, 1440]
        : [320, 768, 1440]) {
        await page.goto("about:blank");
        await page.setViewportSize({ width, height: 850 });
        for (const path of routes) {
          if (path === "admin" && lang !== "hy") continue;
          await page.goto(url + "#" + path);
          await page
            .locator(
              path === "admin" ? ".ad h1" : '[data-page="' + path + '"] h1',
            )
            .first()
            .waitFor({ state: "attached" });
          if (path.startsWith("map?"))
            await page
              .locator(".numberPin")
              .first()
              .waitFor({ state: "attached" });
          const label = lang + " " + width + " " + path;
          await checkPage(label);
          const title = await page.locator("main h1").first().innerText();
          if ((path === "bad") !== title.startsWith("404"))
            fail.push(label + " unexpected title " + title);
          if (path === "admin") {
            for (const b of await page.locator(".ad-tabs button").all()) {
              await b.click();
              await checkPage(label + " tab");
            }
          }
          count++;
        }
      }
      await page.goto(url + "#home");
      for (const width of engine === chromium
        ? [320, 375, 580, 581, 650, 651, 820, 821, 1100, 1101, 1131, 1271, 1440]
        : [320, 651, 1101]) {
        await page.setViewportSize({
          width,
          height: width === 651 ? 375 : 795,
        });
        await checkPage(lang + " " + width + " breakpoint");
        for (const kind of ["language", "currency"]) {
          const button = page.locator(
            '.preferences [data-field="' + kind + '"]',
          );
          await button.click();
          await page.locator(".rrMenu").waitFor();
          await checkPage(lang + " " + width + " " + kind);
          await button.press("Escape");
          await page.locator(".rrMenu").waitFor({ state: "hidden" });
        }
        for (const selector of [
          ".tools>button:last-child",
          ".searchbox .extra",
        ]) {
          await page.locator(selector).click();
          await page.locator("dialog[open]").waitFor();
          await checkPage(lang + " " + width + " " + selector);
          await page.keyboard.press("Escape");
          await page.locator("dialog[open]").waitFor({ state: "hidden" });
        }
        // New request is a standalone route, unlike the menu and filters.
        await page.locator(".tools .primary").click();
        await page.waitForURL(url + "#request");
        await page
          .locator('.requestLayout form [data-field="intent"]')
          .waitFor();
        if (await page.locator("dialog[open]").count())
          throw Error("Unexpected dialog on #request");
        await checkPage(lang + " " + width + " #request");
        await page.locator('.requestLayout [data-field="region"]').click();
        await page.locator(".rrMenu").waitFor();
        await checkPage(lang + " " + width + " region");
        await page.keyboard.press("Escape");
        await page.locator(".requestPage .back").click();
        await page.waitForURL(url + "#home");
        await page.locator(".searchbox .extra").waitFor();
      }
    }
    fail.push(
      ...Array.from(findings.values(), (s) => engine.name() + " " + s).slice(
        0,
        30,
      ),
    );
    await page.setViewportSize({ width: 1440, height: 850 });
    await page.goto(url + "#list?type=1");
    await page.getByRole("button", { name: "Ֆիլտրեր", exact: true }).click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await page.goto(url + "#home");
    await page
      .getByRole("button", { name: "Տարածաշրջան · Բոլոր շրջանները" })
      .click();
    const picker = page.getByRole("textbox", { name: "Որոնել · Տարածաշրջան" });
    await picker.waitFor();
    if (
      await picker.evaluate(
        (el) => getComputedStyle(el).outlineStyle !== "none",
      )
    )
      fail.push(engine.name() + " input outline");
    await page.keyboard.press("Escape");
    if (
      await page.locator(".projectCarousel button:not(.projectStrip *)").count()
    )
      throw Error("Unexpected project carousel controls");
    const firstProject = page.locator(".projectStrip article a").first();
    await firstProject.press("ArrowRight");
    await page.waitForFunction(
      () => document.querySelector(".projectStrip").scrollLeft > 20,
    );
    if (
      await page
        .locator(".projectStrip article")
        .first()
        .evaluate((el) => el.clientWidth > 300)
    )
      throw Error("Oversized project card");
    await firstProject.press("ArrowLeft");
    for (const dest of ["#list?type=1", "#renovation", "#list?type=2"]) {
      await page.locator('.serviceGrid a[href="' + dest + '"]').click();
      await page.locator('[data-page="' + dest.slice(1) + '"] h1').waitFor();
      await page.goto(url + "#home");
    }
    await page.goto(url + "#contact");
    for (const [name, host] of [
      ["Google Maps", "maps.google.com"],
      ["Yandex Maps", "yandex.com"],
    ]) {
      await page.locator('iframe[src^="https://' + host + '/"]').waitFor();
    }
    await page.goto(url + "#list?type=0");
    if (await page.locator('a[href="#compare"],.compareBtn').count())
      throw Error("Comparison remains");
    await page.goto(url + "#renovation");
    await page.locator(".renoDot").nth(2).click();
    await page
      .locator(".renoDot[aria-pressed=true]")
      .and(page.locator(".renoDot").nth(2))
      .waitFor();
    if ((await page.locator(".principles article").count()) !== 3)
      throw Error("Missing principles");
    await page.goto(url + "#recent");
    await page.locator("article").first().waitFor();
    await page.goto(url + "#map?type=0");
    await page.locator(".numberPin").first().waitFor();
    await page.locator(".mapIndex button").first().click();
    await page.locator(".geoActions button").first().click();
    await page.locator(".mapIndex a").first().waitFor();

    // Exercise mixed rows even if the route order or recent history changes.
    await page.evaluate(() => {
      const ids = JSON.stringify(["opus", "s101", "r101", "firdus", "s102"]);
      localStorage.setItem("rr.recent", ids);
      localStorage.setItem("respectFavorites", ids);
    });
    await page.goto("about:blank");
    for (const route of ["recent", "saved"]) {
      await page.goto(url + "#" + route);
      const grid = page.locator('[data-page="' + route + '"] .grid');
      await grid.locator(".projectCard").first().waitFor();
      await grid.locator(".listingCard").first().waitFor();
      for (const width of [768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        for (const issue of await page.evaluate(layoutAudit))
          fail.push(
            engine.name() + " mixed " + route + " " + width + " " + issue,
          );
        count++;
      }
    }
  } finally {
    summary.push(engine.name() + ": " + count + " page and viewport checks");
    await browser.close();
  }
}
(async () => {
  for (const engine of [chromium, firefox, webkit])
    try {
      await check(engine);
    } catch (e) {
      fail.push(engine.name() + " " + e.message.slice(0, 300));
    }
  try {
    const report = process.env.RUNNER_TEMP + "/audit.json";
    require("node:child_process").execFileSync(
      process.env.RUNNER_TEMP + "/qa/node_modules/.bin/lighthouse",
      [
        url,
        "--quiet",
        "--chrome-flags=--headless",
        "--output=json",
        "--output-path=" + report,
      ],
    );
    const audit = JSON.parse(fs.readFileSync(report));
    for (const [key, c] of Object.entries(audit.categories))
      summary.push(key + " " + Math.round(c.score * 100) + "/100");
    for (const id of [
      "first-contentful-paint",
      "largest-contentful-paint",
      "total-blocking-time",
      "cumulative-layout-shift",
      "total-byte-weight",
    ])
      summary.push(id + " " + audit.audits[id].displayValue);
    summary.push(
      Object.values(audit.audits)
        .filter((a) => a.score === 0 && a.scoreDisplayMode === "binary")
        .map((a) => a.id)
        .join(", "),
    );
  } catch (e) {
    fail.push("Lighthouse: " + e.message.slice(0, 300));
  }
  console.log(summary, fail);
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    [...summary, ...fail].join("\n\n"),
  );
  if (fail.length) process.exitCode = 1;
})();
