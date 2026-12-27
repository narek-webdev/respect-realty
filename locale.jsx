import React, { createContext, useContext, useState, useEffect } from "react";
import messages from "./messages.json";
import { ChevronDown } from "lucide-react";

export const Locale = createContext(null);
export const useLocale = () => useContext(Locale);
export const rateAMD = 360.04; // CBA archive, 2026-12-01. A snapshot, never a live quote.
const languages = ["hy", "en", "ru"];
const currencies = ["original", "AMD", "USD"];
const source = (type) => (type ? "USD" : "AMD");
const signs = { USD: "$", AMD: "֏" };

export function convert(amount, from, to) {
  if (amount === "" || amount == null || from === to) return amount;
  return from === "USD" ? amount * rateAMD : amount / rateAMD;
}

function useChoice(key, choices) {
  const [value, set] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (choices.includes(stored)) return stored;
    } catch {}
    return choices[0];
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }, [key, value]);
  return [value, set];
}

export function usePreferences() {
  const [lang, setLang] = useChoice("respectLanguage", languages);
  const [currency, setCurrency] = useChoice("respectCurrency", currencies);
  const tr = (text) =>
    lang === "hy" || !Object.hasOwn(messages, text)
      ? text
      : messages[text][lang === "en" ? 0 : 1];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "Respect Realty · " + tr("Անշարժ գույք");
  }, [lang]);
  const target = (type) => (currency === "original" ? source(type) : currency);
  const symbol = (type) => signs[target(type)];
  const amount = (n, type) => convert(n, source(type), target(type));
  const base = (n, type) => convert(n, target(type), source(type));
  const display = (n, type) => {
    if (n == null || n === "") return "";
    if (source(type) === target(type)) return n;
    return +amount(n, type).toFixed(2);
  };
  const locales = { hy: "fr-FR", en: "en-US", ru: "ru-RU" };
  const formats = { USD: 2, AMD: 0 };
  const money = (n, type) =>
    Number(amount(n, type)).toLocaleString(locales[lang], {
      maximumFractionDigits: formats[target(type)],
    }) +
    " " +
    symbol(type);
  return {
    lang,
    setLang,
    currency,
    setCurrency,
    tr,
    symbol,
    amount,
    display,
    base,
    money,
  };
}

export function Preferences() {
  const { lang, setLang, currency, setCurrency, tr } = useLocale();
  return (
    <div className="preferences">
      <label>
        <select
          aria-label={tr("Լեզու")}
          value={lang}
          onChange={(e) => setLang(e.target.value)}
        >
          {languages.map((code) => (
            <option key={code} value={code} lang={code}>
              {code.toUpperCase()}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <label>
        <select
          aria-label={tr("Արժույթ")}
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          <option value="original">{tr("Սկզբնական")}</option>
          <option>AMD</option>
          <option>USD</option>
        </select>
        <span aria-hidden="true">
          {currency === "original" ? "֏/$" : currency}
        </span>
        <ChevronDown />
      </label>
    </div>
  );
}

export function Rate() {
  const { tr, currency } = useLocale();
  if (currency === "original") return null;
  return (
    <small className="fxNote">
      <a
        href="https://www.cba.am/hy/exchange-rates-archive"
        target="_blank"
        rel="noreferrer"
      >
        {tr("ՀՀ ԿԲ · ֆիքսված փոխարժեք")} · 01.12.2026
      </a>{" "}
      · 1 USD ≈ {rateAMD} AMD
    </small>
  );
}
