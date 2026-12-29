const remoteMap = process.env.RR_PREVIEW_CDN === "1";
const fallback = remoteMap
  ? { alias: { leaflet: "./leaflet-preview.js" } }
  : {};
const { buildSync } = require("esbuild");
const fs = require("node:fs");
// Keep the existing classic-script entry. The admin chunk is only requested on #admin.
const options = {
  entryPoints: ["src.jsx"],
  bundle: true,
  ...fallback,
  minify: true,
  metafile: true,
};
const result = buildSync({
  ...options,
  splitting: true,
  format: "esm",
  entryNames: "[name]-[hash]",
  outdir: "dist/modules",
});
const entry = Object.entries(result.metafile.outputs).find(
  ([, meta]) => meta.entryPoint === "src.jsx",
)[0];
fs.writeFileSync("dist/main.js", "import('./" + entry.slice(5) + "');\n");
// Update public asset references on each build, including after a cached Pages visit.
const hash = (file) =>
  require("node:crypto")
    .createHash("sha256")
    .update(fs.readFileSync(file))
    .digest("hex")
    .slice(0, 12);
const mapCSS = remoteMap
  ? ""
  : fs
      .readFileSync("node_modules/leaflet/dist/leaflet.css", "utf8")
      .replace(/url\(images\/[^)]+\)/g, "none");
fs.writeFileSync(
  "dist/polish.css",
  mapCSS + "\n" + fs.readFileSync("polish.css", "utf8"),
);
if (!remoteMap)
  fs.copyFileSync("node_modules/leaflet/LICENSE", "dist/leaflet-license.txt");
const html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(/\s*<link rel="stylesheet" href="polish\.css[^"]*"\s*\/>/g, "")
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, "")
  .replace(/\s*<link rel="preload" as="image"[^>]*>/g, "")
  .replace(/\s*<link rel="icon"[^>]*>/g, "")
  .replace(/\s*<meta name="description"[^>]*>/g, "")
  .replace(
    "<title>",
    `<meta name="description" content="Գտեք նորակառույց, վաճառվող կամ վարձով տրվող բնակարաններ։ Ծանոթացեք կառուցապատողներին և վերանորոգման ծառայություններին։" />
    <link rel="icon" href="img/logo.png" />
    <link rel="modulepreload" href="${entry.slice(5)}" />
    <link rel="preload" as="image" imagesrcset="img/hero-small.webp 768w, img/hero.webp 1600w" imagesizes="100vw" fetchpriority="high" />
    <title>`,
  )
  .replace(
    /href="style\.css[^"]*"/,
    'href="style.css?v=' + hash("dist/style.css") + '"',
  )
  .replace(
    "</head>",
    '<link rel="stylesheet" href="polish.css?v=' +
      hash("dist/polish.css") +
      '" />\n  </head>',
  )
  .replace(
    /src="main\.js[^"]*"/,
    'src="main.js?v=' + hash("dist/main.js") + '"',
  );
fs.writeFileSync("dist/index.html", html);
