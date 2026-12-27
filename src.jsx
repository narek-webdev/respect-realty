import { MapPanel, Drawing, Payments } from "./parts.jsx";
import { cleanFilters, normalizeCode } from "./market.js";
import { developers, profiles, plans, units, results } from "./market.js";
import React, { useState as state, useEffect as effect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  Menu,
  Phone,
  Search,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
  Building2,
  House,
  KeyRound,
  Maximize2,
  Calculator,
  Mail,
  Check,
  ArrowLeft,
  Maximize,
  LayoutGrid,
} from "lucide-react";
const types = ["Կառուցապատողից", "Երկրորդային", "Վարձակալություն"],
  heads = ["Նորակառույցներ", "Վաճառք", "Վարձակալություն"];
const data = [
  [
    "opus",
    "OPUS Residences",
    "Քանաքեռ-Զեյթուն",
    "9.webp",
    "Դրոյի 11/2",
    ["opus2.webp", "opus3.webp"],
  ],
  ["firdus", "Ֆիրդուս Փրայմ", "Կենտրոն", "firdus.webp", "Ֆիրդուս"],
  ["gyur", "Գյուրջյան Կասկադ", "Նոր Նորք", "gyur.jpg", "Գյուրջյան"],
  ["antar", "Անտառ", "Կենտրոն", "antar.jpg", "Անտառային"],
  [
    "2791",
    "3 սենյականոց բնակարան",
    "Ավան",
    "791-1.webp",
    "Ռուբինյանց",
    [
      "room.webp",
      "room3.webp",
      "room4.webp",
      "room5.webp",
      "room6.webp",
      "room7.webp",
      "room8.webp",
    ],
    1,
    225000,
    75,
    3,
  ],
  [
    "636",
    "2 սենյականոց բնակարան",
    "Արաբկիր",
    "rent33.webp",
    "Վերին Ատառային",
    ["rent2.webp"],
    2,
    900,
    42,
    2,
  ],
].map(
  ([
    id,
    title,
    place,
    img,
    address,
    others = [],
    type = 0,
    price,
    area,
    rooms,
  ]) => ({
    id,
    title,
    place,
    img,
    address,
    pics: [img, ...others],
    type,
    price,
    area,
    rooms,
    ...profiles[id],
  }),
);
const projectById = (id) => data.find((p) => p.id === id && !p.type);
const apartments = units.map((u) => {
  const project = projectById(u.project),
    plan = plans.find((t) => t.id === u.plan && t.project === u.project);
  return {
    ...project,
    ...plan,
    ...u,
    title: project.title + " · " + u.code,
    type: 0,
  };
});
const catalog = [...data, ...apartments];
const linkTo = (p) => (p.code ? "#apartment/" + p.id : "#item/" + p.id);
const fmt = (n) => Math.round(n).toLocaleString("fr-FR");
const href = (type = 0, f = {}) =>
  "#list?" + new URLSearchParams({ ...f, type });
const home = "#home",
  logo = (
    <a className="brand" href={home}>
      <img src="img/logo.png" alt="Respect Realty" />
    </a>
  );
const read = () => {
  try {
    return JSON.parse(localStorage.getItem("respectFavorites")) || [];
  } catch {
    return [];
  }
};
const context = React.createContext();
const useApp = () => React.useContext(context);
function Like({ p }) {
  const { saved, toggle } = useApp(),
    on = saved.includes(p.id);
  return (
    <button
      className={"like " + (on ? "on" : "")}
      aria-label={on ? "Հեռացնել նախընտրածներից" : "Պահպանել " + p.title}
      aria-pressed={on}
      onClick={() => toggle(p.id)}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
function Shell({ children }) {
  const { saved, open } = useApp();
  return (
    <>
      <header>
        <div className="wrap bar">
          {logo}
          <nav>
            <a href={href(1)}>Վաճառք</a>
            <a href={href(2)}>Վարձակալություն</a>
            <a href={href()}>Նորակառույցներ</a>
          </nav>
          <div className="tools">
            <a
              className="fav"
              aria-label={"Նախընտրածներ " + saved.length}
              href="#saved"
            >
              <Heart />
              {saved.length > 0 && <b>{saved.length}</b>}
            </a>
            <button className="primary" onClick={() => open("request")}>
              <Plus />
              Նոր հայտ
            </button>
            <a className="call" href="tel:+37491884000">
              <Phone />
              <span>+374 91 884000</span>
            </a>
            <button aria-label="Մենյու" onClick={() => open("menu")}>
              <Menu size={26} />
            </button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap foot">
          {logo}
          <div>
            <b>Անշարժ գույք</b>
            {heads.map((t, i) => (
              <a key={i} href={href(i)}>
                {t}
              </a>
            ))}
            <a href="#developers">Կառուցապատողներ</a>
          </div>
          <div>
            <b>Ծառայություններ</b>
            {Object.entries(pages).map(([k, v]) => (
              <a key={k} href={"#" + k}>
                {v}
              </a>
            ))}
            <a href="#calc">Հիփոթեքային հաշվիչ</a>
            <a href="#saved">Նախընտրածներ</a>
            <button onClick={() => open("request")}>Նոր հայտ</button>
          </div>
          <div>
            <b>Կապ</b>
            <a href="tel:+37491884000">
              <Phone />
              +374 91 884000
            </a>
            <a href="mailto:respectrealtygroup@gmail.com">
              <Mail />
              respectrealtygroup@gmail.com
            </a>
          </div>
        </div>
        <div className="wrap copyright">
          © Respect Realty &nbsp; · &nbsp; Փորձնական տարբերակ
        </div>
      </footer>
    </>
  );
}
function Modal({ close, title, children, big, viewer }) {
  const ref = useRef();
  effect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={viewer ? "viewer" : big ? "big" : ""}
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button type="button" aria-label="Փակել" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function SearchBar({ initial = {}, compact = false }) {
  const [f, set] = state(initial),
    [more, show] = state(false),
    [draft, edit] = state({}),
    type = +f.type || 0;
  const budgets = useRef({});
  function switchMarket(i) {
    if (i === type) return;
    budgets.current[type] = f.max;
    set({ type: i, place: f.place || "", max: budgets.current[i] || "" });
  }
  function submit(e) {
    e.preventDefault();
    const next = cleanFilters(more ? draft : f, catalog);
    set(next);
    show(false);
    location.hash = href(next.type ?? type, next);
  }
  const input = (o, update, k, label, opts) => (
    <label>
      {label}
      {opts ? (
        <span className="select">
          <select
            value={o[k] || ""}
            onChange={(e) => update({ ...o, [k]: e.target.value })}
          >
            <option value="">Բոլորը</option>
            {opts.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <ChevronDown />
        </span>
      ) : (
        <input
          value={o[k] || ""}
          onChange={(e) => update({ ...o, [k]: e.target.value })}
          type={k === "code" ? "text" : "number"}
          step={k === "area" ? ".01" : undefined}
          min="0"
          placeholder={k === "code" ? "2791 / C1-02" : "0"}
        />
      )}
    </label>
  );
  return (
    <form
      className={"searchbox " + (compact ? "compact" : "")}
      onSubmit={submit}
    >
      <div className="mobMarket">
        <button
          type="button"
          aria-pressed={type !== 2}
          onClick={() => {
            if (type === 2) switchMarket(0);
          }}
        >
          Գնել
        </button>
        <button
          type="button"
          aria-pressed={type === 2}
          onClick={() => switchMarket(2)}
        >
          Վարձակալել
        </button>
      </div>
      <div className={"tabs " + (type === 2 ? "rent" : "")}>
        {types.map((t, i) => {
          let Icon = [Building2, House, KeyRound][i];
          return (
            <button
              key={i}
              type="button"
              aria-pressed={i === type}
              onClick={() => switchMarket(i)}
            >
              <Icon />
              {t}
            </button>
          );
        })}
      </div>
      <div className="controls">
        <div className="loc">
          <MapPin />
          <select
            aria-label="Տեղանք"
            value={f.place || ""}
            onChange={(e) => set({ ...f, code: "", place: e.target.value })}
          >
            <option value="">Բոլոր շրջանները</option>
            {[...new Set(data.map((p) => p.place)), "Աջափնյակ"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <ChevronDown />
        </div>
        <div className="price">
          <span>{type ? "$" : "֏"}</span>
          <input
            aria-label={type === 2 ? "Առավելագույն վարձ" : "Առավելագույն գին"}
            min="0"
            type="number"
            placeholder={type === 2 ? "Մինչև (վարձ)" : "Առավելագույն գին"}
            value={f.max || ""}
            onChange={(e) => set({ ...f, code: "", max: e.target.value })}
          />
        </div>
        <button
          type="button"
          className="extra"
          onClick={() => {
            edit(f);
            show(true);
          }}
        >
          <SlidersHorizontal />
          Ֆիլտրեր{" "}
          {["rooms", "area", "code", "project"].filter((k) => f[k]).length ||
            ""}
        </button>
        <button className="find">
          <Search />
          Որոնել
        </button>
      </div>
      {more && (
        <Modal title="Բոլոր ֆիլտրերը" close={() => show(false)}>
          <div className="fields">
            {!type &&
              input(
                draft,
                edit,
                "project",
                "Նախագիծ",
                data.filter((p) => !p.type).map((p) => p.title),
              )}
            {input(draft, edit, "code", "Գույքի կոդ")}
            {normalizeCode(draft.code) && (
              <small>Կոդով որոնելիս մյուս պայմանները չեն կիրառվում։</small>
            )}
            {input(draft, edit, "rooms", "Սենյակներ", ["1", "2", "3", "4"])}
            {input(draft, edit, "area", "Նվազագույն մակերես, մ²")}
            {input(
              draft,
              edit,
              "max",
              type === 2
                ? "Առավելագույն վարձ, $"
                : "Առավելագույն գին, " + (type ? "$" : "֏"),
            )}
          </div>
          <div className="row">
            <button
              type="button"
              onClick={() =>
                edit({ type, ...(f.view ? { view: f.view } : {}) })
              }
            >
              Մաքրել
            </button>
            <button className="primary" type="submit">
              Կիրառել
            </button>
          </div>
        </Modal>
      )}
    </form>
  );
}
function Card({ p }) {
  if (p.code) return <UnitCard p={p} />;
  return (
    <article>
      <a href={linkTo(p)}>
        <div className="thumb">
          <img loading="lazy" src={"img/" + p.img} alt={p.title} />
          {p.type > 0 && <span>{heads[p.type]}</span>}
        </div>
        <div className="copy">
          <h3>{p.price ? fmt(p.price) + " $" : p.title}</h3>
          <div>
            <MapPin />
            {p.place}
            {p.type > 0 ? ", " + p.address : ""}
          </div>
          {p.type > 0 && (
            <small>
              {p.rooms} սենյակ &nbsp; · &nbsp; {p.area} մ² &nbsp; · &nbsp; ID{" "}
              {p.id}
              {p.type === 2 ? " · Ժամկետը ճշտել" : ""}
            </small>
          )}
        </div>
      </a>
      <Like p={p} />
    </article>
  );
}
function Grid({ items }) {
  return (
    <div className="grid">
      {items.map((p) => (
        <Card p={p} key={p.id} />
      ))}
    </div>
  );
}
function Home() {
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <h1>Ձեր ապագայի ճիշտ հասցեն</h1>
          <SearchBar />
        </div>
      </div>
      <div className="wrap group">
        <div className="row">
          <h2>Նորակառույցներ</h2>
          <a href={href()}>
            Տեսնել բոլորը <ChevronRight />
          </a>
        </div>
        <Grid items={data.slice(0, 4)} />
        <div className="shortcuts">
          <a href="#developers">
            <Building2 />
            Կառուցապատողներ <ChevronRight />
          </a>
          <a href={href(0, { view: "units" })}>
            <House />
            Բնակարաններ կառուցապատողից <ChevronRight />
          </a>
        </div>
        <div className="row">
          <h2>Վաճառք և վարձակալություն</h2>
        </div>
        <Grid items={data.slice(4)} />
      </div>
    </>
  );
}
function Alternatives({ f }) {
  const keys = {
    max: "գնի սահմանը",
    place: "շրջանի պայմանը",
    rooms: "սենյակների թիվը",
    area: "մակերեսի պայմանը",
    project: "նախագծի ընտրությունը",
    code: "կոդը",
  };
  const links = Object.entries(keys)
    .filter(([k]) => f[k])
    .map(([k, label]) => {
      const less = { ...f, [k]: "" };
      const count = results(data, apartments, less).length;
      return (
        count > 0 && (
          <a className="wine" key={k} href={href(f.type, less)}>
            Հանել {label} · {count} արդյունք <ChevronRight />
          </a>
        )
      );
    })
    .filter(Boolean);
  return (
    <div className="suggestions">
      {links.length ? (
        links
      ) : (
        <a className="wine" href={href(f.type)}>
          Դիտել բաժնի մյուս առաջարկները
        </a>
      )}
    </div>
  );
}
function List({ f, favorites }) {
  const { saved } = useApp(),
    type = +f.type || 0,
    code = f.code?.trim().toLowerCase();
  const selected = data.find((p) => !p.type && p.title === f.project);
  const items = favorites
    ? catalog.filter((p) => saved.includes(p.id))
    : results(data, apartments, f);
  return (
    <div className="wrap page">
      <h1>
        {favorites ? "Նախընտրածներ" : code ? "Որոնում ըստ կոդի" : heads[type]}
      </h1>
      {!favorites && (
        <>
          <SearchBar initial={f} compact />
          {!type && !code && (
            <div className="switchRow">
              <div className="seg">
                {["projects", "units"].map((v, i) => (
                  <a
                    key={v}
                    aria-current={
                      (f.view || "projects") === v ? "page" : undefined
                    }
                    href={href(0, { ...f, view: v })}
                  >
                    {i ? "Բնակարաններ" : "Նախագծեր"}
                  </a>
                ))}
              </div>
              {f.view === "units" ? (
                <label className="sold">
                  <input
                    type="checkbox"
                    checked={f.sold === "1"}
                    onChange={(e) =>
                      (location.hash = href(0, {
                        ...f,
                        sold: e.target.checked ? "1" : "0",
                      }))
                    }
                  />
                  Ցույց տալ նաև վաճառվածները
                </label>
              ) : (
                <a className="wine" href="#developers">
                  <Building2 />
                  Կառուցապատողներ <ChevronRight />
                </a>
              )}
            </div>
          )}
          <div className="chips">
            {Object.entries({
              project: "",
              place: "",
              rooms: "սենյակ",
              max:
                type === 2
                  ? "$ առավելագույն վարձ"
                  : type
                    ? "$ առավելագույնը"
                    : "֏ առավելագույնը",
              area: "մ²-ից",
              code: "կոդ",
            }).map(
              ([k, v]) =>
                f[k] && (
                  <a key={k} href={href(type, { ...f, [k]: "" })}>
                    {k === "max" ? fmt(+f[k]) : f[k]} {v}
                    <X />
                  </a>
                ),
            )}
          </div>
        </>
      )}
      {items.length ? (
        <>
          <p>
            {items.length} արդյունք{" "}
            {!favorites &&
            !type &&
            !code &&
            f.view !== "units" &&
            (f.rooms || f.area || f.max)
              ? " · Ըստ բնակարանների տվյալների"
              : ""}
          </p>
          <Grid items={items} />
        </>
      ) : (
        <div className="empty">
          <h2>
            {favorites ? "Դեռ գույք չեք պահպանել" : "Համապատասխան արդյունք չկա"}
          </h2>
          {!favorites && <Alternatives f={f} />}
          {!type && !favorites && (
            <p>
              <a className="wine" href={selected ? linkTo(selected) : href()}>
                {selected
                  ? "Դիտել " + selected.title + " նախագիծը"
                  : "Տեսնել բոլոր նախագծերը"}{" "}
                <ChevronRight />
              </a>
            </p>
          )}
          <a
            className="primary"
            href={favorites ? home : href(type, f.view ? { view: f.view } : {})}
          >
            {favorites ? "Դիտել գույքերը" : "Մաքրել պայմանները"}
          </a>
        </div>
      )}
    </div>
  );
}
function Detail({ p }) {
  const { open } = useApp(),
    [i, set] = state(0),
    [full, view] = state(false),
    dev = developers.find((d) => d.id === p.developer);
  const turn = (n) => set((v) => (v + n + p.pics.length) % p.pics.length);
  const title = p.title + " · " + p.place;
  const gallery = (
    <div
      className="gallery"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") turn(1);
        if (e.key === "ArrowLeft") turn(-1);
      }}
    >
      <button className="image" onClick={() => view(!full)}>
        <img src={"img/" + p.pics[i]} alt={title} />
        <Maximize />
      </button>
      {p.pics.length > 1 && (
        <>
          <button aria-label="Նախորդ" onClick={() => turn(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Հաջորդ" onClick={() => turn(1)}>
            <ChevronRight />
          </button>
          <span>
            {i + 1} / {p.pics.length}
          </span>
        </>
      )}
    </div>
  );
  return (
    <div className="wrap page">
      <button
        className="back"
        onClick={() =>
          history.state?.from ? history.back() : (location.hash = href(p.type))
        }
      >
        <ArrowLeft />
        Հետ
      </button>
      <div className="detail">
        <div>
          {gallery}
          <div className="mini">
            {p.pics.map((pic, n) => (
              <button
                aria-label={"Նկար " + (n + 1)}
                aria-pressed={n === i}
                key={pic}
                onClick={() => set(n)}
              >
                <img src={"img/" + pic} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="info">
          <div className="row">
            <b>
              {heads[p.type]} {p.price ? " · ID " + p.id : ""}
            </b>
            <Like p={p} />
          </div>
          <h1>{p.title}</h1>
          <a
            className="address"
            target="_blank"
            rel="noreferrer"
            href={
              "https://yandex.com/maps/?text=" +
              encodeURIComponent("Երևան " + (p.verifiedAddress || p.place))
            }
          >
            <MapPin />
            {p.place}, {p.address}
          </a>
          {p.price ? (
            <>
              <h2>{fmt(p.price)} $</h2>
              <p>
                {p.rooms} սենյակ · {p.area} մ² ·{" "}
                {p.type === 1 ? "3 000 $/մ²" : "Վճարման ժամկետը ճշտել"}
              </p>
            </>
          ) : (
            <p>
              {dev && (
                <a className="wine" href={"#developer/" + dev.id}>
                  <Building2 />
                  {dev.title}
                  <ChevronRight />
                </a>
              )}
              {p.year && (
                <strong className="year">Նախատեսվող ավարտը՝ {p.year} թ․</strong>
              )}
              {p.summary}
            </p>
          )}
          <button className="primary" onClick={() => open("request", p)}>
            {p.type === 1
              ? "Պայմանավորվել այցի մասին"
              : "Ճշտել հասանելիությունը"}
          </button>
          {!p.type && (
            <button
              className="outline"
              onClick={() =>
                document.getElementById("inventory").scrollIntoView()
              }
            >
              Բնակարաններ և հատակագծեր <ChevronDown />
            </button>
          )}
          {p.type === 1 && (
            <a className="outline" href={"#calc/" + p.id}>
              <Calculator />
              Հիփոթեքային հաշվիչ
            </a>
          )}
        </div>
      </div>
      {!p.type && <Inventory project={p} />}
      <MapPanel p={p} />
      {full && (
        <Modal close={() => view(false)} big title={title}>
          {" "}
          <>
            {gallery}
            <p>
              {p.address}{" "}
              {p.price && " · " + p.area + " մ² · " + fmt(p.price) + " $"}
            </p>
          </>
        </Modal>
      )}
    </div>
  );
}
function Calc({ p }) {
  const usd = p?.type === 1,
    cur = usd ? " $" : " ֏",
    [f, set] = state([p?.price ?? 10000000, 0, 12, 10]);
  const [price, down, rate, years] = f.map(Number),
    loan = price - down;
  const valid =
    f.every((v) => v !== "" && Number.isFinite(+v)) &&
    price <= 1e14 &&
    loan > 0 &&
    down >= 0 &&
    rate >= 0 &&
    rate <= 100 &&
    years > 0 &&
    years <= 50 &&
    Number.isInteger(years);
  return (
    <div className="wrap page">
      <Back fallback={p ? linkTo(p) : home} />
      <h1>Հիփոթեքային հաշվիչ</h1>
      {p && (
        <a href={linkTo(p)}>
          {p.title} · {p.address}
        </a>
      )}
      <div className="fields">
        {[
          "Գույքի գին" + cur,
          "Կանխավճար" + cur,
          "Տարեկան տոկոսադրույք %",
          "Ժամկետ (տարի)",
        ].map((t, i) => (
          <label key={t}>
            {t}
            <input
              type="number"
              min={i === 3 ? 1 : 0}
              max={[1e14, price, 100, 50][i]}
              step={i === 3 ? 1 : "any"}
              value={f[i]}
              onChange={(e) =>
                set(f.map((v, k) => (i === k ? e.target.value : v)))
              }
            />
          </label>
        ))}
      </div>
      {p?.code && (
        <p>
          Գինը վերաբերում է միայն {p.code} բնակարանին։ Նախագծի մեկնարկային գինը
          ճշտեք կառուցապատողից։
        </p>
      )}
      {valid ? (
        <Payments
          loan={loan}
          cur={cur}
          price={price}
          down={down}
          years={years}
          rate={rate}
        />
      ) : (
        <p role="alert">
          Ստուգեք տվյալները։ Կանխավճարը պետք է փոքր լինի գնից, ժամկետը՝ 1–50
          ամբողջ տարի, տոկոսադրույքը՝ 0–100%։
        </p>
      )}
    </div>
  );
}
function Request({ p, owner }) {
  const [done, finish] = state(false);
  return done ? (
    <p role="status">Փորձնական ձևը լրացված է։ Տվյալներ չեն ուղարկվել։</p>
  ) : (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        finish(true);
      }}
    >
      <p>Նախատիպ․ հայտը չի ուղարկվում գործակալությանը։</p>
      {owner && <OwnerFields />}
      <label>
        Անուն
        <input required pattern=".*\S.*" />
      </label>
      <label>
        Հեռախոս
        <input
          required
          type="tel"
          pattern="[+]?[0-9]{8,15}"
          placeholder="+374XXXXXXXX"
        />
      </label>
      <label>
        Հաղորդագրություն
        <textarea
          required
          defaultValue={
            p
              ? "Հետաքրքրված եմ՝ " +
                p.title +
                " · " +
                (p.address || "") +
                (p.type ? " · ID " + p.id : "")
              : ""
          }
        />
      </label>
      <button className="primary">Ստուգել հայտը</button>
    </form>
  );
}
function Back({ fallback = home }) {
  return (
    <button
      className="back"
      onClick={() =>
        history.state?.from ? history.back() : (location.hash = fallback)
      }
    >
      <ArrowLeft />
      Հետ
    </button>
  );
}
function Developers({ id }) {
  const dev = developers.find((d) => d.id === id),
    projects = data.filter((p) => p.developer === id && !p.type);
  return (
    <div className="wrap page">
      <Back fallback={id ? "#developers" : home} />
      {dev ? (
        <>
          <div className="banner">
            <img src={"img/" + projects[0].img} alt="" />
            <div>
              <a href="#developers">
                Կառուցապատողներ <ChevronRight />
              </a>
              <h1>{dev.title}</h1>
            </div>
          </div>
          <h2>Նախագծեր մեր ցանկում</h2>
          <Grid items={projects} />
        </>
      ) : (
        <>
          <h1>Կառուցապատողներ</h1>
          <div className="devs">
            {developers.map((d) => {
              const list = data.filter((p) => p.developer === d.id);
              return (
                <a key={d.id} href={"#developer/" + d.id}>
                  <img src={"img/" + list[0].img} alt="" />
                  <div>
                    <h2>{d.title}</h2>
                    <span>{list.length} նախագիծ մեր ցանկում</span>
                  </div>
                  <ChevronRight />
                </a>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
const statuses = {
  sold: "Վաճառված",
  reserved: "Ամրագրված",
  available: "Հասանելի",
  unknown: "Հասանելիությունը ճշտել",
};
function Spec({ p }) {
  return (
    <div className="spec">
      {[
        [p.rooms, "սենյակ"],
        [p.area + " մ²", "մակերես"],
        [p.floor, "հարկ"],
      ].map(([v, k]) => (
        <div key={k}>
          <b>{v}</b>
          {k}
        </div>
      ))}
    </div>
  );
}
function UnitCard({ p }) {
  return (
    <article className="ucard">
      <a href={linkTo(p)}>
        <div className="thumb">
          <img src={"img/" + p.img} alt={p.code} />
        </div>
        <div className="copy">
          <b>{p.title}</b>
          <h3>{fmt(p.price)} ֏</h3>
          <small>
            {p.rooms} սենյակ · {p.area} մ² · Հարկ {p.floor}
          </small>
          <small className="wine">{statuses[p.status]}</small>
        </div>
      </a>
      <Like p={p} />
    </article>
  );
}
function PlanView({ plan, p }) {
  const [full, show] = state(false),
    [zoom, setZoom] = state(1);
  const title =
    projectById(plan.project).title + " · " + (p ? p.code : "Հատակագիծ");
  return (
    <>
      <button
        className="drawing"
        aria-label="Մեծացնել հատակագիծը"
        onClick={() => {
          setZoom(1);
          show(true);
        }}
      >
        <img alt={title} src={"img/" + plan.img} />
        <Maximize2 />
      </button>
      {full && (
        <Modal viewer title={title} close={() => show(false)}>
          <div className="zoom">
            <span>
              {plan.rooms} սենյակ · {plan.area} մ²{" "}
              {p && " · Հարկ " + p.floor + " · " + fmt(p.price) + " ֏"} ·
              Հյուրասենյակ՝ {plan.living} մ²
            </span>
            <div>
              <button
                disabled={zoom <= 1}
                aria-label="Փոքրացնել"
                onClick={() => setZoom(zoom - 0.5)}
              >
                −
              </button>
              <button
                className="resetZoom"
                aria-label="Վերականգնել չափը"
                onClick={() => setZoom(1)}
              >
                {zoom * 100}%
              </button>
              <button
                aria-label="Մեծացնել"
                disabled={zoom >= 3}
                onClick={() => setZoom(zoom + 0.5)}
              >
                +
              </button>
            </div>
          </div>
          <Drawing
            zoom={zoom}
            setZoom={setZoom}
            title={title}
            src={"img/" + plan.img}
          />
          {p ? (
            <a className="wine" href={linkTo(p)} onClick={() => show(false)}>
              Բնակարան {p.code}
              <ChevronRight />
            </a>
          ) : (
            <a
              className="wine"
              href={"#plan/" + plan.id}
              onClick={() => show(false)}
            >
              Հատակագծի էջ <ChevronRight />
            </a>
          )}
        </Modal>
      )}
    </>
  );
}
function Inventory({ project }) {
  const { open } = useApp(),
    list = apartments.filter(
      (p) => p.project === project.id && p.status !== "sold",
    ),
    layouts = plans.filter((t) => t.project === project.id);
  return (
    <section id="inventory">
      <h2>Բնակարաններ և հատակագծեր</h2>
      {list.map((p) => (
        <div className="inventoryRow" key={p.id}>
          <PlanView p={p} plan={layouts.find((t) => t.id === p.plan)} />
          <div>
            <a className="wine" href={"#plan/" + p.plan}>
              Հատակագիծ <ChevronRight />
            </a>
            <h2>
              <a href={linkTo(p)}>Բնակարան {p.code}</a>
            </h2>
            <Spec p={p} />
          </div>
          <div>
            <h2>{fmt(p.price)} ֏</h2>
            {statuses[p.status]}
            <a className="outline" href={linkTo(p)}>
              Դիտել բնակարանը <ChevronRight />
            </a>
          </div>
        </div>
      ))}
      {layouts
        .filter((t) => !list.some((p) => p.plan === t.id))
        .map((t) => (
          <a key={t.id} href={"#plan/" + t.id}>
            Հատակագիծ · {t.area} մ²
          </a>
        ))}
      {!list.length && (
        <>
          <p>
            Այս նախագծի համար մեր ցանկում դեռ բնակարան չկա։ Կարող եք ճշտել ազատ
            տարբերակներն ու հատակագծերը։
          </p>
          <button className="primary" onClick={() => open("request", project)}>
            Ճշտել տարբերակները
          </button>
        </>
      )}
    </section>
  );
}
function Apartment({ p }) {
  const plan = plans.find((t) => t.id === p.plan),
    project = projectById(p.project),
    { open } = useApp();
  return (
    <div className="wrap page">
      <Back fallback={linkTo(project)} />
      <div className="detail">
        <div>
          <PlanView plan={plan} p={p} />
          <a className="wine" href={"#plan/" + plan.id}>
            Դիտել հատակագիծը և բնակարանները <ChevronRight />
          </a>
        </div>
        <div className="info">
          <div className="row">
            <a className="wine" href={linkTo(project)}>
              {project.title}
              <ChevronRight />
            </a>
            <Like p={p} />
          </div>
          <h1>Բնակարան {p.code}</h1>
          <span>
            {p.place}, {p.address}
          </span>
          <Spec p={p} />
          <h2>{fmt(p.price)} ֏</h2>
          <b className="wine">{statuses[p.status]}</b>
          <p>Հյուրասենյակ՝ {plan.living} մ²</p>
          {p.status !== "sold" ? (
            <>
              <button className="primary" onClick={() => open("request", p)}>
                Հարցնել {p.code}-ի մասին
              </button>
              <a className="outline" href={"#calc/" + p.id}>
                <Calculator />
                Հիփոթեքային հաշվիչ
              </a>
            </>
          ) : (
            <a className="outline" href={linkTo(project)}>
              Այլ տարբերակներ
            </a>
          )}
        </div>
      </div>
      <MapPanel p={p} />{" "}
    </div>
  );
}
function LayoutPage({ plan }) {
  const project = projectById(plan.project),
    list = apartments.filter((p) => p.plan === plan.id && p.status !== "sold"),
    { open } = useApp();
  return (
    <div className="wrap page">
      <Back fallback={linkTo(project)} />
      <div className="detail">
        <div>
          <PlanView plan={plan} />
        </div>
        <div className="info">
          <a className="wine" href={linkTo(project)}>
            {project.title} <ChevronRight />
          </a>
          <h1>Հատակագիծ · {plan.area} մ²</h1>
          <p>
            {plan.rooms} սենյակ · Հյուրասենյակ՝ {plan.living} մ²
          </p>
          <h3>Այս հատակագծով բնակարաններ</h3>
          {list.map((p) => (
            <a className="unitLine" key={p.id} href={linkTo(p)}>
              <div>
                <b>
                  {p.code} · Հարկ {p.floor}
                </b>
                <br />
                {fmt(p.price)} ֏<br />
                <small>{statuses[p.status]}</small>
              </div>
              <ChevronRight />
            </a>
          ))}
          {!list.length && (
            <button
              className="primary"
              onClick={() => open("request", project)}
            >
              Ճշտել առկայությունը
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
const pages = {
  about: "Մեր մասին",
  contact: "Կապ",
  renovation: "Վերանորոգում",
  "submit-property": "Սեփականատիրոջ հայտ",
};
function OwnerFields() {
  return (
    <>
      <div className="fields">
        <label>
          Գործարք
          <select required>
            <option>Վաճառք</option>
            <option>Վարձակալություն</option>
          </select>
        </label>
        <label>
          Գույքի տեսակ
          <select required>
            <option>Բնակարան</option>
            <option>Տուն</option>
            <option>Կոմերցիոն տարածք</option>
            <option>Հողամաս</option>
          </select>
        </label>
        <label>
          Քաղաք և շրջան
          <input required pattern=".*\S.*" />
        </label>
        <label>
          Փողոց
          <input required pattern=".*\S.*" />
        </label>
        <label>
          Մակերես, մ²
          <input type="number" min=".01" step=".01" required />
        </label>
        <label>
          Սենյակներ
          <input type="number" min="0" />
        </label>
        <label>
          Ցանկալի գին
          <input type="number" min="1" required />
        </label>
        <label>
          Արժույթ
          <select>
            <option>֏</option>
            <option>$</option>
          </select>
        </label>
      </div>
      <label>
        Լուսանկարներ (ըստ ցանկության)
        <input type="file" accept="image/*" multiple />
      </label>
    </>
  );
}
function Service({ route }) {
  const { open } = useApp(),
    owner = route === "submit-property",
    ren = route === "renovation",
    contact = route === "contact";
  return (
    <div className="wrap page">
      <Back />
      {owner ? (
        <div className="owner">
          <h1>{pages[route]}</h1>
          <Request owner />
        </div>
      ) : (
        <div className="detail services">
          <div>
            <img
              alt=""
              src={
                "img/" +
                (ren ? "room3.webp" : contact ? "opus3.webp" : "hero.webp")
              }
            />
          </div>
          <div>
            <b>Respect Realty</b>
            <h1>{pages[route]}</h1>
            {contact ? (
              <>
                <a href="tel:+37491884000">
                  <Phone />
                  +374 91 884000
                </a>
                <a href="tel:+37443184000">
                  <Phone />
                  +374 43 184000
                </a>
                <a href="mailto:respectrealtygroup@gmail.com">
                  <Mail />
                  respectrealtygroup@gmail.com
                </a>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://yandex.com/maps/?text=" +
                    encodeURIComponent("Երևան Կարապետ Ուլնեցի 58/10Բ")
                  }
                >
                  <MapPin />
                  Կարապետ Ուլնեցի 58/10Բ
                </a>
                <button className="primary" onClick={() => open("request")}>
                  Թողնել հաղորդագրություն
                </button>
              </>
            ) : ren ? (
              <>
                <p>
                  Նշեք բնակարանի մակերեսը, ներկա վիճակը և ինչ եք ուզում փոխել։
                  Աշխատանքների ծավալը, արժեքն ու ժամկետը կարող եք ճշտել
                  մասնագետի հետ։
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    open("request", {
                      title: "Վերանորոգում",
                      address: "Մակերես, վիճակ և ցանկալի աշխատանքներ՝ ",
                    })
                  }
                >
                  Քննարկել վերանորոգումը
                </button>
              </>
            ) : (
              <>
                <p>
                  Respect Realty-ն անշարժ գույքի գործակալություն է Երևանում։
                  Օգնում ենք ընտրել նորակառույց կամ երկրորդային շուկայի
                  բնակարան, վաճառել կամ վարձակալել գույք։
                </p>
                <a href="#developers">
                  Մեր ցանկի կառուցապատողները <ChevronRight />
                </a>
                <a className="primary" href="#contact">
                  Կապ հաստատել
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function Missing() {
  return (
    <div className="wrap page empty">
      <h1>404 · Էջը չի գտնվել</h1>
      <a className="primary" href={home}>
        Գլխավոր էջ
      </a>
    </div>
  );
}

function App() {
  const [hash, setHash] = state(location.hash),
    [saved, save] = state(read),
    [modal, m] = state(null);
  const [path, q] = hash.slice(1).split("?"),
    [route, id] = path.split("/"),
    p = catalog.find((x) => x.id === id),
    f = cleanFilters(Object.fromEntries(new URLSearchParams(q)), catalog);
  effect(() => {
    history.scrollRestoration = "manual";
    const positions = new Map();
    let last = location.hash;
    function change() {
      positions.set(last, scrollY);
      const prev = last;
      last = location.hash;
      if (!history.state) history.replaceState({ from: prev || home }, "");
      m(null);
      setHash(last);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => scrollTo(0, positions.get(last) || 0)),
      );
    }
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  const open = (kind, p) => m({ kind, p }),
    close = () => m(null);
  function toggle(id) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(next);
    try {
      localStorage.setItem("respectFavorites", JSON.stringify(next));
    } catch {}
  }
  return (
    <context.Provider value={{ saved, toggle, open }}>
      <Shell>
        <div key={hash}>
          {path.split("/").length > 2 ||
          (!["item", "developer", "apartment", "plan", "calc"].includes(
            route,
          ) &&
            path.includes("/")) ? (
            <Missing />
          ) : route === "developers" ? (
            <Developers />
          ) : route === "developer" && developers.some((d) => d.id === id) ? (
            <Developers id={id} />
          ) : route === "plan" && plans.some((t) => t.id === id) ? (
            <LayoutPage plan={plans.find((t) => t.id === id)} />
          ) : route === "apartment" && p?.code ? (
            <Apartment p={p} />
          ) : pages[route] && Object.hasOwn(pages, route) ? (
            <Service route={route} />
          ) : route === "item" && p && !p.code ? (
            <Detail p={p} />
          ) : route === "calc" &&
            (!id || p?.code || p?.type === 1 || id === "opus") ? (
            <Calc
              p={id === "opus" ? apartments.find((u) => u.id === "c1-02") : p}
            />
          ) : route === "list" || route === "saved" ? (
            <List f={f} favorites={route === "saved"} />
          ) : !route || route === "home" ? (
            <Home />
          ) : (
            <Missing />
          )}
        </div>
      </Shell>
      {modal && (
        <Modal
          title={modal.kind === "menu" ? "Մենյու" : "Նոր հայտ"}
          close={close}
        >
          {modal.kind === "menu" ? (
            <div
              className="menu"
              onClick={(e) => {
                if (e.target.closest("a")) close();
              }}
            >
              {[
                home,
                href(),
                href(1),
                href(2),
                "#developers",
                "#saved",
                "#calc",
                ...Object.keys(pages).map((k) => "#" + k),
              ].map((h, i) => (
                <a href={h} key={h}>
                  {
                    [
                      "Գլխավոր",
                      ...heads,
                      "Կառուցապատողներ",
                      "Նախընտրածներ",
                      "Հիփոթեքային հաշվիչ",
                      ...Object.values(pages),
                    ][i]
                  }
                  <ChevronRight />
                </a>
              ))}
              <button className="primary" onClick={() => open("request")}>
                Նոր հայտ
              </button>
            </div>
          ) : (
            <>
              {!modal.p && (
                <a className="wine" href="#submit-property">
                  Վաճառել կամ վարձով տալ գույք <ChevronRight />
                </a>
              )}
              <Request p={modal.p} />
            </>
          )}
        </Modal>
      )}
    </context.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
