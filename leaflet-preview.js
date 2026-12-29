// Only used in a portable preview built without the installed Leaflet dependency.
let pending;
export function load() {
  if (!pending)
    pending = new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      const js = document.createElement("script");
      js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      js.crossOrigin = "anonymous";
      js.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
      js.onload = () => resolve(window.L);
      js.onerror = () => reject(new Error("Leaflet unavailable"));
      document.head.append(css, js);
    });
  return pending;
}
export default { load };
