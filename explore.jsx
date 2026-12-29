import { clusterPins } from "./clusters.js";
import React, { useState, useRef, useEffect } from "react";
import { useLocale } from "./locale.jsx";
import {
  Phone,
  Send,
  MessageCircle,
  Plus,
  ChevronUp,
  Quote,
  CalendarDays,
} from "lucide-react";

export function useShelf(key, limit, catalog) {
  const [ids, set] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem(key));
      return Array.isArray(list)
        ? [
            ...new Set(list.filter((id) => catalog.some((p) => p.id === id))),
          ].slice(0, limit)
        : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {}
  }, [ids, key]);
  return [ids, set];
}

export function Chat({ p, compact = false }) {
  const { tr } = useLocale();
  const suffix = p
    ? "?text=" + encodeURIComponent(tr(p.title) + " " + location.href)
    : "";
  return (
    <>
      <a
        className="whats"
        href={"https://wa.me/37491884000" + suffix}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle />
        WhatsApp
      </a>
      {!compact && (
        <a
          className="tg"
          href="https://t.me/respectrealtyevn"
          target="_blank"
          rel="noreferrer"
        >
          <Send />
          Telegram
        </a>
      )}
    </>
  );
}
export function Dock({ p, open }) {
  const { tr } = useLocale();
  return (
    <div className="phoneDock" data-property={!!p && !p.archived}>
      <a href="tel:+37491884000">
        <Phone />
        {tr("Զանգել")}
      </a>
      <Chat p={p} compact={!!p && !p.archived} />
      <button onClick={() => open("request", p)}>
        {p && !p.archived ? <CalendarDays /> : <Plus />}
        {tr(
          !p || p.archived
            ? "Նոր հայտ"
            : p.type === 1
              ? "Պայմանավորվել այցի մասին"
              : "Ճշտել հասանելիությունը",
        )}
      </button>
    </div>
  );
}
const reviews = [
  [
    "Անի Մկրտչյան",
    "Առաջին բնակարանն ընտրելիս Անին գնահատել է թիմի արագ պատասխաններն ու վստահելի առաջարկները։ Գնումն անցել է հանգիստ։",
  ],
  [
    "Լուսինե Կարապետյան",
    "Լուսինեն առանձնացրել է տունը մաքրող աշխատակիցների ճշտապահությունն ու հոգատար վերաբերմունքը։",
  ],
  [
    "Տիգրան Սարգսյան",
    "Տիգրանի խոսքով՝ խորհրդատուներն իր բիզնեսի կարիքներին համապատասխան տարածք են առաջարկել վարձակալության համար։",
  ],
];
export function Reviews() {
  const { tr } = useLocale();
  return (
    <section className="voices">
      <h2>{tr("Մեր հաճախորդների կարծիքները")}</h2>
      <div>
        {reviews.map(([name, text]) => (
          <article key={name}>
            <strong>
              <span aria-hidden="true">
                {tr(name)
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </span>
              {tr(name)}
              <Quote aria-hidden="true" />
            </strong>
            <p>{tr(text)}</p>
          </article>
        ))}
      </div>
      <a
        className="wine"
        href="https://respectrealty.am/about"
        target="_blank"
        rel="noreferrer"
      >
        {tr("Կարդալ ամբողջական կարծիքները")} ↗
      </a>
    </section>
  );
}

// Approximate locations only. A resale or rental uses the district centre.
const points = {
  opus: [40.20217, 44.53977],
  firdus: [40.17466, 44.51406],
  gyur: [40.19179, 44.56049],
  antar: [40.19851, 44.5072],
  address: [40.17956, 44.48051],
  malkhasyants: [40.21044, 44.50811],
  ardy: [40.20395, 44.52958],
  shunch: [40.20548, 44.50598],
  neo: [40.19056, 44.46958],
  dilijan: [40.73166, 44.86621],
  tichina: [40.18619, 44.44519],
  millennium: [40.18141, 44.48369],
  fuchik: [40.20532, 44.47688],
  2791: [40.21543, 44.57889],
  636: [40.20277, 44.49872],
};
const districts = {
  Ավան: points[2791],
  Արաբկիր: points[636],
  "Քանաքեռ-Զեյթուն": points.opus,
  Դավթաշեն: [40.222, 44.48],
  Կենտրոն: [40.18, 44.514],
  "Մալաթիա–Սեբաստիա": [40.171, 44.45],
  Աջափնյակ: [40.206, 44.464],
  "Նոր Նորք": points.gyur,
};
const point = (p) => points[p.project || p.id] || districts[p.place];
export function Explorer({ items, linkTo, asset }) {
  const { tr, money, lang } = useLocale();
  const host = useRef(null),
    map = useRef(null),
    pins = useRef([]),
    rows = useRef([]);
  const [active, set] = useState(0),
    [visible, filter] = useState(null),
    [error, fail] = useState(false);
  const [expanded, expand] = useState(false);
  const idKey = items.map((p) => p.id).join(",");
  useEffect(() => {
    expand(false);
    set(0);
    filter(null);
  }, [idKey]);
  const selected = useRef(active);
  const fit = () => {
    if (selected.current < 0) set(0);
    filter(null);
    map.current?.fitBounds(items.map(point), {
      padding: [32, 32],
      maxZoom: 14,
    });
  };
  useEffect(() => {
    let alive = true;
    fail(false);
    import("leaflet")
      .then(({ default: L }) => (L.load ? L.load() : L))
      .then((L) => {
        if (!alive) return;
        const instance = L.map(host.current, {
          scrollWheelZoom: false,
          attributionControl: true,
        });
        map.current = instance;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
          .addTo(instance)
          .on("tileerror", () => {
            if (alive) fail(true);
          });
        const layer = L.layerGroup().addTo(instance);
        const draw = () => {
          layer.clearLayers();
          pins.current = [];
          const groups = clusterPins(
            items.map((p) => instance.latLngToLayerPoint(point(p))),
          );
          for (const ids of groups) {
            const i = ids[0],
              p = items[i],
              grouped = ids.length > 1;
            const title = grouped
              ? tr("Խմբում") + " · " + ids.length
              : tr(p.title);
            const marker = L.marker(point(p), {
              title,
              alt: title,
              icon: L.divIcon({
                className: "numberPin" + (grouped ? " clustered" : ""),
                html: grouped ? String(ids.length) : "#" + (i + 1),
                iconSize: [36, 36],
              }),
            }).addTo(layer);
            pins.current.push({ marker, ids });
            marker
              .getElement()
              ?.classList.toggle("chosen", ids.includes(selected.current));
            marker.setZIndexOffset(ids.includes(selected.current) ? 500 : 0);
            marker.on("click", () => {
              const bounds = L.latLngBounds(ids.map((j) => point(items[j])));
              if (
                grouped &&
                !bounds.getNorthEast().equals(bounds.getSouthWest()) &&
                instance.getZoom() < 19
              ) {
                instance.fitBounds(bounds, { padding: [45, 45], maxZoom: 19 });
                return;
              }
              set(i);
              expand(grouped);
              filter(grouped ? ids : null);
              requestAnimationFrame(() => {
                const row = rows.current[i],
                  parent = row?.parentElement;
                if (parent) parent.scrollTop = row.offsetTop - parent.offsetTop;
              });
            });
          }
        };
        fit();
        draw();
        instance.on("zoomend", draw);
        const observer = new ResizeObserver(() => instance.invalidateSize());
        observer.observe(host.current);
        instance.on("unload", () => observer.disconnect());
      })
      .catch(() => {
        if (alive) fail("unavailable");
      });
    return () => {
      alive = false;
      map.current?.remove();
      map.current = null;
      pins.current = [];
    };
  }, [idKey, lang]);
  useEffect(() => {
    selected.current = active;
    pins.current.forEach(({ marker, ids }) => {
      const chosen = ids.includes(active);
      marker.getElement()?.classList.toggle("chosen", chosen);
      marker.setZIndexOffset(chosen ? 500 : 0);
    });
  }, [active]);
  function search() {
    if (!map.current) return;
    const subset = items
      .map((p, i) => (map.current.getBounds().contains(point(p)) ? i : -1))
      .filter((i) => i >= 0);
    expand(true);
    filter(subset);
    set(subset[0] ?? -1);
  }
  return (
    <section className="explore">
      <p>
        {tr(
          "Դիրքերը մոտավոր են։ Որոշ գույքերի համար նշված է փողոցը կամ շրջանը։",
        )}
      </p>
      <div className="mapSplit" data-unavailable={error === "unavailable"}>
        <div>
          <div
            className="geo"
            ref={host}
            aria-label={tr("Որոնում քարտեզի վրա")}
          />
          <div className="geoActions">
            <button onClick={search}>{tr("Որոնել այս հատվածում")}</button>
            <button onClick={fit}>{tr("Տեսնել բոլորը")}</button>
          </div>
          {error && (
            <p role="status">
              {tr("Քարտեզն ամբողջությամբ չի բեռնվել։ Օգտվեք ցանկից։")}
            </p>
          )}
        </div>
        <div className="mapTray" data-expanded={expanded}>
          <button
            className="trayToggle"
            aria-expanded={expanded}
            aria-controls="map-results"
            onClick={() => expand(!expanded)}
          >
            {tr(expanded ? "Ծալել ցանկը" : "Ցույց տալ ցանկը")} ·{" "}
            {visible?.length ?? items.length}
            <ChevronUp />
          </button>
          <div className="mapIndex" id="map-results">
            {visible?.length === 0 && <p>{tr("Համապատասխան արդյունք չկա")}</p>}
            {items.map((p, i) =>
              visible && !visible.includes(i) ? null : (
                <div
                  key={p.id}
                  ref={(e) => (rows.current[i] = e)}
                  className={i === active ? "chosen" : ""}
                >
                  <button
                    aria-pressed={i === active}
                    onClick={() => {
                      if (error === "unavailable") {
                        location.hash = linkTo(p);
                        return;
                      }
                      set(i);
                      if (matchMedia("(max-width: 768px)").matches) {
                        expand(false);
                        host.current?.parentElement.parentElement.scrollIntoView(
                          { block: "start" },
                        );
                      }
                      map.current?.setView(point(p), p.type ? 13 : 15);
                    }}
                  >
                    <span className="mapThumb">
                      <img
                        loading="lazy"
                        src={asset(p.cardImage || p.img)}
                        alt=""
                      />
                      <b>#{i + 1}</b>
                    </span>
                    <span>
                      {tr(p.title)}
                      <small>
                        {tr(p.place)}, {tr(p.address)}
                      </small>
                      {p.price && <strong>{money(p.price, p.type)}</strong>}
                    </span>
                  </button>
                  <a
                    href={linkTo(p)}
                    aria-label={
                      tr("Դիտել") + " · " + tr(p.title) + " · " + p.id
                    }
                  >
                    {tr("Դիտել")} →
                  </a>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
