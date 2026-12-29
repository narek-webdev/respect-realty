import { Choice } from "./Choice.jsx";
import listings from "./listings.json";
import { RequestPage } from "./request.jsx";
import { Chat, Dock, Explorer, Reviews, useShelf } from "./explore.jsx";
import {
  Picker,
  Advanced,
  Rail,
  ProjectSlider,
  RenovationSlider,
  useReveals,
} from "./refine.jsx";
import { moreProjects, labels, values, rangeError } from "./catalog.js";
const asset = (name) => "img/" + name;
import { searches } from "./analytics.js";
import {
  Locale,
  useLocale,
  usePreferences,
  Preferences,
  Rate,
} from "./locale.jsx";
import { MapPanel, Drawing, Payments } from "./parts.jsx";
import { cleanFilters, normalizeCode } from "./market.js";
import { developers, profiles, plans, units, results } from "./market.js";
import React, { useState as state, useEffect as effect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUp,
  Heart,
  DoorOpen,
  CalendarDays,
  RotateCcw,
  Images,
  Layers,
  HousePlus,
  PaintRoller,
  Sparkles,
  ArrowUpRight,
  History,
  Map as MapIcon,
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
    cardImage:
      {
        opus: "opus-card.webp",
        gyur: "gyur-card.jpg",
        antar: "antar-card.jpg",
        firdus: "firdus-card.webp",
      }[id] || img,
    ...(type
      ? {
          kind: "Բնակարան",
          baths: 1,
          fresh: type === 1 ? "Այո" : "Ոչ",
          building: type === 1 ? "Մոնոլիտ" : "Քարե",
          floors: type === 1 ? 16 : 1,
        }
      : { verifiedAddress: profiles[id]?.address || address }),
  }),
);
const [archived] = data.splice(
  data.findIndex((p) => p.id === "2791"),
  1,
);
archived.archived = true;
data.push(...moreProjects, ...listings);
const projectById = (id) => data.find((p) => p.id === id && !p.type);
const apartments = units.map((u) => {
  const project = projectById(u.project),
    plan = plans.find((t) => t.id === u.plan && t.project === u.project);
  return {
    ...project,
    ...plan,
    ...u,
    kind: "Բնակարան",
    title: project.title + " · " + u.code,
    type: 0,
  };
});
const catalog = [...data, ...apartments];
const linkTo = (p) => (p.code ? "#apartment/" + p.id : "#item/" + p.id);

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
function Like({ p, duplicate = false }) {
  const { tr } = useLocale();
  const { saved, toggle } = useApp(),
    on = saved.includes(p.id);
  return (
    <button
      tabIndex={duplicate ? -1 : undefined}
      className={"like " + (on ? "on" : "")}
      aria-label={
        on ? tr("Հեռացնել նախընտրածներից") : tr("Պահպանել") + " " + tr(p.title)
      }
      aria-pressed={on}
      onClick={() => toggle(p.id)}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
function RecentList() {
  const { tr } = useLocale(),
    { recent, setRecent } = useApp();
  const items = recent
    .map((id) => catalog.find((p) => p.id === id))
    .filter(Boolean);
  return (
    <div className="wrap page collection">
      <h1>{tr("Վերջերս դիտված գույքեր")}</h1>
      <div className="shelfLinks">
        <a href={href()}>{tr("Նորակառույցներ")}</a>
        <a href={href(1)}>{tr("Վաճառք")}</a>
        <a href={href(2)}>{tr("Վարձակալություն")}</a>
        {!!items.length && (
          <button onClick={() => setRecent([])}>{tr("Մաքրել")}</button>
        )}
      </div>
      {items.length ? (
        <Grid items={items} />
      ) : (
        <div className="empty">
          <History aria-hidden="true" />
          <p>{tr("Դեռ դիտված գույք չկա։")}</p>
          <a className="primary" href={href(1)}>
            {tr("Դիտել գույքերը")}
            <ChevronRight />
          </a>
        </div>
      )}
    </div>
  );
}
function FooterGroup({ title, children, contact = false }) {
  const [expanded, toggle] = state(contact);
  const id = React.useId();
  return (
    <div className={contact ? "footContact" : "footGroup"}>
      <b>{title}</b>
      <button
        className="footToggle"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        {title}
        <ChevronDown aria-hidden="true" />
      </button>
      <section id={id} className="footItems">
        {children}
      </section>
    </div>
  );
}
function ReturnTop() {
  const { tr } = useLocale();
  const [visible, show] = state(false);
  effect(() => {
    const scroll = () => show(scrollY > innerHeight * 1.5);
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, []);
  return visible ? (
    <button
      className="returnTop"
      aria-label={tr("Վերադառնալ վերև")}
      onClick={() => {
        document.querySelector("header .brand")?.focus({ preventScroll: true });
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }}
    >
      <ArrowUp />
    </button>
  ) : null;
}
function Shell({ children, current, route, market }) {
  const active =
    current?.type ??
    (["list", "map"].includes(route)
      ? market
      : ["plan", "developer", "developers"].includes(route)
        ? 0
        : null);
  const { tr } = useLocale();
  const { saved, open } = useApp();
  return (
    <>
      <button
        type="button"
        className="skipLink"
        onClick={() => document.getElementById("content")?.focus()}
      >
        {tr("Անցնել բովանդակությանը")}
      </button>
      <header>
        <div className="wrap bar">
          {logo}
          <nav>
            {[1, 2, 0].map((type) => (
              <a
                key={type}
                href={href(type)}
                aria-current={type === active ? "page" : undefined}
              >
                {tr(heads[type])}
              </a>
            ))}
          </nav>
          <div className="tools">
            <Preferences />
            <a
              className="fav"
              aria-current={route === "saved" ? "page" : undefined}
              aria-label={tr("Նախընտրածներ") + " " + saved.length}
              href="#saved"
            >
              <Heart />
              {saved.length > 0 && <b>{saved.length}</b>}
            </a>
            <button
              className="primary"
              aria-label={tr("Նոր հայտ")}
              onClick={() =>
                open("request", current?.archived ? null : current)
              }
            >
              <Plus />
              <span>{tr("Նոր հայտ")}</span>
            </button>
            <a
              className="call"
              aria-label={tr("Զանգել") + " +374 91 884000"}
              href="tel:+37491884000"
            >
              <Phone />
              <span>+374 91 884000</span>
            </a>
            <button aria-label={tr("Մենյու")} onClick={() => open("menu")}>
              <Menu size={26} />
            </button>
          </div>
        </div>
      </header>
      <main>
        <div id="content" tabIndex={-1}>
          {children}
        </div>
      </main>
      <footer>
        <div className="wrap foot">
          {logo}
          <FooterGroup title={tr("Անշարժ գույք")}>
            {heads.map((t, i) => (
              <a key={i} href={href(i)}>
                {tr(t)}
              </a>
            ))}
            <a href="#developers">{tr("Կառուցապատողներ")}</a>
          </FooterGroup>
          <FooterGroup title={tr("Ծառայություններ")}>
            {Object.entries(pages).map(([k, v]) => (
              <a key={k} href={"#" + k}>
                {tr(v)}
              </a>
            ))}
            <a href="#calc">{tr("Հիփոթեքային հաշվիչ")}</a>
            <a href="#saved">{tr("Նախընտրածներ")}</a>
            <a href="#recent">{tr("Վերջերս դիտված գույքեր")}</a>
            <button onClick={() => open("request")}>{tr("Նոր հայտ")}</button>
          </FooterGroup>
          <FooterGroup contact title={tr("Կապ")}>
            <Chat p={current} />
            <a href="tel:+37491884000">
              <Phone />
              +374 91 884000
            </a>
            <a href="mailto:respectrealtygroup@gmail.com">
              <Mail />
              respectrealtygroup@gmail.com
            </a>
          </FooterGroup>
        </div>
        <div className="wrap copyright">
          <Rate />
          {tr("© Respect Realty · Փորձնական տարբերակ")}
        </div>
      </footer>
      <ReturnTop />
      {route !== "request" && route !== "submit-property" && (
        <Dock p={current} open={open} />
      )}
    </>
  );
}
function Modal({ close, title, children, big, viewer, filters }) {
  const { tr } = useLocale();
  const ref = useRef();
  effect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      className={
        filters ? "filterDialog" : viewer ? "viewer" : big ? "big" : ""
      }
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button type="button" aria-label={tr("Փակել")} onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function SearchBar({ initial = {}, compact = false, mapMode = false }) {
  const { tr, symbol, display, base } = useLocale();
  const [f, set] = state(initial),
    [more, show] = state(false),
    [draft, changeDraft] = state({}),
    [error, fail] = state(""),
    type = +f.type || 0;
  const edit = (v) => {
    changeDraft(v);
    fail("");
  };
  const budgets = useRef({});
  // The URL and each market's draft always keep the original listing currency.
  // Include an item when the user enters its displayed (rounded) price.
  function budget(value) {
    if (value === "") return "";
    const original = Number(base(value, type));
    const limit = catalog.reduce(
      (max, p) =>
        p.type === type &&
        p.price &&
        Number(display(p.price, type)) === Number(value)
          ? p.price
          : max,
      original,
    );
    return String(Number(limit.toPrecision(15)));
  }
  function switchMarket(i) {
    if (i === type) return;
    budgets.current[type] = f;
    fail("");
    const next = {
      ...budgets.current[i],
      type: i,
      place: f.place || "",
      code: "",
    };
    set(next);
    if (compact) apply(next);
  }
  const extraCount = Object.keys(labels).filter(
    (k) => k !== "place" && (compact || k !== "max") && f[k],
  ).length;
  function submit(e) {
    e.preventDefault();
    const raw = more ? draft : f;
    if (
      !raw.code?.trim() &&
      [
        ...e.currentTarget.querySelectorAll(more ? "dialog input" : "input"),
      ].some((el) => el.validity.badInput)
    )
      return fail("Մուտքագրեք զրո կամ դրական թիվ։");
    apply(raw);
  }
  function apply(raw) {
    if (rangeError(raw)) return fail(rangeError(raw));
    fail("");
    const next = cleanFilters(raw, catalog);
    set(next);
    show(false);
    location.hash = href(next.type ?? type, next).replace(
      "#list",
      mapMode ? "#map" : "#list",
    );
  }
  return (
    <form
      className={"searchbox " + (compact ? "compact" : "")}
      noValidate
      onSubmit={submit}
      onChange={() => fail("")}
    >
      <div className="mobMarket">
        <button
          type="button"
          aria-pressed={type !== 2}
          onClick={() => {
            if (type === 2) switchMarket(0);
          }}
        >
          {tr("Գնել")}
        </button>
        <button
          type="button"
          aria-pressed={type === 2}
          onClick={() => switchMarket(2)}
        >
          {tr("Վարձակալել")}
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
              <span className="marketName">{tr(t)}</span>
              {compact && <span className="marketShort">{tr(heads[i])}</span>}
            </button>
          );
        })}
      </div>
      <div className="controls">
        <Picker
          quick
          onDone={compact ? () => apply(f) : undefined}
          field="place"
          value={f.place}
          change={(place) => {
            fail("");
            set({ ...f, code: "", place });
          }}
        />
        <div className="price">
          <span>{symbol(type)}</span>
          <input
            aria-label={
              type === 2 ? tr("Առավելագույն վարձ") : tr("Առավելագույն գին")
            }
            min="0"
            type="number"
            placeholder={
              type === 2 ? tr("Մինչև (վարձ)") : tr("Առավելագույն գին")
            }
            step="any"
            value={display(f.max, type)}
            onChange={(e) =>
              set({ ...f, code: "", max: budget(e.target.value) })
            }
          />
        </div>
        <button
          type="button"
          className="extra"
          data-active={extraCount > 0}
          onClick={() => {
            edit(f);
            show(true);
          }}
        >
          <SlidersHorizontal />
          {tr("Ֆիլտրեր")} {extraCount > 0 && <strong>{extraCount}</strong>}
        </button>
        <button className="find">
          <Search />
          {tr("Որոնել")}
        </button>
      </div>
      {!more && error && <p role="alert">{tr(error)}</p>}
      {more && (
        <Modal
          filters
          title={tr("Բոլոր ֆիլտրերը")}
          close={() => {
            show(false);
            fail("");
          }}
        >
          <Advanced
            draft={draft}
            edit={edit}
            error={error}
            budget={budget}
            qty={results(data, apartments, cleanFilters(draft, catalog)).length}
          />
        </Modal>
      )}
    </form>
  );
}
function ListingCard({ p }) {
  const { tr, money } = useLocale();
  const rental = p.type === 2;
  return (
    <article className="listingCard">
      <a href={linkTo(p)}>
        <div className="thumb">
          <img
            loading="lazy"
            src={asset(p.cardImage || p.img)}
            alt={tr(p.title)}
          />
          <b className={rental ? "dealBadge rental" : "dealBadge"}>
            {tr(heads[p.type])}
            {p.exclusive ? " · Exclusive" : ""}
          </b>
        </div>
        <div className="listingBody">
          <div className="listingPrice">
            <h3>{money(p.price, p.type)}</h3>
            <small>ID {p.id}</small>
          </div>
          <div className="listingAddress">
            <MapPin aria-hidden="true" />
            <span>
              {tr(p.place)}, {tr(p.address)}
            </span>
          </div>
          <div className="listingFacts">
            <span>
              <DoorOpen aria-hidden="true" />
              <span>
                {p.rooms} {tr("սենյակ")}
              </span>
            </span>
            <span>
              <Maximize aria-hidden="true" />
              <span>
                {p.area} {tr("մ²")}
              </span>
            </span>
            <span>
              <Layers aria-hidden="true" />
              <span>
                {p.floor != null
                  ? p.floors
                    ? p.floor + "/" + p.floors
                    : p.floor
                  : "—"}{" "}
                {tr("հարկ")}
              </span>
            </span>
          </div>
          <div className="listingMeta">
            <Building2 aria-hidden="true" />
            {tr(p.kind)} · {tr(p.building)}
          </div>
          {rental && <small className="rentNote">{tr("Ժամկետը ճշտել")}</small>}
        </div>
      </a>
      <Like p={p} />
    </article>
  );
}
function Card({ p }) {
  const { tr, money } = useLocale();
  if (p.code) return <UnitCard p={p} />;
  if (p.type) return <ListingCard p={p} />;
  const developer = developers.find((d) => d.id === p.developer);
  const unit = apartments.find((a) => a.project === p.id);
  return (
    <article className="projectCard">
      <a href={linkTo(p)}>
        <div className="thumb">
          <img
            loading="lazy"
            src={asset(p.cardImage || p.img)}
            alt={tr(p.title)}
          />
        </div>
        <div className="copy">
          <h3>{p.price ? money(p.price, p.type) : tr(p.title)}</h3>
          <div>
            <MapPin aria-hidden="true" />
            {tr(p.place)}
          </div>
          <small className="projectMeta">
            <span className="projectPartners">
              {developer && (
                <span className="projectDatum">
                  <Building2 aria-hidden="true" />
                  <span>{developer.title}</span>
                </span>
              )}
              {p.year && (
                <span className="projectDatum">
                  <CalendarDays aria-hidden="true" />
                  <span>{p.year}</span>
                </span>
              )}
            </span>
            {unit ? (
              <span className="projectOffer">
                <span>
                  {tr("Ցանկում")} · {unit.area} {tr("մ²")}
                </span>
                <strong>{money(unit.price, 0)}</strong>
                <span>
                  {money(unit.price / unit.area, 0)}/{tr("մ²")}
                </span>
              </span>
            ) : (
              <span className="projectStreet">
                <span>{tr(p.address)}</span>
                <ChevronRight aria-hidden="true" />
              </span>
            )}
          </small>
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
function showLocation() {
  const panel = document.getElementById("location");
  panel?.scrollIntoView({ block: "start" });
  panel?.querySelector("a")?.focus({ preventScroll: true });
}
const serviceCards = [
  [
    HousePlus,
    "Անշարժ գույքի գնում",
    "Համեմատեք բնակարանները, տներն ու կոմերցիոն տարածքները։ Մեր մասնագետը կօգնի ընտրել գույքը և կուղեկցի մինչև գործարքի ավարտը։",
    href(1),
    "Դիտել վաճառքի գույքերը",
  ],
  [
    PaintRoller,
    "Վերանորոգման ծառայություններ",
    "Կատարում ենք ինչպես կոսմետիկ, այնպես էլ ամբողջական վերանորոգում։ Նախապես համաձայնեցնում ենք նյութերը, բյուջեն և ժամկետները։",
    "#renovation",
    "Դիտել աշխատանքները",
  ],
  [
    KeyRound,
    "Անշարժ գույքի վարձակալություն",
    "Գտեք վարձով բնակարան կամ աշխատանքային տարածք՝ ըստ ձեր բյուջեի, նախընտրած շրջանի և անհրաժեշտ մակերեսի։",
    href(2),
    "Դիտել վարձով գույքերը",
  ],
  [
    Sparkles,
    "Մաքրության ծառայություններ",
    "Մաքրում ենք բնակարաններ և առևտրային տարածքներ։ Մեր թիմի հետ ճշտեք աշխատանքների ծավալը և ձեզ հարմար օրը։",
    "https://www.instagram.com/respect_cleaning_services",
    "Կապվել Instagram-ում",
  ],
];
function HomeServices() {
  const { tr } = useLocale();
  return (
    <section className="offering" aria-labelledby="serviceTitle">
      <h2 id="serviceTitle">{tr("Մեր ծառայությունները")}</h2>
      <div className="serviceGrid">
        {serviceCards.map(([Icon, title, body, to, cta]) => {
          const external = to.startsWith("https:");
          return (
            <article key={title}>
              <Icon aria-hidden="true" />
              <h3>{tr(title)}</h3>
              <p>{tr(body)}</p>
              <a
                className="serviceLink"
                href={to}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {tr(cta)}
                {external ? <ArrowUpRight /> : <ChevronRight />}
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
function Home() {
  const { tr } = useLocale();
  return (
    <>
      <div className="hero searchHero">
        <img
          alt=""
          src={asset("hero.webp")}
          srcSet={
            asset("hero-small.webp") + " 768w, " + asset("hero.webp") + " 1600w"
          }
          sizes="100vw"
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>{tr("Ձեր ապագայի ճիշտ հասցեն")}</h1>
          <SearchBar />
        </div>
      </div>
      <section className="newHomes">
        <div className="newHead">
          <h2>{tr("Նորակառույցներ")}</h2>
          <a href="#map?type=0">
            <MapIcon />
            {tr("Քարտեզ")}
          </a>
          <a href={href()}>
            {tr("Տեսնել բոլորը")}
            <ChevronRight />
          </a>
        </div>
        <ProjectSlider
          slides={data
            .filter((p) => !p.type)
            .map((p) => ({
              p,
              src: asset(p.cardImage || p.img),
              title: tr(p.title),
              href: linkTo(p),
            }))}
          actions={(p) => <Like p={p} />}
        />
      </section>
      <div className="wrap group homeSections">
        <div className="shortcuts">
          <a href="#developers">
            <Building2 />
            {tr("Կառուցապատողներ")} <ChevronRight />
          </a>
          <a href={href(0, { view: "units" })}>
            <House />
            {tr("Բնակարաններ կառուցապատողից")} <ChevronRight />
          </a>
        </div>
        <div className="marketPair">
          {[1, 2].map((type) => (
            <section key={type}>
              <div className="row">
                <h2>{tr(heads[type])}</h2>
                <a href={href(type)}>
                  {tr("Տեսնել բոլորը")}
                  <ChevronRight />
                </a>
              </div>
              <Grid items={data.filter((p) => p.type === type).slice(0, 4)} />
            </section>
          ))}
        </div>
        <RecentHome />
        <Rail title={tr("Կառուցապատողներ")} all="#developers">
          {developers.map((d) => (
            <a
              className="devTile"
              data-brand={d.id}
              key={d.id}
              href={"#developer/" + d.id}
            >
              <img src={asset(d.logo)} loading="lazy" alt={d.title} />
            </a>
          ))}
        </Rail>
        <HomeServices />
        <Reviews />
      </div>
    </>
  );
}
function RecentHome() {
  const { tr } = useLocale(),
    { recent } = useApp();
  if (!recent.length) return null;
  return (
    <section className="recentHome">
      <div className="row">
        <h2>{tr("Վերջերս դիտված գույքեր")}</h2>
        <a href="#recent">{tr("Տեսնել բոլորը")}</a>
      </div>
      <Grid
        items={recent.slice(0, 4).map((id) => catalog.find((p) => p.id === id))}
      />
    </section>
  );
}
function Alternatives({ f }) {
  const { tr } = useLocale();
  const keys = {
    ...Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, tr(v)])),
    max: tr("գնի սահմանը"),
    place: tr("շրջանի պայմանը"),
    rooms: tr("սենյակների թիվը"),
    area: tr("մակերեսի պայմանը"),
    project: tr("նախագծի ընտրությունը"),
    code: tr("կոդը"),
  };
  const links = Object.entries(keys)
    .filter(([k]) => f[k])
    .map(([k, label]) => {
      const less = { ...f, [k]: "" };
      const count = results(data, apartments, less).length;
      return (
        count > 0 && (
          <a className="wine" key={k} href={href(f.type, less)}>
            {tr("Հանել")} {label} · {count} {tr("արդյունք")} <ChevronRight />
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
          {tr("Դիտել բաժնի մյուս առաջարկները")}
        </a>
      )}
    </div>
  );
}
function ExampleStock({ sold }) {
  const { tr } = useLocale();
  return (
    <details className="exampleStock">
      <summary>{tr("Ցուցադրական օրինակներ")}</summary>
      <p>{tr("Սրանք հորինված օրինակներ են և չեն վաճառվում։")}</p>
      {["available", "reserved", ...(sold ? ["sold"] : [])].map((key, i) => (
        <div key={key}>
          <b>DEMO-0{i + 1}</b>
          <span>
            {2 + i} {tr("սենյակ")} · {48 + i * 12} {tr("մ²")}
          </span>
          <strong>{tr(statuses[key])}</strong>
        </div>
      ))}
      {!sold && (
        <small>
          {tr("Վաճառված օրինակը տեսնելու համար միացրեք վերևի վանդակը։")}
        </small>
      )}
    </details>
  );
}
function List({ f, favorites, mapMode }) {
  const dest = (type, params) =>
    mapMode ? href(type, params).replace("#list", "#map") : href(type, params);
  const { tr, money } = useLocale();
  const { saved } = useApp(),
    type = +f.type || 0,
    code = f.code?.trim().toLowerCase();
  const selected = data.find((p) => !p.type && p.title === f.project);
  const items = favorites
    ? catalog.filter((p) => saved.includes(p.id))
    : results(data, apartments, f);
  return (
    <div className={"wrap page catalogPage" + (mapMode ? " mapPage" : "")}>
      <div className="catalogHeading">
        <h1>
          {favorites
            ? tr("Նախընտրածներ")
            : code
              ? tr("Որոնում ըստ կոդի")
              : tr(heads[type])}
        </h1>
        {!favorites && (
          <div className="shelfLinks">
            <a
              className="mapToggle"
              href={
                mapMode ? href(type, f) : href(type, f).replace("#list", "#map")
              }
            >
              {mapMode ? <LayoutGrid /> : <MapIcon />}
              {tr(mapMode ? "Ցանկ" : "Քարտեզ")}
            </a>
            <a href="#recent">
              <History />
              {tr("Վերջերս դիտված գույքեր")}
            </a>
          </div>
        )}
      </div>
      {!favorites && (
        <>
          <SearchBar initial={f} compact mapMode={mapMode} />
          {!type && !code && (
            <div className="switchRow">
              <div className="seg">
                {["projects", "units"].map((v, i) => (
                  <a
                    key={v}
                    aria-current={
                      (f.view || "projects") === v ? "page" : undefined
                    }
                    href={dest(0, { ...f, view: v })}
                  >
                    {i ? tr("Բնակարաններ") : tr("Նախագծեր")}
                  </a>
                ))}
              </div>
              {f.view === "units" ? (
                <label className="sold">
                  <input
                    type="checkbox"
                    checked={f.sold === "1"}
                    onChange={(e) =>
                      (location.hash = dest(0, {
                        ...f,
                        sold: e.target.checked ? "1" : "0",
                      }))
                    }
                  />
                  {tr("Ցույց տալ նաև վաճառվածները")}
                </label>
              ) : (
                <a className="wine" href="#developers">
                  <Building2 />
                  {tr("Կառուցապատողներ")} <ChevronRight />
                </a>
              )}
            </div>
          )}
          <div className="chips">
            {Object.entries(labels).flatMap(([k, label]) =>
              values(f[k]).map((v) => {
                const caption =
                  k === "max" && type === 2 ? "Առավելագույն վարձ" : label;
                const text = ["max", "min"].includes(k)
                  ? money(+v, type)
                  : tr(v);
                return (
                  <a
                    key={k + v}
                    aria-label={tr("Հանել") + " · " + tr(caption) + " " + text}
                    href={dest(type, {
                      ...f,
                      [k]: values(f[k])
                        .filter((x) => x !== v)
                        .join("|"),
                    })}
                  >
                    {tr(caption)} · {text}
                    <X />
                  </a>
                );
              }),
            )}
            {Object.keys(labels).some((k) => f[k]) && (
              <a
                className="clearFilters"
                href={dest(type, f.view ? { view: f.view } : {})}
              >
                <RotateCcw aria-hidden="true" />
                {tr("Մաքրել")}
              </a>
            )}
          </div>
        </>
      )}
      {f.view === "units" && !code && !mapMode && !favorites && (
        <ExampleStock sold={f.sold === "1"} />
      )}
      <Rate />
      <div className="resultBar">
        <p role="status">
          {items.length} {tr("արդյունք")}{" "}
          {!favorites &&
          !type &&
          !code &&
          f.view !== "units" &&
          (f.rooms || f.area || f.max || f.areaMax || f.min || f.kind)
            ? tr("· Ըստ բնակարանների տվյալների")
            : ""}
        </p>
        {!!type && !favorites && !code && (
          <>
            <label className="catalogOrder">
              <span>{tr("Դասավորել")}</span>
              <Choice
                aria-label={tr("Դասավորել")}
                value={f.sort || ""}
                onChange={(e) =>
                  (location.hash = dest(type, { ...f, sort: e }))
                }
              >
                {Object.entries({
                  "": "Ըստ կատալոգի",
                  price: "Գին՝ աճման կարգով",
                  priceDesc: "Գին՝ նվազման կարգով",
                  area: "Մակերես՝ աճման կարգով",
                  areaDesc: "Մակերես՝ նվազման կարգով",
                }).map(([k, v]) => (
                  <option key={k} value={k}>
                    {tr(v)}
                  </option>
                ))}
              </Choice>
            </label>
          </>
        )}
      </div>
      {items.length ? (
        <>
          {mapMode ? (
            <Explorer items={items} linkTo={linkTo} asset={asset} />
          ) : (
            <Grid items={items} />
          )}
        </>
      ) : (
        <div className="empty">
          {favorites ? (
            <Heart aria-hidden="true" />
          ) : (
            <Search aria-hidden="true" />
          )}
          <h2>
            {favorites
              ? tr("Դեռ գույք չեք պահպանել")
              : tr("Համապատասխան արդյունք չկա")}
          </h2>
          {!favorites && <Alternatives f={f} />}
          {!type && !favorites && (
            <p>
              <a className="wine" href={selected ? linkTo(selected) : href()}>
                {selected
                  ? tr("Դիտել") +
                    " " +
                    tr(selected.title) +
                    " " +
                    tr("նախագիծը")
                  : tr("Տեսնել բոլոր նախագծերը")}{" "}
                <ChevronRight />
              </a>
            </p>
          )}
          <a
            className="primary"
            href={
              favorites ? href(1) : href(type, f.view ? { view: f.view } : {})
            }
          >
            {favorites ? tr("Դիտել գույքերը") : tr("Մաքրել պայմանները")}
          </a>
        </div>
      )}
    </div>
  );
}
function Detail({ p }) {
  const { tr, money } = useLocale();
  const { open } = useApp(),
    [i, set] = state(0),
    [full, view] = state(false),
    [overview, setOverview] = state(false),
    dev = developers.find((d) => d.id === p.developer);
  const turn = (n) => set((v) => (v + n + p.pics.length) % p.pics.length);
  const thumbs = useRef(null);
  effect(() => {
    const strip = thumbs.current,
      selected = strip?.children[i];
    if (!selected) return;
    const delta =
      selected.getBoundingClientRect().left -
      strip.getBoundingClientRect().left;
    if (delta < 0 || delta + selected.offsetWidth > strip.clientWidth)
      strip.scrollLeft +=
        delta - (strip.clientWidth - selected.offsetWidth) / 2;
  }, [i]);
  const title = tr(p.title) + " · " + tr(p.place);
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
          <button aria-label={tr("Նախորդ")} onClick={() => turn(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label={tr("Հաջորդ")} onClick={() => turn(1)}>
            <ChevronRight />
          </button>
          <span aria-live="polite">
            <Images aria-hidden="true" />
            {i + 1} / {p.pics.length}
          </span>
        </>
      )}
    </div>
  );
  return (
    <div className="wrap page propertyPage">
      <button
        className="back"
        onClick={() =>
          history.state?.from ? history.back() : (location.hash = href(p.type))
        }
      >
        <ArrowLeft />
        {tr("Հետ")}
      </button>
      <div className="detail">
        <div>
          {gallery}
          {p.pics.length > 1 && (
            <div className="galleryTools">
              <button
                className="photoGridButton"
                onClick={() => {
                  setOverview(true);
                  view(true);
                }}
                aria-label={tr("Բոլոր նկարները")}
              >
                <LayoutGrid />
                <span>{p.pics.length}</span>
              </button>
              <div className="mini" ref={thumbs}>
                {p.pics.map((pic, n) => (
                  <button
                    aria-label={tr("Նկար") + " " + (n + 1)}
                    aria-pressed={n === i}
                    key={pic}
                    onClick={() => set(n)}
                  >
                    <img src={"img/" + pic} alt="" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="info">
          <div className="row">
            <b>
              {tr(heads[p.type])} {p.price ? " · ID " + p.id : ""}
            </b>
            {!p.archived && <Like p={p} />}
          </div>
          <h1>{tr(p.title)}</h1>
          <button type="button" className="address" onClick={showLocation}>
            <MapPin />
            <span>
              {tr(p.place)}, {tr(p.address)}
            </span>
          </button>
          {p.price ? (
            <>
              <div className="detailPrice">
                <h2>{money(p.price, p.type)}</h2>
                <small>
                  {tr(p.kind)} ·{" "}
                  {p.type === 1
                    ? money(p.price / p.area, p.type) + "/" + tr("մ²")
                    : tr("Վճարման ժամկետը ճշտել")}
                </small>
              </div>
              <div className="listingFacts detailFacts">
                <span>
                  <DoorOpen aria-hidden="true" />
                  {p.rooms} {tr("սենյակ")}
                </span>
                <span>
                  <Maximize aria-hidden="true" />
                  {p.area} {tr("մ²")}
                </span>
                <span>
                  <Layers aria-hidden="true" />
                  {tr("Հարկ")}{" "}
                  {p.floor ? p.floor + (p.floors ? "/" + p.floors : "") : "—"}
                </span>
              </div>
              <dl className="facts">
                {[
                  ["Շինության տիպ", tr(p.building)],
                  ["Սանհանգույցներ", p.baths],
                  ["Նորակառույց", tr(p.fresh)],
                  ["Շենքի հարկերի քանակ", p.floors],
                ]
                  .filter(([, val]) => val != null)
                  .map(([key, val]) => (
                    <div key={key}>
                      <dt>{tr(key)}</dt>
                      <dd>{val}</dd>
                    </div>
                  ))}
              </dl>
              <small className="verifyProperty">
                {tr("Պատշգամբի և վերանորոգման տվյալները ճշտեք գործակալի հետ։")}
              </small>
              {p.source && p.id !== "s113" && (
                <a
                  className="wine"
                  href={p.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Respect Realty <ArrowUpRight />
                </a>
              )}
              {p.archived && <strong>{tr("Արխիվային հայտարարություն")}</strong>}
              {(p.archived || p.review) && (
                <p>{tr("Տվյալները ճշտեք գործակալի հետ։")}</p>
              )}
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
                <strong className="year">
                  {tr("Նախատեսվող ավարտը՝")} {p.year} {tr("թ․")}
                </strong>
              )}
              {tr("Կառուցման փուլում")} · {tr(p.summary || p.address)}
            </p>
          )}
          <button className="primary" onClick={() => open("request", p)}>
            {p.type === 1
              ? tr("Պայմանավորվել այցի մասին")
              : tr("Ճշտել հասանելիությունը")}
          </button>
          {!p.type && (
            <button
              className="outline"
              onClick={() =>
                document.getElementById("inventory").scrollIntoView()
              }
            >
              {tr("Բնակարաններ և հատակագծեր")} <ChevronDown />
            </button>
          )}
          {p.type === 1 && (
            <a className="outline" href={"#calc/" + p.id}>
              <Calculator />
              {tr("Հիփոթեքային հաշվիչ")}
            </a>
          )}
        </div>
      </div>
      {!p.type && <Inventory project={p} />}
      <MapPanel p={p} />
      <h2>{tr("Նման առաջարկներ")}</h2>
      <Grid
        items={data
          .filter((x) => x.type === p.type && x.id !== p.id)
          .sort(
            (a, b) =>
              Number(b.place === p.place) - Number(a.place === p.place) ||
              Number(b.kind === p.kind) - Number(a.kind === p.kind) ||
              Math.abs((a.price || 0) - (p.price || 0)) -
                Math.abs((b.price || 0) - (p.price || 0)),
          )
          .slice(0, 3)}
      />
      {full && (
        <Modal
          close={() => {
            view(false);
            setOverview(false);
          }}
          big
          title={title}
        >
          {overview ? (
            <div className="photoGrid">
              {p.pics.map((pic, n) => (
                <button
                  key={pic}
                  aria-label={tr("Նկար") + " " + (n + 1)}
                  aria-pressed={i === n}
                  onClick={() => {
                    set(n);
                    setOverview(false);
                  }}
                >
                  <img src={asset(pic)} alt="" />
                </button>
              ))}
            </div>
          ) : (
            <>
              {gallery}
              {p.pics.length > 1 && (
                <button
                  className="gridReturn"
                  onClick={() => setOverview(true)}
                >
                  <LayoutGrid />
                  {tr("Բոլոր նկարները")}
                </button>
              )}
              <p>
                {tr(p.address)}{" "}
                {p.price &&
                  " · " +
                    p.area +
                    " " +
                    tr("մ² ·") +
                    " " +
                    money(p.price, p.type)}
              </p>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
function MoneyField({ value, change }) {
  const [draft, setDraft] = state(null);
  const formatted = String(value).replace(/^\d+/, (digits) =>
    digits.replace(/\B(?=(\d{3})+(?!\d))/g, " "),
  );
  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft ?? formatted}
      onFocus={(e) => {
        setDraft(String(value));
        e.target.select();
      }}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const raw = e.target.value.replace(/\s/g, "").replace(",", ".");
        if (!/^\d*(?:\.\d*)?$/.test(raw)) return;
        setDraft(raw);
        change(raw === "." ? "" : raw);
      }}
    />
  );
}
function Calc({ p }) {
  const { tr, symbol, display, base } = useLocale();
  const type = p?.type || 0,
    cur = " " + symbol(type),
    [f, set] = state([p?.price ?? 10000000, 0, 12, 10]);
  const [price, down, rate, years] = f.map(Number),
    loan = price - down;
  const issue = !f.every((v) => v !== "" && Number.isFinite(+v))
    ? 0
    : price <= 0 || price > 1e14
      ? 1
      : down < 0 ||
          loan <= 0 ||
          Number(display(price, type)) <= Number(display(down, type))
        ? 2
        : rate < 0 || rate > 100
          ? 3
          : years < 1 || years > 50 || !Number.isInteger(years)
            ? 4
            : -1;
  const messages = [
    "Լրացրեք հաշվիչի բոլոր դաշտերը։",
    "Գույքի գինը պետք է դրական լինի և չգերազանցի հաշվիչի սահմանաչափը։",
    "Կանխավճարը պետք է լինի զրո կամ դրական թիվ՝ գույքի գնից փոքր։",
    "Տարեկան տոկոսադրույքը պետք է լինի 0–100%։",
    "Վարկի ժամկետը նշեք ամբողջ տարիներով՝ 1-ից 50։",
  ];
  return (
    <div className="wrap page">
      <Back fallback={p ? linkTo(p) : home} />
      <h1>{tr("Հիփոթեքային հաշվիչ")}</h1>
      {p && (
        <a href={linkTo(p)}>
          {tr(p.title)} · {tr(p.address)}
        </a>
      )}
      <div className="fields">
        {[
          tr("Գույքի գին") + cur,
          tr("Կանխավճար") + cur,
          tr("Տարեկան տոկոսադրույք %"),
          tr("Ժամկետ (տարի)"),
        ].map((t, i) => (
          <label key={i}>
            {t}
            {i < 2 ? (
              <MoneyField
                key={symbol(type)}
                value={display(f[i], type)}
                change={(v) =>
                  set(f.map((x, k) => (i === k ? base(v, type) : x)))
                }
              />
            ) : (
              <input
                type="number"
                min={i === 3 ? 1 : 0}
                max={[display(1e14, type), display(price, type), 100, 50][i]}
                step={i === 3 ? 1 : "any"}
                value={f[i]}
                onChange={(e) =>
                  set(f.map((v, k) => (i === k ? e.target.value : v)))
                }
              />
            )}
          </label>
        ))}
      </div>
      <Rate />
      {p?.code && (
        <p>
          {tr("Գինը վերաբերում է միայն")} {p.code}{" "}
          {tr("բնակարանին։ Նախագծի մեկնարկային գինը ճշտեք կառուցապատողից։")}
        </p>
      )}
      {issue < 0 ? (
        <Payments
          loan={loan}
          type={type}
          price={price}
          down={down}
          years={years}
          rate={rate}
        />
      ) : (
        <p role="alert">{tr(messages[issue])}</p>
      )}
    </div>
  );
}
function Request({ p, owner }) {
  const { tr } = useLocale();
  const [done, finish] = state(false);
  const [problem, setProblem] = state(null);
  function validate(e) {
    e.preventDefault();
    for (const input of e.currentTarget.elements) {
      if (!input.matches("input,textarea,select")) continue;
      const label = input.closest("label").firstChild.textContent.trim();
      let msg = "";
      if (input.required && !input.value.trim()) msg = "Այս դաշտը պարտադիր է։";
      else if (
        input.type === "tel" &&
        !/^[+]?\d{8,15}$/.test(input.value.replace(/[ ()-]/g, ""))
      )
        msg = "Գրեք 8–15 թվանշան, օրինակ՝ +374 91 123456։";
      else if (
        input.type === "file" &&
        Array.from(input.files).some((f) => !f.type.startsWith("image/"))
      )
        msg = "Ընտրեք միայն նկարներ։";
      else if (input.type === "number" && !input.validity.valid)
        msg =
          input.min === "0"
            ? "Գրեք ամբողջ թիվ՝ սկսած զրոյից։"
            : "Գրեք դրական թիվ՝ նշված ճշտությամբ։";
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", "request-error");
        setProblem([label, msg]);
        input.focus();
        input.scrollIntoView({ block: "center" });
        return;
      }
    }
    finish(true);
  }
  return done ? (
    <p role="status">
      {tr("Փորձնական ձևը լրացված է։ Տվյալներ չեն ուղարկվել։")}
    </p>
  ) : (
    <form
      noValidate
      onSubmit={validate}
      onInput={(e) => {
        e.target.removeAttribute("aria-invalid");
        e.target.removeAttribute("aria-describedby");
        setProblem(null);
      }}
    >
      {problem && (
        <p id="request-error" role="alert">
          {problem[0]} · {tr(problem[1])}
        </p>
      )}
      <p>{tr("Նախատիպ․ հայտը չի ուղարկվում գործակալությանը։")}</p>
      {owner && <OwnerFields />}
      <label>
        {tr("Անուն")}
        <input required pattern=".*\S.*" />
      </label>
      <label>
        {tr("Հեռախոս")}
        <input
          required
          type="tel"
          autoComplete="tel"
          placeholder="+374XXXXXXXX"
        />
      </label>
      <label>
        {tr("Հաղորդագրություն")}
        <textarea
          required
          defaultValue={
            p
              ? tr("Հետաքրքրված եմ՝") +
                " " +
                tr(p.title) +
                " · " +
                (tr(p.address) || "") +
                (p.type ? " · ID " + p.id : "")
              : ""
          }
        />
      </label>
      <button className="primary">{tr("Ստուգել հայտը")}</button>
    </form>
  );
}
function Back({ fallback = home }) {
  const { tr } = useLocale();
  return (
    <button
      className="back"
      onClick={() =>
        history.state?.from ? history.back() : (location.hash = fallback)
      }
    >
      <ArrowLeft />
      {tr("Հետ")}
    </button>
  );
}
function Developers({ id }) {
  const { tr } = useLocale();
  const dev = developers.find((d) => d.id === id),
    projects = data.filter((p) => p.developer === id && !p.type);
  return (
    <div className="wrap page">
      <Back fallback={id ? "#developers" : home} />
      {dev ? (
        <>
          <div className="devHero">
            <img
              data-brand={dev.id}
              className="devLogo"
              src={asset(dev.logo)}
              alt=""
            />
            <div>
              <a href="#developers">
                {tr("Կառուցապատողներ")} <ChevronRight />
              </a>
              <h1>{dev.title}</h1>
              <p>
                {[...new Set(projects.map((x) => tr(x.place)))].join(" · ")}
              </p>
              {projects.length > 0 && (
                <a
                  className="wine"
                  href={
                    "#map?type=0&developer=" + encodeURIComponent(dev.title)
                  }
                >
                  {tr("Դիտել քարտեզին")} →
                </a>
              )}
            </div>
          </div>
          <h2>{tr("Նախագծեր մեր ցանկում")}</h2>
          {projects.length ? (
            <Grid items={projects} />
          ) : (
            <p className="notice">
              {tr("Այս կառուցապատողի նախագծերը դեռ հրապարակված չեն։")}{" "}
              <a className="wine" href="#contact">
                {tr("Կապ հաստատել")}
              </a>
            </p>
          )}
        </>
      ) : (
        <>
          <h1>{tr("Կառուցապատողներ")}</h1>
          <p className="notice">
            {tr(
              "Կառուցապատողից գնման դեպքում գնորդի միջնորդավճարը 0% է։ Թիմը ներկայացնում է կանխավճարի ու փուլային վճարումների պայմանները և աջակցում բանկային ու փաստաթղթային հարցերում։",
            )}
          </p>
          <div className="devs">
            {developers.map((d) => {
              const list = data.filter((p) => p.developer === d.id);
              return (
                <a key={d.id} href={"#developer/" + d.id}>
                  <img
                    loading="lazy"
                    data-brand={d.id}
                    className="devLogo"
                    src={asset(d.logo)}
                    alt=""
                  />
                  <div>
                    <h2>{d.title}</h2>
                    <span>
                      {list.length} {tr("նախագիծ մեր ցանկում")}
                    </span>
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
  const { tr } = useLocale();
  return (
    <div className="spec">
      {[
        [p.rooms, tr("սենյակ")],
        [p.area + " " + tr("մ²"), tr("մակերես")],
        [p.floor, tr("հարկ")],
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
  const { tr, money } = useLocale();
  return (
    <article className="ucard">
      <a href={linkTo(p)}>
        <div className="thumb">
          <img src={"img/" + p.img} alt={p.code} />
        </div>
        <div className="copy">
          <b>{tr(p.title)}</b>
          <h3>{money(p.price, p.type)}</h3>
          <small>
            {p.rooms} {tr("սենյակ ·")} {p.area} {tr("մ² · Հարկ")} {p.floor}
          </small>
          <small className="wine">{tr(statuses[p.status])}</small>
        </div>
      </a>
      <Like p={p} />
    </article>
  );
}
function PlanView({ plan, p }) {
  const { tr, money } = useLocale();
  const [full, show] = state(false),
    [zoom, setZoom] = state(1);
  const title =
    tr(projectById(plan.project).title) +
    " · " +
    (p ? p.code : tr("Հատակագիծ"));
  return (
    <>
      <button
        className="drawing"
        aria-label={tr("Մեծացնել հատակագիծը")}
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
              {plan.rooms} {tr("սենյակ ·")} {plan.area} {tr("մ²")}{" "}
              {p &&
                " " +
                  tr("· Հարկ") +
                  " " +
                  p.floor +
                  " · " +
                  money(p.price, p.type)}{" "}
              {tr("· Հյուրասենյակ՝")} {plan.living} {tr("մ²")}
            </span>
            <div>
              <button
                disabled={zoom <= 1}
                aria-label={tr("Փոքրացնել")}
                onClick={() => setZoom(zoom - 0.5)}
              >
                −
              </button>
              <button
                className="resetZoom"
                aria-label={tr("Վերականգնել չափը")}
                onClick={() => setZoom(1)}
              >
                {zoom * 100}%
              </button>
              <button
                aria-label={tr("Մեծացնել")}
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
              {tr("Բնակարան")} {p.code}
              <ChevronRight />
            </a>
          ) : (
            <a
              className="wine"
              href={"#plan/" + plan.id}
              onClick={() => show(false)}
            >
              {tr("Հատակագծի էջ")} <ChevronRight />
            </a>
          )}
        </Modal>
      )}
    </>
  );
}
function Inventory({ project }) {
  const { tr, money } = useLocale();
  const { open } = useApp(),
    list = apartments.filter(
      (p) => p.project === project.id && p.status !== "sold",
    ),
    layouts = plans.filter((t) => t.project === project.id);
  return (
    <section id="inventory">
      <h2>{tr("Բնակարաններ և հատակագծեր")}</h2>
      {list.map((p) => (
        <div className="inventoryRow" key={p.id}>
          <PlanView p={p} plan={layouts.find((t) => t.id === p.plan)} />
          <div>
            <a className="wine" href={"#plan/" + p.plan}>
              {tr("Հատակագիծ")} <ChevronRight />
            </a>
            <h2>
              <a href={linkTo(p)}>
                {tr("Բնակարան")} {p.code}
              </a>
            </h2>
            <Spec p={p} />
          </div>
          <div>
            <h2>{money(p.price, p.type)}</h2>
            {tr(statuses[p.status])}
            <a className="outline" href={linkTo(p)}>
              {tr("Դիտել բնակարանը")} <ChevronRight />
            </a>
          </div>
        </div>
      ))}
      {layouts
        .filter((t) => !list.some((p) => p.plan === t.id))
        .map((t) => (
          <a key={t.id} href={"#plan/" + t.id}>
            {tr("Հատակագիծ ·")} {t.area} {tr("մ²")}
          </a>
        ))}
      {!list.length && (
        <>
          <p>
            {tr(
              "Այս նախագծի համար մեր ցանկում դեռ բնակարան չկա։ Կարող եք ճշտել ազատ տարբերակներն ու հատակագծերը։",
            )}
          </p>
          <button className="primary" onClick={() => open("request", project)}>
            {tr("Ճշտել տարբերակները")}
          </button>
        </>
      )}
    </section>
  );
}
function Apartment({ p }) {
  const { tr, money } = useLocale();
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
            {tr("Դիտել հատակագիծը և բնակարանները")} <ChevronRight />
          </a>
        </div>
        <div className="info">
          <div className="row">
            <a className="wine" href={linkTo(project)}>
              {tr(project.title)}
              <ChevronRight />
            </a>
            <Like p={p} />
          </div>
          <h1>
            {tr("Բնակարան")} {p.code}
          </h1>
          <span>
            {tr(p.place)}, {tr(p.address)}
          </span>
          <Spec p={p} />
          <h2>{money(p.price, p.type)}</h2>
          <b className="wine">{tr(statuses[p.status])}</b>
          <p>
            {tr("Հյուրասենյակ՝")} {plan.living} {tr("մ²")}
          </p>
          {p.status !== "sold" ? (
            <>
              <button className="primary" onClick={() => open("request", p)}>
                {tr("Հարցնել")} {p.code}
                {tr("-ի մասին")}
              </button>
              <a className="outline" href={"#calc/" + p.id}>
                <Calculator />
                {tr("Հիփոթեքային հաշվիչ")}
              </a>
            </>
          ) : (
            <a className="outline" href={linkTo(project)}>
              {tr("Այլ տարբերակներ")}
            </a>
          )}
        </div>
      </div>
      <MapPanel p={p} />{" "}
    </div>
  );
}
function LayoutPage({ plan }) {
  const { tr, money } = useLocale();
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
            {tr(project.title)} <ChevronRight />
          </a>
          <h1>
            {tr("Հատակագիծ ·")} {plan.area} {tr("մ²")}
          </h1>
          <p>
            {plan.rooms} {tr("սենյակ · Հյուրասենյակ՝")} {plan.living} {tr("մ²")}
          </p>
          <h3>{tr("Այս հատակագծով բնակարաններ")}</h3>
          {list.map((p) => (
            <a className="unitLine" key={p.id} href={linkTo(p)}>
              <div>
                <b>
                  {p.code} {tr("· Հարկ")} {p.floor}
                </b>
                <br />
                {money(p.price, p.type)}
                <br />
                <small>{tr(statuses[p.status])}</small>
              </div>
              <ChevronRight />
            </a>
          ))}
          {!list.length && (
            <button
              className="primary"
              onClick={() => open("request", project)}
            >
              {tr("Ճշտել առկայությունը")}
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
  const { tr, symbol } = useLocale();
  return (
    <>
      <div className="fields">
        <label>
          {tr("Գործարք")}
          <Choice aria-label={tr("Գործարք")} required>
            <option value="Վաճառք">{tr("Վաճառք")}</option>
            <option value="Վարձակալություն">{tr("Վարձակալություն")}</option>
          </Choice>
        </label>
        <label>
          {tr("Գույքի տեսակ")}
          <Choice aria-label={tr("Գույքի տեսակ")} required>
            <option value="Բնակարան">{tr("Բնակարան")}</option>
            <option value="Տուն">{tr("Տուն")}</option>
            <option value="Կոմերցիոն տարածք">{tr("Կոմերցիոն տարածք")}</option>
            <option value="Հողամաս">{tr("Հողամաս")}</option>
            <option value="Թաունհաուս">{tr("Թաունհաուս")}</option>
            <option value="Պենտհաուս">{tr("Պենտհաուս")}</option>
          </Choice>
        </label>
        <label>
          {tr("Քաղաք և շրջան")}
          <input required pattern=".*\S.*" />
        </label>
        <label>
          {tr("Փողոց")}
          <input required pattern=".*\S.*" />
        </label>
        <label>
          {tr("Մակերես, մ²")}
          <input type="number" min=".01" step=".01" required />
        </label>
        <label>
          {tr("Սենյակներ")}
          <input type="number" min="0" />
        </label>
        <label>
          {tr("Ցանկալի գին")}
          <input type="number" step="any" min="0.01" required />
        </label>
        <label>
          {tr("Արժույթ")}
          <Choice aria-label={tr("Արժույթ")} defaultValue={symbol(0)}>
            <option>֏</option>
            <option>$</option>
          </Choice>
        </label>
      </div>
      <label>
        {tr("Լուսանկարներ (ըստ ցանկության)")}
        <input type="file" accept="image/*" multiple />
      </label>
    </>
  );
}
function Service({ route }) {
  const { tr } = useLocale();
  const { open } = useApp(),
    owner = route === "submit-property",
    ren = route === "renovation",
    contact = route === "contact";
  return (
    <div className="wrap page">
      <Back />
      {owner ? (
        <div className="owner">
          <h1>{tr(pages[route])}</h1>
          <Request owner />
        </div>
      ) : (
        <div className={ren ? "renoIntro" : "detail services"}>
          {!ren && (
            <div>
              <img alt="" src={asset(contact ? "opus3.webp" : "hero.webp")} />
            </div>
          )}
          <div>
            <b>{ren ? tr("Վերանորոգում") : "Respect Realty"}</b>
            <h1>{tr(ren ? "Զգացեք կատարյալ նորոգման ուժը" : pages[route])}</h1>
            {contact ? (
              <>
                <div className="chatRow">
                  <Chat />
                </div>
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
                <button
                  type="button"
                  className="address"
                  onClick={showLocation}
                >
                  <MapPin />
                  {tr("Կարապետ Ուլնեցի 58/10Բ")}
                </button>
                <button
                  className="primary"
                  onClick={() => (location.hash = "request?service=contact")}
                >
                  {tr("Թողնել հաղորդագրություն")}
                </button>
              </>
            ) : ren ? (
              <>
                <p>
                  {tr(
                    "Բնակարանի նորոգումը սկսում ենք ձեր ցանկություններից։ Միասին ընտրում ենք նյութերը, համաձայնեցնում ծախսերն ու ժամկետները և կազմակերպում աշխատանքը մինչև վերջնական հարդարումը։",
                  )}
                </p>
                <a
                  className="studioProfile"
                  href="https://www.instagram.com/respect_construction"
                  target="_blank"
                  rel="noreferrer"
                >
                  Respect Construction · Instagram <ArrowUpRight />
                </a>
                <div className="renoActions">
                  <button
                    className="primary"
                    onClick={() =>
                      open("request", {
                        title: tr("Վերանորոգում"),
                        address:
                          tr("Մակերես, վիճակ և ցանկալի աշխատանքներ՝") + " ",
                      })
                    }
                  >
                    {tr("Քննարկել վերանորոգումը")}
                  </button>
                  <a className="wine" href="tel:+37444884000">
                    <Phone />
                    +374 44 884000
                  </a>
                </div>
              </>
            ) : (
              <>
                <p>
                  {tr(
                    "Respect Realty-ն անշարժ գույքի գործակալություն է Երևանում։ Օգնում ենք ընտրել նորակառույց կամ երկրորդային շուկայի բնակարան, վաճառել կամ վարձակալել գույք։",
                  )}
                </p>
                <p>
                  {tr(
                    "Աշխատում ենք նաև առանձնատների, առևտրային ու արտադրական շենքերի և հողատարածքների հետ։ Խորհրդատուն կօգնի համեմատել տարբերակները և նախապատրաստել գործարքի փաստաթղթերը։",
                  )}
                </p>
                <a href="#developers">
                  {tr("Մեր ցանկի կառուցապատողները")} <ChevronRight />
                </a>
                <a className="primary" href="#contact">
                  {tr("Կապ հաստատել")}
                </a>
              </>
            )}
          </div>
          {ren && (
            <RenovationSlider
              images={["rhome.webp", "rwork.webp", "rabo.jpg", "rabt.jpg"].map(
                asset,
              )}
            />
          )}
        </div>
      )}
      {route === "about" && <Reviews />}
      {contact && (
        <MapPanel
          p={{ place: "Երևան", verifiedAddress: "Կարապետ Ուլնեցի 58/10Բ" }}
        />
      )}
      {ren && (
        <>
          <section className="principleBand">
            <h2>{tr("Նորոգման կարևորագույն սկզբունքները")}</h2>
            <div className="principles">
              {[
                [
                  "Բարձր որակ",
                  "Ընտրում ենք հուսալի նյութեր և ստուգում աշխատանքի որակը յուրաքանչյուր փուլում՝ մինչև վերջին մանրուքը։",
                ],
                [
                  "Հստակ ժամկետներ",
                  "Նախապես որոշում ենք աշխատանքների հերթականությունը և յուրաքանչյուր փուլի ավարտի ժամկետը։",
                ],
                [
                  "Թափանցիկ գործընթաց",
                  "Տրամադրում ենք ծախսերի հաշվարկ և աշխատանքի ընթացքում տեղեկացնում ենք կատարվածի մասին։",
                ],
              ].map(([title, body], i) => (
                <article key={title}>
                  <img
                    src={asset("process" + (i + 1) + ".jpg")}
                    loading="lazy"
                    alt=""
                  />
                  <h3>{tr(title)}</h3>
                  <p>{tr(body)}</p>
                </article>
              ))}
            </div>
          </section>
          <a
            href="https://respectrealty.am/բնակարանի-նորոգում/"
            className="wine"
            target="_blank"
            rel="noreferrer"
          >
            {tr("Կարդալ հաճախորդների կարծիքները")}
            <ChevronRight />
          </a>
        </>
      )}
    </div>
  );
}
function Missing() {
  const { tr } = useLocale();
  return (
    <div className="wrap page empty">
      <h1>{tr("404 · Էջը չի գտնվել")}</h1>
      <a className="primary" href={home}>
        {tr("Գլխավոր էջ")}
      </a>
    </div>
  );
}

class LoadGuard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main lang="hy" className="wrap page">
        <p role="alert">Չհաջողվեց բեռնել էջը։ Ստուգեք կապը և փորձեք նորից։</p>
        <button className="primary" onClick={() => location.reload()}>
          Կրկին փորձել
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
const Admin = React.lazy(() => import("./admin.jsx"));
const demoQueries = searches.map(([title, filters]) => ({
  title,
  link: href(filters.type, filters),
  matches: results(data, apartments, filters).length,
}));
const demoCatalog = catalog.map((p) => ({
  ...p,
  thumb: asset(p.cardImage || p.img),
  link: linkTo(p),
}));
function App() {
  const prefs = usePreferences();
  const { tr } = prefs;
  const [recent, setRecent] = useShelf("rr.recent", 12, catalog);
  const [hash, setHash] = state(location.hash),
    [saved, save] = state(read),
    [modal, m] = state(null);
  useReveals(hash);
  const [path, q] = hash.slice(1).split("?"),
    [route, id] = path.split("/"),
    p = id === archived.id ? archived : catalog.find((x) => x.id === id),
    f = cleanFilters(Object.fromEntries(new URLSearchParams(q)), catalog);
  const current =
    p && ((route === "item" && !p.code) || (route === "apartment" && p.code))
      ? p
      : null;
  effect(() => {
    if (current && !current.archived)
      setRecent((old) =>
        [current.id, ...old.filter((id) => id !== current.id)].slice(0, 12),
      );
  }, [current]);
  effect(() => {
    if (route === "admin") return;
    const title = document.querySelector("main h1")?.textContent;
    document.title = (title || tr("Անշարժ գույք")) + " · Respect Realty";
  }, [hash, prefs.lang]);
  effect(() => {
    const keyboard = (event) => {
      if (event.key === "Tab" || event.key.startsWith("Arrow"))
        document.documentElement.classList.add("keyNav");
    };
    const pointer = () => document.documentElement.classList.remove("keyNav");
    document.addEventListener("keydown", keyboard, true);
    document.addEventListener("pointerdown", pointer, true);
    history.scrollRestoration = "manual";
    const positions = new Map();
    let last = location.hash;
    function change() {
      positions.set(last, scrollY);
      const prev = last;
      last = location.hash;
      if (!history.state) {
        try {
          history.replaceState({ from: prev || home }, "");
        } catch (error) {
          // Safari may rate-limit history writes. Back links already have a fallback.
          if (error.name !== "SecurityError") throw error;
        }
      }
      m(null);
      setHash(last);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => scrollTo(0, positions.get(last) || 0)),
      );
    }
    addEventListener("hashchange", change);
    return () => {
      document.removeEventListener("keydown", keyboard, true);
      document.removeEventListener("pointerdown", pointer, true);
      removeEventListener("hashchange", change);
    };
  }, []);
  const open = (kind, p) => {
      if (kind !== "request") return m({ kind, p });
      if (p?.archived) p = null;
      m(null);
      location.hash =
        "request" +
        (p?.id
          ? "?property=" + encodeURIComponent(p.id)
          : p?.title
            ? "?service=renovation"
            : "");
    },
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
  if (path === "admin")
    return (
      <LoadGuard>
        <React.Suspense
          fallback={
            <main lang="hy" className="wrap page">
              Վահանակը բեռնվում է…
            </main>
          }
        >
          <Admin logo={logo} catalog={demoCatalog} queries={demoQueries} />
        </React.Suspense>
      </LoadGuard>
    );
  return (
    <Locale.Provider value={prefs}>
      <context.Provider value={{ saved, toggle, open, recent, setRecent }}>
        <Shell current={current} route={route} market={f.type}>
          <div key={hash} data-page={hash.slice(1) || "home"}>
            {path.split("/").length > 2 ||
            (!["item", "developer", "apartment", "plan", "calc"].includes(
              route,
            ) &&
              path.includes("/")) ? (
              <Missing />
            ) : route === "request" ? (
              <RequestPage
                asset={asset}
                back={<Back />}
                property={catalog.find(
                  (x) => x.id === new URLSearchParams(q).get("property"),
                )}
                service={new URLSearchParams(q).get("service")}
              />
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
              <Detail key={p.id} p={p} />
            ) : route === "calc" &&
              (!id || p?.code || p?.type === 1 || id === "opus") ? (
              <Calc
                p={id === "opus" ? apartments.find((u) => u.id === "c1-02") : p}
              />
            ) : route === "recent" ? (
              <RecentList />
            ) : route === "map" || route === "list" || route === "saved" ? (
              <List
                f={f}
                mapMode={route === "map"}
                favorites={route === "saved"}
              />
            ) : !route || route === "home" ? (
              <Home />
            ) : (
              <Missing />
            )}
          </div>
        </Shell>
        {modal && (
          <Modal title={tr("Մենյու")} close={close}>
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
                "#map?type=0",
                "#recent",
                "#saved",
                "#calc",
                ...Object.keys(pages).map((k) => "#" + k),
              ].map((h, i) => (
                <a href={h} key={h}>
                  {
                    [
                      tr("Գլխավոր"),
                      ...heads.map(tr),
                      tr("Կառուցապատողներ"),
                      tr("Որոնում քարտեզի վրա"),
                      tr("Վերջերս դիտված գույքեր"),
                      tr("Նախընտրածներ"),
                      tr("Հիփոթեքային հաշվիչ"),
                      ...Object.values(pages).map(tr),
                    ][i]
                  }
                  <ChevronRight />
                </a>
              ))}
              <button className="primary" onClick={() => open("request")}>
                {tr("Նոր հայտ")}
              </button>
            </div>
          </Modal>
        )}
      </context.Provider>
    </Locale.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
