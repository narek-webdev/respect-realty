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

export function Picker({ field, value, change, quick = false, onDone }) {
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
        if (open && ["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          const options = Array.from(
            root.current.querySelectorAll(".pickOptions button"),
          );
          const pos = options.indexOf(e.target);
          const next =
            e.key === "ArrowDown"
              ? pos + 1
              : pos < 0
                ? options.length - 1
                : pos - 1;
          if (next < 0)
            (root.current.querySelector("input") || trigger.current).focus();
          else options[Math.min(next, options.length - 1)]?.focus();
        }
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
        data-filled={!!value}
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
                onDone?.();
              }}
            >
              {tr(onDone ? "Կիրառել" : "Պատրաստ է")}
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
            placeholder="S101 / C1-02"
            maxLength={60}
            value={draft.code || ""}
            onChange={(e) => set("code", e.target.value)}
          />
        </label>
        {normalizeCode(draft.code) ? (
          <p>{tr("Կոդով որոնելիս մյուս պայմանները չեն կիրառվում։")}</p>
        ) : (
          <div className="filterGrid">
            {[
              "place",
              "kind",
              ...(!type ? ["project", "developer", "year"] : []),
              "rooms",
            ].map(picker)}
            <div className="ranges">
              {[
                "min",
                "max",
                "area",
                "areaMax",
                ...(type ? ["floor", "floors"] : []),
              ].map(field)}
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
function usePlayback() {
  const [running, run] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => run(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return [running, run];
}
function Playback({ running, run }) {
  const { tr } = useLocale();
  return (
    <button
      type="button"
      aria-label={tr(running ? "Դադարեցնել" : "Շարունակել")}
      onClick={() => run(!running)}
    >
      {running ? <Pause /> : <Play />}
    </button>
  );
}
export function ProjectSlider({ slides, actions }) {
  const { tr } = useLocale();
  const [running] = usePlayback();
  const ref = useRef(null),
    hold = useRef(0),
    touch = useRef(false);
  const count = slides.length;
  const step = (el) => el.children[1].offsetLeft - el.children[0].offsetLeft;
  function move(dir) {
    const el = ref.current,
      w = step(el),
      cycle = w * count;
    hold.current = performance.now() + 2200;
    if (el.scrollLeft < w && dir < 0) el.scrollLeft += cycle;
    if (el.scrollLeft >= cycle && dir > 0) el.scrollLeft -= cycle;
    el.scrollBy({
      left: dir * w,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    if (!running) return;
    const el = ref.current;
    let frame,
      prev = 0,
      fraction = 0;
    function animate(now) {
      const elapsed = Math.min(50, now - prev);
      prev = now;
      if (
        now > hold.current &&
        !touch.current &&
        !el.matches(":hover") &&
        !el.contains(document.activeElement)
      ) {
        fraction += elapsed * 0.031;
        if (fraction >= 1) {
          const n = Math.floor(fraction);
          fraction -= n;
          el.scrollLeft = (el.scrollLeft + n) % (step(el) * count);
        }
      }
      frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [running, count]);
  function release() {
    touch.current = false;
    hold.current = performance.now() + 1500;
  }
  return (
    <div className="projectCarousel">
      <div
        ref={ref}
        className="projectStrip"
        onTouchStart={() => (touch.current = true)}
        onTouchEnd={release}
        onTouchCancel={release}
        onWheel={release}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            move(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {[0, 1].map((copy) =>
          slides.map(({ p, href, title, src }) => (
            <article key={copy + p.id} aria-hidden={copy ? true : undefined}>
              <a href={href} tabIndex={copy ? -1 : undefined}>
                <img loading="lazy" src={src} alt="" />
                <div className="slideCaption">
                  <h3>{title}</h3>
                  <span>
                    <MapPin aria-hidden="true" />
                    {tr(p.place)}
                  </span>
                </div>
              </a>
              {React.cloneElement(actions(p), { duplicate: !!copy })}
            </article>
          )),
        )}
      </div>
    </div>
  );
}
export function RenovationSlider({ images }) {
  const { tr } = useLocale(),
    [running, run] = usePlayback(),
    [index, set] = useState(0),
    touch = useRef(null);
  const count = images.length;
  const move = (n) => set((i) => (i + n + count) % count);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) move(1);
    }, 5200);
    return () => clearInterval(timer);
  }, [running, index, count]);
  return (
    <section
      className="renoSlider"
      aria-label={tr("Հարդարման օրինակներ")}
      onTouchStart={(e) =>
        (touch.current = e.touches.length === 1 ? e.touches[0] : null)
      }
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.clientX,
          dy = e.changedTouches[0].clientY - touch.current.clientY;
        touch.current = null;
        if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(-Math.sign(dx));
      }}
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      {images.map((src, i) => (
        <img
          src={src}
          key={src}
          className={i === index ? "shown" : ""}
          alt={tr("Հարդարման օրինակներ") + " · " + (i + 1)}
          aria-hidden={i !== index}
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
      <button
        aria-label={tr("Նախորդ") + " · " + tr("Նկար")}
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        aria-label={tr("Հաջորդ") + " · " + tr("Նկար")}
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
      <div>
        {images.map((src, i) => (
          <button
            className="renoDot"
            key={src}
            aria-label={tr("Նկար") + " " + (i + 1)}
            aria-pressed={i === index}
            onClick={() => set(i)}
          />
        ))}
        <Playback running={running} run={run} />
      </div>
    </section>
  );
}
export function useReveals(hash) {
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            entry.target.classList.add("enterSide");
          }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    document
      .querySelectorAll(
        "main :is(.newHomes,.shortcuts,.grid>article,.marketPair>section,.serviceGrid>article,.railSection,.principles>article,.voices article,.mapBlock,.devs>a,.services>div,.renoIntro>*,.spec)",
      )
      .forEach((el, i) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) return;
        el.style.setProperty("--side", i % 2 ? "14px" : "-14px");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, [hash]);
}
