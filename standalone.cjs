const remoteMap = process.env.RR_PREVIEW_CDN === "1";
const fallback = remoteMap
  ? { alias: { leaflet: "./leaflet-preview.js" } }
  : {};
const fs = require("node:fs"),
  esbuild = require("esbuild");
const read = (file) => fs.readFileSync(file, "utf8");
const assets = Object.fromEntries(
  fs.readdirSync("dist/img").map((name) => {
    const path = "img/" + name;
    return [
      path,
      "data:image/" +
        name
          .split(".")
          .at(-1)
          .replace("jpg", "jpeg")
          .replace("svg", "svg+xml") +
        ";base64," +
        fs.readFileSync("dist/" + path).toString("base64"),
    ];
  }),
);
const css = (
  (remoteMap ? "" : read("node_modules/leaflet/dist/leaflet.css")) +
  read("dist/style.css") +
  "\n" +
  read("polish.css")
).replace(/url\((img\/[^)]+)\)/g, (_, file) => "url(" + assets[file] + ")");
const source = read("src.jsx")
  .replace(/const asset = .*?;/, 'const asset = name => files["img/"+name];')
  .replace('thumb:"img/"+p.img', 'thumb:files["img/"+p.img]')
  .replace('thumb: "img/" + p.img', 'thumb: files["img/" + p.img]')
  .replace('src="img/logo.png"', 'src={files["img/logo.png"]}')
  .replace(/src=\{\s*("img\/"\s*\+[^}]+)\}/g, "src={files[$1]}");
const js = esbuild.buildSync({
  stdin: {
    contents: "const files=" + JSON.stringify(assets) + ";\n" + source,
    loader: "jsx",
    resolveDir: __dirname,
  },
  bundle: true,
  ...fallback,
  minify: true,
  write: false,
}).outputFiles[0].text;
if (source.includes('src={"img/') || css.includes("url(undefined)"))
  throw Error("asset");
new Function(js);
const page = read("dist/index.html")
  .replace(/<link rel="(?:modulepreload|preload|icon)"[^>]*>/g, "")
  .replace(/<link rel="stylesheet" href="polish[^>]+>/, "")
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(/<script defer[^>]+><\/script>/, "")
  .replace(
    "</body>",
    () =>
      "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script></body>",
  );
fs.writeFileSync(process.argv[2] || "Respect-Realty-3.15.html", page);
