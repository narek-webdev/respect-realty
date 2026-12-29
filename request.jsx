import { CircleCheck, RotateCcw, Phone, Mail } from "lucide-react";
import { Choice } from "./Choice.jsx";
import React, { useState } from "react";
import { choices, regions } from "./catalog.js";
import { useLocale } from "./locale.jsx";

export function RequestPage({ property: p, service, back, asset }) {
  const { tr, money } = useLocale();
  const renovation = service === "renovation",
    contact = service === "contact";
  const short = !!p || renovation || contact;
  const title = p
    ? p.type === 1
      ? "Պայմանավորվել այցի մասին"
      : "Ճշտել հասանելիությունը"
    : renovation
      ? "Վերանորոգման հայտ"
      : contact
        ? "Թողնել հաղորդագրություն"
        : "Նոր հայտ";
  const [offer, setOffer] = useState(false);
  const [region, change] = useState(
    p?.place === "Դիլիջան" ? "Տավուշ" : p ? "Երևան" : "",
  );
  const [issue, fail] = useState(""),
    [done, finish] = useState(false);
  const status = React.useRef(null);
  React.useEffect(() => {
    if (done) status.current?.focus();
  }, [done]);
  const options = (list) =>
    list.map((x) => (
      <option key={x} value={x}>
        {tr(x)}
      </option>
    ));
  const empty = <option value="">{tr("Ընտրել")}</option>;
  function verify(e) {
    e.preventDefault();
    for (const el of e.currentTarget.elements) {
      if (!el.willValidate) continue;
      let error =
        el.required && !el.value.trim()
          ? "Այս դաշտը պարտադիր է։"
          : el.type === "tel" &&
              !/^\+?\d{8,15}$/.test(el.value.replace(/[ ()-]/g, ""))
            ? "Գրեք 8–15 թվանշան, օրինակ՝ +374 91 123456։"
            : el.type === "file" &&
                Array.from(el.files).some((f) => !f.type.startsWith("image/"))
              ? "Ընտրեք միայն նկարներ։"
              : !el.validity.valid
                ? el.type === "email"
                  ? "Նշեք վավեր էլ․ հասցե։"
                  : "Գրեք դրական թիվ՝ նշված ճշտությամբ։"
                : "";
      if (error) {
        fail(el.name);
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", "req-error");
        el.focus();
        el.scrollIntoView({ block: "center" });
        return setMessage(error);
      }
    }
    finish(true);
    window.scrollTo(0, 0);
  }
  const [message, setMessage] = useState("");
  const field = (name, label, control, required = false) => (
    <label>
      {tr(label)}
      {required ? " *" : ""}
      {React.cloneElement(control, { name, required, "aria-label": tr(label) })}
      {issue === name && (
        <small id="req-error" role="alert">
          {tr(message)}
        </small>
      )}
    </label>
  );
  return (
    <div className="wrap page requestPage">
      {back}
      <h1>{tr(title)}</h1>
      {p && (
        <a
          className="requestProperty"
          href={(p.code ? "#apartment/" : "#item/") + p.id}
        >
          <img src={asset(p.cardImage || p.img)} alt="" />
          <span>
            <strong>{tr(p.title)}</strong>
            <small>
              {tr(p.place)}, {tr(p.address)} · ID {p.id}
            </small>
          </span>
          {p.price && <b>{money(p.price, p.type)}</b>}
        </a>
      )}
      <div className="requestLayout">
        {done ? (
          <div role="status" className="requestDone" ref={status} tabIndex={-1}>
            <CircleCheck aria-hidden="true" />
            <h2>{tr("Փորձնական ձևը լրացված է։ Տվյալներ չեն ուղարկվել։")}</h2>
            <button
              className="primary"
              onClick={() => {
                finish(false);
                setOffer(false);
                change(p?.place === "Դիլիջան" ? "Տավուշ" : p ? "Երևան" : "");
                fail("");
              }}
            >
              <RotateCcw />
              {tr("Նոր հայտ")}
            </button>
            <a className="wine" href="#home">
              {tr("Գլխավոր")}
            </a>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={verify}
            onChange={(e) => {
              e.target.removeAttribute("aria-invalid");
              e.target.removeAttribute("aria-describedby");
              if (e.target.name === issue) fail("");
            }}
          >
            {short ? (
              <fieldset className="briefForm">
                <legend>{tr("Կոնտակտային տվյալներ")}</legend>
                {field(
                  "name",
                  "Անուն",
                  <input autoComplete="name" maxLength={100} />,
                  true,
                )}
                {field(
                  "phone",
                  "Հեռախոս",
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="+374 __ ______"
                  />,
                  true,
                )}
                {renovation && (
                  <>
                    {field(
                      "area",
                      "Մակերես, մ²",
                      <input type="number" min="0.01" step="0.01" />,
                    )}
                    {field(
                      "finish",
                      "Վերանորոգում",
                      <Choice>
                        {empty}
                        {options(choices.condition)}
                      </Choice>,
                    )}
                  </>
                )}
                <div className="reqNote">
                  {field(
                    "comment",
                    renovation
                      ? "Ցանկալի աշխատանքներ"
                      : p
                        ? "Այցի նախընտրելի ժամ կամ հարց"
                        : "Հաղորդագրություն",
                    <textarea rows={4} maxLength={1500} />,
                    contact,
                  )}
                </div>
              </fieldset>
            ) : (
              <>
                <fieldset>
                  <legend>01　{tr("Հայտի մասին")}</legend>
                  {field(
                    "intent",
                    "Հայտի տեսակ",
                    <Choice
                      value={offer ? "offer" : "seek"}
                      onChange={(e) => setOffer(e === "offer")}
                    >
                      <option value="seek">{tr("Փնտրում եմ")}</option>
                      <option value="offer">{tr("Առաջարկում եմ")}</option>
                    </Choice>,
                    true,
                  )}
                  {field(
                    "deal",
                    "Գործարք",
                    <Choice
                      defaultValue={
                        p?.type === 2 ? "Վարձակալություն" : "Վաճառք"
                      }
                    >
                      {options(["Վաճառք", "Վարձակալություն"])}
                    </Choice>,
                    true,
                  )}
                  {field(
                    "kind",
                    "Գույքի տեսակ",
                    <Choice defaultValue={p?.kind || "Բնակարան"}>
                      {options(choices.kind)}
                    </Choice>,
                    true,
                  )}
                </fieldset>
                <fieldset>
                  <legend>02　{tr("Կոնտակտային տվյալներ")}</legend>
                  {field(
                    "name",
                    "Անուն Ազգանուն",
                    <input autoComplete="name" maxLength={100} />,
                    true,
                  )}
                  {field(
                    "phone",
                    "Հեռախոս",
                    <input
                      type="tel"
                      placeholder="+374 __ ______"
                      autoComplete="tel"
                    />,
                    true,
                  )}
                  {field(
                    "email",
                    "Էլեկտրոնային հասցե",
                    <input type="email" autoComplete="email" />,
                  )}
                </fieldset>
                <fieldset>
                  <legend>03　{tr("Գույքի տվյալներ")}</legend>
                  {field(
                    "region",
                    "Մարզ",
                    <Choice value={region} onChange={change}>
                      {empty}
                      {options(Object.keys(regions))}
                    </Choice>,
                  )}
                  {field(
                    "district",
                    "Համայնք",
                    <Choice
                      key={region}
                      disabled={!region}
                      defaultValue={
                        regions[region]?.includes(p?.place) ? p.place : ""
                      }
                    >
                      {empty}
                      {options(regions[region] || [])}
                    </Choice>,
                  )}
                  {field(
                    "finish",
                    "Վերանորոգում",
                    <Choice>
                      {empty}
                      {options(choices.condition)}
                    </Choice>,
                  )}
                  {field(
                    "rooms",
                    "Սենյակներ",
                    <input type="number" min="1" defaultValue={p?.rooms} />,
                  )}
                  {field(
                    "area",
                    "Մակերես, մ²",
                    <input
                      type="number"
                      min=".01"
                      step=".01"
                      defaultValue={p?.area}
                    />,
                  )}
                  {field(
                    "price",
                    "Գին, $",
                    <input
                      type="number"
                      min=".01"
                      step=".01"
                      defaultValue={p?.type ? p.price : undefined}
                    />,
                  )}
                  {offer && (
                    <>
                      {field("address", "Փողոց", <input />)}
                      {field(
                        "images",
                        "Լուսանկարներ (ըստ ցանկության)",
                        <input type="file" accept="image/*" multiple />,
                      )}
                    </>
                  )}
                  <div className="reqNote">
                    {field(
                      "comment",
                      "Հաղորդագրություն",
                      <textarea rows={4} />,
                    )}
                  </div>
                </fieldset>
              </>
            )}
            <p>{tr("Նախատիպ․ հայտը չի ուղարկվում գործակալությանը։")}</p>
            <button className="primary">{tr("Ստուգել հայտը")}</button>
          </form>
        )}
        <aside>
          <h2>{tr("Կապ")}</h2>
          <a href={renovation ? "tel:+37444884000" : "tel:+37491884000"}>
            <Phone />
            {renovation ? "+374 44 884000" : "+374 91 884000"}
          </a>
          <a href="mailto:respectrealtygroup@gmail.com">
            <Mail />
            respectrealtygroup@gmail.com
          </a>
          {!short && (
            <a href="#submit-property">{tr("Սեփականատիրոջ հայտ")} →</a>
          )}
        </aside>
      </div>
    </div>
  );
}
