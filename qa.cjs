// Run only against the built preview on the CI runner.
const { chromium, firefox, webkit } = require("playwright"),
  fs = require("node:fs");
const url = "http://127.0.0.1:4187/",
  summary = [],
  fail = [];
const routes = [
  "home",
  "developers",
  "developer/art-residence",
  "developer/founder",
  "item/opus",
  "item/636",
  "item/2791",
  "item/dilijan",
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
  "contact",
  "about",
  "renovation",
  "submit-property",
  "calc/c1-02",
  "bad",
  "admin",
];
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
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.goto("about:blank");
      await page.setViewportSize({ width, height: 850 });
      for (const path of routes) {
        await page.goto(url + "#" + path);
        await page.waitForSelector("main h1");
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            ),
        );
        const problem = await page.evaluate(() => {
          const root = document.documentElement;
          return root.scrollWidth > innerWidth + 1
            ? "overflow " + root.scrollWidth
            : document.querySelector("main h1")?.textContent?.startsWith("404")
              ? "404"
              : "";
        });
        if (problem && !(problem === "404" && path === "bad"))
          fail.push(engine.name() + " " + width + " " + path + " " + problem);
        count++;
      }
    }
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
    await page.getByRole("button", { name: "Հաջորդ · Նորակառույցներ" }).click();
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
    await page.getByRole("button", { name: "Նախորդ · Նորակառույցներ" }).click();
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
