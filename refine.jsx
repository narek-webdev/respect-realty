import React, { useState, useEffect, useRef, useId } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Check,
  Search,
  Pause,
  Play,
} from "lucide-react";
import { useLocale } from "./locale.jsx";
import {
  choices,
  choose,
  labels,
  regions,
  values,
  rangeError,
} from "./catalog.js";
import { normalizeCode } from "./market.js";

export function Picker({ field, value, change, quick = false }) {
  const { tr } = useLocale(),
    root = useRef(),
    trigger = useRef(),
    id = useId();
  const [open, toggle] = useState(false),
    [term, search] = useState("");
  const selected = values(value),
    list = choices[field],
    name = tr(labels[field]),
    multi = !["fresh", "balcony"].includes(field);
  const summary = selected.length
    ? tr(selected[0]) +
      (selected.length > 1 ? " +" + (selected.length - 1) : "")
    : quick
      ? tr("Բոլոր շրջանները")
      : tr("Բոլորը");
  const filtered = list.filter(
    (v) =>
      tr(v).toLowerCase().includes(term.toLowerCase().trim()) ||
      v.toLowerCase().includes(term.toLowerCase().trim()),
  );
  function close() {
    toggle(false);
    search("");
  }
  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
      if (!root.current?.contains(e.target)) close();
    };
    document.addEventListener("pointerdown", outside);
    if (
      quick &&
      root.current?.getBoundingClientRect().bottom + 285 > innerHeight
    )
      root.current.scrollIntoView({ block: "center" });
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      className={"picker " + (quick ? "loc" : "")}
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
          trigger.current.focus();
        }
      }}
    >
      {!quick && <span>{name}</span>}
      <button
        className="pickTrigger"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={name + " · " + summary}
        type="button"
        ref={trigger}
        onClick={() => (open ? close() : toggle(true))}
      >
        {quick && <MapPin />}
        <span>{summary}</span>
        <ChevronDown />
      </button>
      {open && (
        <div className="pickList" role="group" aria-label={name} id={id}>
          {list.length > 7 && (
            <div className="pickSearch">
              <Search />
              <input
                autoFocus
                aria-label={tr("Որոնել") + " · " + name}
                placeholder={tr("Որոնել")}
                value={term}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (filtered.length === 1) {
                      change(choose(value, field, filtered[0]));
                      close();
                      trigger.current.focus();
                    }
                  }
                }}
              />
            </div>
          )}
          <div className="pickOptions">
            {filtered.map((v) => (
              <button
                key={v}
                type="button"
                className={
                  field === "place" && Object.hasOwn(regions, v)
                    ? "regionTitle"
                    : ""
                }
                aria-pressed={selected.includes(v)}
                onClick={() => {
                  change(choose(value, field, v));
                  if (!multi) {
                    close();
                    trigger.current.focus();
                  }
                }}
              >
                {tr(v)}
                {selected.includes(v) && <Check />}
              </button>
            ))}
            {!filtered.length && (
              <small role="status">{tr("Համապատասխան արդյունք չկա")}</small>
            )}
          </div>
          <div className="pickEnd">
            <button
              type="button"
              onClick={() => {
                search("");
                change("");
              }}
            >
              {tr("Մաքրել")}
            </button>
            <button
              type="button"
              onClick={() => {
                close();
                trigger.current.focus();
              }}
            >
              {tr("Պատրաստ է")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export function Advanced({ draft, edit, budget, qty, error }) {
  const { tr, display, symbol } = useLocale(),
    type = +draft.type || 0;
  const set = (k, v) => edit({ ...draft, [k]: v });
  const picker = (k) => (
    <Picker key={k} field={k} value={draft[k]} change={(v) => set(k, v)} />
  );
  const field = (k) => {
    const price = k === "min" || k === "max";
    return (
      <label key={k}>
        {tr(labels[k])}
        {price ? " · " + symbol(type) : ""}
        <input
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          placeholder="—"
          value={price ? display(draft[k], type) : (draft[k] ?? "")}
          onChange={(e) =>
            set(k, price ? budget(e.target.value) : e.target.value)
          }
        />
      </label>
    );
  };
  const problem = rangeError(draft) || error;
  return (
    <>
      <div className="filterBody">
        <label>
          {tr("Գույքի կոդ")}
          <input
            placeholder="2791 / C1-02"
            maxLength={60}
            value={draft.code || ""}
            onChange={(e) => set("code", e.target.value)}
          />
        </label>
        {normalizeCode(draft.code) ? (
          <p>{tr("Կոդով որոնելիս մյուս պայմանները չեն կիրառվում։")}</p>
        ) : (
          <div className="filterGrid">
            {["place", "kind", ...(!type ? ["project"] : []), "rooms"].map(
              picker,
            )}
            <div className="ranges">
              {["min", "max", "area", "areaMax"].map(field)}
            </div>
            {!!type &&
              ["building", "condition", "baths", "fresh", "balcony"].map(
                picker,
              )}
          </div>
        )}
        {type > 0 && !draft.code && (
          <small>
            {tr(
              "Չճշտված հատկանիշով գույքը չի ցուցադրվում, եթե այդ հատկանիշի համար պայման եք ընտրել։",
            )}
          </small>
        )}
      </div>
      <div className="filterBottom">
        {problem && <p role="alert">{tr(problem)}</p>}
        <div>
          <button
            type="button"
            onClick={() => edit({ type, view: draft.view })}
          >
            {tr("Մաքրել")}
          </button>
          <button className="primary" type="submit">
            {tr("Կիրառել")}
            {!problem && " · " + qty}
          </button>
        </div>
      </div>
    </>
  );
}

export function Rail({ title, children, all }) {
  const { tr } = useLocale(),
    ref = useRef(),
    [edges, set] = useState([true, false]);
  useEffect(() => {
    const el = ref.current;
    const update = () =>
      set([
        el.scrollLeft <= 2,
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      ]);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);
  const move = (dir) => {
    const el = ref.current;
    el.scrollBy({
      left: dir * (el.children[1].offsetLeft - el.children[0].offsetLeft),
    });
  };
  return (
    <section className="railSection" aria-label={title}>
      <div className="railTop">
        <h2>{title}</h2>
        {all && (
          <a href={all}>
            {tr("Տեսնել բոլորը")}
            <ChevronRight />
          </a>
        )}
        <div>
          <button
            type="button"
            disabled={edges[0]}
            aria-label={tr("Նախորդ") + " · " + title}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            disabled={edges[1]}
            aria-label={tr("Հաջորդ") + " · " + title}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className="rail"
        tabIndex={0}
        role="group"
        aria-label={title}
        onKeyDown={(e) => {
          if (
            e.target === ref.current &&
            ["ArrowRight", "ArrowLeft"].includes(e.key)
          ) {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {children}
      </div>
    </section>
  );
}
export function Hero({ children, slides, mobile }) {
  const { tr } = useLocale();
  const [slide, set] = useState(0),
    [ready, prepare] = useState(false);
  const [running, run] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const count = slides.length;
  const start = useRef(null);
  const jump = (i) => {
    prepare(true);
    set((i + count) % count);
  };
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => run(!query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (!running) return;
    const warm = setTimeout(() => prepare(true), 2800);
    const timer = setInterval(() => {
      if (!document.hidden) set((i) => (i + 1) % count);
    }, 7500);
    return () => {
      clearTimeout(warm);
      clearInterval(timer);
    };
  }, [running, count, slide]);
  return (
    <div
      className="hero showcase"
      data-running={running}
      onTouchStart={(e) => {
        start.current =
          e.touches.length === 1 &&
          !e.target.closest("button,input,a,select,.searchbox")
            ? e.touches[0]
            : null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX,
          dy = e.changedTouches[0].clientY - start.current.clientY;
        start.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
          jump(slide - Math.sign(dx));
      }}
    >
      <div className="scenery" aria-hidden="true">
        {slides.map(
          ({ src }, i) =>
            (i === 0 || ready) && (
              <img
                key={src}
                src={src}
                alt=""
                srcSet={
                  i === 0 ? mobile + " 768w, " + src + " 1600w" : undefined
                }
                sizes={i === 0 ? "100vw" : undefined}
                className={i === slide ? "current" : ""}
                fetchPriority={i === 0 ? "high" : "low"}
              />
            ),
        )}
      </div>
      <div className="wrap">{children}</div>
      <div className="heroFoot">
        <a
          className="slideInfo"
          href={slides[slide].href}
          onFocus={(e) => {
            if (e.target.matches(":focus-visible")) run(false);
          }}
        >
          <span key={slide}>
            <strong>{slides[slide].title}</strong>
            <small>{slides[slide].subtitle}</small>
          </span>
          <ChevronRight />
        </a>
        <div className="slideNav">
          <button
            type="button"
            aria-label={tr("Նախորդ") + " · " + tr("Նկար")}
            onClick={() => jump(slide - 1)}
          >
            <ChevronLeft />
          </button>
          {slides.map(({ src }, i) => (
            <button
              type="button"
              key={src}
              aria-pressed={slide === i}
              aria-label={tr("Նկար") + " " + (i + 1)}
              onClick={() => jump(i)}
            />
          ))}
          <button
            type="button"
            aria-label={tr("Հաջորդ") + " · " + tr("Նկար")}
            onClick={() => jump(slide + 1)}
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            aria-label={tr(running ? "Դադարեցնել" : "Շարունակել")}
            onClick={() => run(!running)}
          >
            {running ? <Pause /> : <Play />}
          </button>
        </div>
      </div>
    </div>
  );
}
