import { useLocale, Rate } from "./locale.jsx";
import React, { useState, useRef, useLayoutEffect } from "react";
import { MapPin, ExternalLink, Printer } from "lucide-react";
import { schedule } from "./market.js";

export function MapPanel({ p }) {
  const { tr, lang } = useLocale();
  const [provider, setProvider] = useState(null);
  const label = tr(p.verifiedAddress || p.place);
  const city = p.place === "Դիլիջան" ? p.place : "Երևան";
  const q = encodeURIComponent(
    [city, p.verifiedAddress || p.place]
      .filter((v, i, a) => a.indexOf(v) === i)
      .join(", "),
  );
  const zoom = p.verifiedAddress ? 16 : 13;
  const maps = [
    {
      name: "Google Maps",
      url: "https://www.google.com/maps/search/?api=1&query=" + q,
      embed:
        "https://maps.google.com/maps?q=" +
        q +
        "&hl=" +
        lang +
        "&z=" +
        zoom +
        "&output=embed",
    },
    {
      name: "Yandex Maps",
      url: "https://yandex.com/maps/?text=" + q,
      embed:
        "https://yandex.com/map-widget/v1/?mode=search&text=" +
        q +
        "&lang=" +
        { hy: "hy_AM", ru: "ru_RU", en: "en_US" }[lang] +
        "&z=" +
        zoom,
    },
  ];
  const active = maps.find((m) => m.name === provider);
  return (
    <section className="mapBlock" id="location">
      <div className="mapHead">
        <div>
          <h2>
            <MapPin /> {label}
          </h2>
          <p>
            {p.verifiedAddress
              ? tr("Հաստատված հասցե")
              : tr(
                  "Նշված է միայն շրջանը։ Գույքի ճշգրիտ դիրքը ճշտեք գործակալի հետ։",
                )}
          </p>
        </div>
        <div className="mapChoices">
          {maps.map((m) => (
            <div key={m.name}>
              <button
                type="button"
                aria-expanded={provider === m.name}
                onClick={() => setProvider(provider === m.name ? null : m.name)}
              >
                {m.name}
              </button>
              <a
                href={m.url}
                target="_blank"
                rel="noreferrer"
                aria-label={m.name + " · " + tr("Բացել նոր ներդիրում")}
                title={tr("Բացել նոր ներդիրում")}
              >
                <ExternalLink />
              </a>
            </div>
          ))}
        </div>
      </div>
      {active && (
        <>
          <iframe
            key={provider}
            title={active.name + " · " + label}
            referrerPolicy="strict-origin-when-cross-origin"
            src={active.embed}
          />
          <button className="wine" onClick={() => setProvider(null)}>
            {tr("Փակել քարտեզը")}
          </button>
        </>
      )}
    </section>
  );
}

export function Drawing({ zoom, setZoom, src, title }) {
  const { tr } = useLocale();
  const box = useRef(null),
    last = useRef(1),
    drag = useRef(null);
  useLayoutEffect(() => {
    const el = box.current,
      ratio = zoom / last.current;
    el.scrollLeft =
      (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2;
    el.scrollTop =
      (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2;
    last.current = zoom;
  }, [zoom]);
  return (
    <div
      className="canvas"
      tabIndex={0}
      ref={box}
      aria-label={tr("Հատակագիծ․ շարժեք սլաքներով կամ քաշեք")}
      onDoubleClick={() => setZoom(zoom === 1 ? 2 : 1)}
      onPointerDown={(e) => {
        if (e.pointerType === "touch" || e.button !== 0) return;
        const el = box.current;
        el.setPointerCapture(e.pointerId);
        drag.current = [e.clientX + el.scrollLeft, e.clientY + el.scrollTop];
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onPointerMove={(e) => {
        if (drag.current) {
          box.current.scrollLeft = drag.current[0] - e.clientX;
          box.current.scrollTop = drag.current[1] - e.clientY;
        }
      }}
    >
      <img
        draggable={false}
        style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
        src={src}
        alt={title}
      />
    </div>
  );
}

const titles = ["Անուիտետային", "Տարբերակված"];
export function Payments({ loan, rate, years, type, price, down }) {
  const { tr, money } = useLocale();
  const [method, select] = useState(0);
  const fmt = (n) => money(n, type);
  const options = [false, true].map((mode) =>
    schedule(loan, rate, years, mode),
  );
  const { rows, interest, total } = options[method];
  const share = (loan / total) * 100;
  return (
    <section className="payments">
      <div className="methods">
        {options.map(({ rows, interest }, i) => (
          <button key={i} aria-pressed={method === i} onClick={() => select(i)}>
            <strong>{tr(titles[i])}</strong>
            <small>
              {i ? tr("Առաջին և վերջին վճարներ") : tr("Հավասար ամսական վճար")}
            </small>
            <b>
              {fmt(rows[0].payment)}
              {i ? " → " + fmt(rows.at(-1).payment) : ""}
            </b>
            <span>
              {tr("Տոկոսագումար՝")} {fmt(interest)}
            </span>
          </button>
        ))}
      </div>
      <div className="paperOnly">
        <Rate />
        <h2>Respect Realty · {tr(titles[method])}</h2>
        {tr("Գին՝")} {fmt(price)} {tr("· Կանխավճար՝")} {fmt(down)} · {rate}
        {tr("% տարեկան ·")} {years} {tr("տարի")}
      </div>
      <div className="breakdown">
        <div
          className="ring"
          style={{ "--share": share + "%" }}
          aria-hidden="true"
        >
          <strong>{Math.round(share)}%</strong>
        </div>
        <div className="legend">
          <span>
            {tr("Մայր գումար")} <b>{fmt(loan)}</b>
          </span>
          <span>
            {tr("Տոկոսներ")} <b>{fmt(interest)}</b>
          </span>
          <span>
            {tr("Ընդամենը վարկի դիմաց")} <b>{fmt(total)}</b>
          </span>
        </div>
        <button className="primary" onClick={() => window.print()}>
          <Printer /> {tr("Տպել / Պահել PDF")}
        </button>
      </div>
      <p>
        {tr(
          "Մոտավոր հաշվարկ՝ ֆիքսված տոկոսադրույքով, առանց հավելյալ վճարների։ Թվերը կլորացված են։",
        )}
      </p>
      <h2>
        {tr("Վճարումների գրաֆիկ ·")} {rows.length} {tr("ամիս")}
      </h2>
      <div
        className="scrollTable"
        tabIndex={0}
        role="region"
        aria-label={tr("Ամսական վճարումներ")}
      >
        <table>
          <thead>
            <tr>
              {[
                tr("Ամիս"),
                tr("Վճար"),
                tr("Մայր գումար"),
                tr("Տոկոս"),
                tr("Մնացորդ"),
              ].map((t) => (
                <th scope="col" key={t}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month}>
                <th scope="row">{row.month}</th>
                {["payment", "principal", "fee", "balance"].map((k) => (
                  <td key={k}>{fmt(row[k])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
