const { buildSync } = require("esbuild");
const fs = require("node:fs");
// Keep the existing classic-script entry. The admin chunk is only requested on #admin.
const options = {
  entryPoints: ["src.jsx"],
  bundle: true,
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
fs.copyFileSync("polish.css", "dist/polish.css");
const html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(/\s*<link rel="stylesheet" href="polish\.css[^"]*"\s*\/>/g, "")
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
