import React, { useState, useRef, useLayoutEffect } from "react";
import { MapPin, ExternalLink, Printer } from "lucide-react";
import { schedule } from "./market.js";

export function MapPanel({ p }) {
  const [open, set] = useState(false);
  const label = p.verifiedAddress || p.place;
  const q = encodeURIComponent("Երևան, " + label);
  return (
    <section className="mapBlock">
      <div className="mapHead">
        <div>
          <h2>
            <MapPin /> {label}
          </h2>
          <p>
            {p.verifiedAddress
              ? "Հաստատված հասցե"
              : "Նշված է միայն շրջանը։ Գույքի ճշգրիտ դիրքը ճշտեք գործակալի հետ։"}
          </p>
        </div>
        <div className="mapActions">
          <button
            className="outline"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? "Փակել քարտեզը" : "Ցույց տալ քարտեզը"}
          </button>
          <a
            className="wine"
            href={"https://www.google.com/maps/search/?api=1&query=" + q}
            target="_blank"
            rel="noreferrer"
          >
            Google Maps <ExternalLink />
          </a>
        </div>
      </div>
      {open && (
        <iframe
          title={"Քարտեզ · " + label}
          referrerPolicy="no-referrer-when-downgrade"
          src={
            "https://maps.google.com/maps?q=" +
            q +
            "&hl=hy&z=" +
            (p.verifiedAddress ? 16 : 13) +
            "&output=embed"
          }
        />
      )}
    </section>
  );
}

export function Drawing({ zoom, setZoom, src, title }) {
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
      aria-label="Հատակագիծ․ շարժեք սլաքներով կամ քաշեք"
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
export function Payments({ loan, rate, years, cur, price, down }) {
  const [method, select] = useState(0);
  const fmt = (n) =>
    n.toLocaleString("fr-FR", {
      maximumFractionDigits: cur.includes("$") ? 2 : 0,
    }) + cur;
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
            <strong>{titles[i]}</strong>
            <small>
              {i ? "Առաջին և վերջին վճարներ" : "Հավասար ամսական վճար"}
            </small>
            <b>
              {fmt(rows[0].payment)}
              {i ? " → " + fmt(rows.at(-1).payment) : ""}
            </b>
            <span>Տոկոսագումար՝ {fmt(interest)}</span>
          </button>
        ))}
      </div>
      <div className="paperOnly">
        <h2>Respect Realty · {titles[method]}</h2>Գին՝ {fmt(price)} · Կանխավճար՝{" "}
        {fmt(down)} · {rate}% տարեկան · {years} տարի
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
            Մայր գումար <b>{fmt(loan)}</b>
          </span>
          <span>
            Տոկոսներ <b>{fmt(interest)}</b>
          </span>
          <span>
            Ընդամենը վարկի դիմաց <b>{fmt(total)}</b>
          </span>
        </div>
        <button className="primary" onClick={() => window.print()}>
          <Printer /> Տպել / Պահել PDF
        </button>
      </div>
      <p>
        Մոտավոր հաշվարկ՝ ֆիքսված տոկոսադրույքով, առանց հավելյալ վճարների։ Թվերը
        կլորացված են։
      </p>
      <h2>Վճարումների գրաֆիկ · {rows.length} ամիս</h2>
      <div
        className="scrollTable"
        tabIndex={0}
        role="region"
        aria-label="Ամսական վճարումներ"
      >
        <table>
          <thead>
            <tr>
              {["Ամիս", "Վճար", "Մայր գումար", "Տոկոս", "Մնացորդ"].map((t) => (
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
