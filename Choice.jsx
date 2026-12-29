import React, { useId, useState, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

function Flag({ code }) {
  return (
    <svg className="rrFlag" viewBox="0 0 30 20" aria-hidden="true">
      {code === "en" ? (
        <>
          <rect width="30" height="20" fill="#153c73" />
          <path
            d="M0 0L30 20M30 0L0 20"
            stroke="white"
            style={{ strokeWidth: 4 }}
          />
          <path
            d="M0 0L30 20M30 0L0 20"
            stroke="#c3213b"
            style={{ strokeWidth: 1.6 }}
          />
          <path
            d="M15 0V20M0 10H30"
            stroke="white"
            style={{ strokeWidth: 7 }}
          />
          <path
            d="M15 0V20M0 10H30"
            stroke="#c3213b"
            style={{ strokeWidth: 4 }}
          />
        </>
      ) : (
        (code === "hy"
          ? ["#d90012", "#0033a0", "#f2a800"]
          : ["white", "#16499b", "#d52b1e"]
        ).map((fill, i) => (
          <rect
            key={fill}
            width="30"
            height="6.8"
            y={(i * 20) / 3}
            fill={fill}
          />
        ))
      )}
    </svg>
  );
}

// A select-only combobox. Keyboard focus stays on the trigger while the
// listbox lives above sticky headers, scrolling forms and clipped tables.
export function Choice({
  children,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  required,
  variant,
  "aria-label": label,
}) {
  const options = React.Children.toArray(children).map(({ props: p }) => ({
    value: String(p.value ?? p.children),
    text: p.children,
    lang: p.lang,
  }));
  const [local, update] = useState(
    String(defaultValue ?? options[0]?.value ?? ""),
  );
  const selected = Math.max(
    0,
    options.findIndex((x) => x.value === (value ?? local)),
  );
  const item = options[selected];
  const [index, highlight] = useState(null),
    open = index !== null;
  const button = useRef(),
    panel = useRef(),
    typing = useRef({ time: 0, term: "" }),
    id = useId();
  const language = variant === "language",
    currency = variant === "currency";
  function close() {
    highlight(null);
    typing.current.term = "";
  }
  function commit(i) {
    const next = options[i].value;
    close();
    button.current.focus({ preventScroll: true });
    if (next !== item.value) {
      update(next);
      onChange?.(next);
    }
  }
  useLayoutEffect(() => {
    if (!open) return;
    const el = button.current,
      menu = panel.current;
    function place() {
      const r = el.getBoundingClientRect(),
        v = window.visualViewport;
      const width = v?.width || window.innerWidth,
        height = v?.height || window.innerHeight;
      const top = v?.offsetTop || 0,
        left = v?.offsetLeft || 0;
      if (r.height && (r.bottom < top || r.top > top + height)) {
        close();
        return;
      }
      const w = Math.min(width - 24, Math.max(r.width, variant ? 198 : 240));
      const below = top + height - r.bottom - 18,
        above = r.top - top - 18;
      const up =
        below < Math.min(285, options.length * 46 + 16) && above > below;
      Object.assign(menu.style, {
        width: w + "px",
        maxHeight: Math.max(48, Math.min(320, up ? above : below)) + "px",
        left:
          Math.max(left + 12, Math.min(r.left, left + width - w - 12)) + "px",
      });
      menu.style.top =
        Math.max(
          top + 8,
          Math.min(
            top + height - menu.offsetHeight - 8,
            up ? r.top - menu.offsetHeight - 7 : r.bottom + 7,
          ),
        ) + "px";
      menu.style.transformOrigin = up ? "bottom" : "top";
    }
    function outside(e) {
      if (!el.contains(e.target) && !menu.contains(e.target)) close();
    }
    function scroll(e) {
      if (!menu.contains(e.target)) place();
    }
    place();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    document.addEventListener("scroll", scroll, true);
    window.addEventListener("hashchange", close);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
      document.removeEventListener("scroll", scroll, true);
      window.removeEventListener("hashchange", close);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [open, options.length]);
  useLayoutEffect(() => {
    if (!open) return;
    const menu = panel.current,
      row = menu.children[index];
    if (!row) return;
    if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop - 6;
    else if (
      row.offsetTop + row.offsetHeight >
      menu.scrollTop + menu.clientHeight
    )
      menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight + 6;
  }, [index]);
  function keys(e) {
    if (e.ctrlKey || e.metaKey || e.isComposing) return;
    const k = e.key;
    if (k === "Tab") {
      close();
      return;
    }
    if (k === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (["Enter", " "].includes(k)) {
      e.preventDefault();
      open ? commit(index) : highlight(selected);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(k)) {
      e.preventDefault();
      highlight(
        k === "Home"
          ? 0
          : k === "End"
            ? options.length - 1
            : !open
              ? selected
              : Math.max(
                  0,
                  Math.min(
                    options.length - 1,
                    index + (k === "ArrowDown" ? 1 : -1),
                  ),
                ),
      );
      return;
    }
    if (k.length === 1 && !e.altKey) {
      e.preventDefault();
      const now = Date.now(),
        q = typing.current;
      q.term = (now - q.time < 700 ? q.term : "") + k.toLocaleLowerCase();
      q.time = now;
      const i = options.findIndex((x) =>
        String(x.text).toLocaleLowerCase().startsWith(q.term),
      );
      if (i >= 0) highlight(i);
    }
  }
  const short = language
    ? item.value.toUpperCase()
    : currency && item.value === "original"
      ? "֏/$"
      : item.text;
  return (
    <>
      <button
        type="button"
        className="rrChoice"
        role="combobox"
        ref={button}
        disabled={disabled}
        data-field={variant || name}
        data-value={item.value}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? id : undefined}
        aria-required={required || undefined}
        aria-activedescendant={open ? id + "-" + index : undefined}
        onClick={() => {
          button.current.focus({ preventScroll: true });
          open ? close() : highlight(selected);
        }}
        onKeyDown={keys}
      >
        {language && <Flag code={item.value} />}
        <span className="rrValue">{short}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={item.value}
        />
      )}
      {open &&
        createPortal(
          <div
            ref={panel}
            className="rrMenu"
            role="listbox"
            id={id}
            aria-label={label}
            onMouseDown={(e) => {
              if (e.target !== e.currentTarget) e.preventDefault();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {options.map((x, i) => (
              <div
                role="option"
                key={x.value}
                id={id + "-" + i}
                data-value={x.value}
                lang={x.lang}
                aria-selected={i === selected}
                className={index === i ? "rrCurrent" : ""}
                onClick={() => commit(i)}
              >
                {language && <Flag code={x.value} />}
                {currency && (
                  <span className="rrSign">
                    {{ original: "֏/$", AMD: "֏", USD: "$" }[x.value]}
                  </span>
                )}
                <span>{x.text}</span>
                {i === selected && <Check aria-hidden="true" />}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
