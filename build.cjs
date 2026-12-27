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
