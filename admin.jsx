import { Choice } from "./Choice.jsx";
import React, { useState, useMemo, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  LayoutDashboard,
  Building2,
  Search,
  MousePointer2,
  Users,
  Heart,
  HeartOff,
  Eye,
  Phone,
  Inbox,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Download,
  ChartNoAxesCombined,
  ArrowLeft,
  SearchX,
} from "lucide-react";
import { report, formatDay, calendarDay } from "./analytics.js";
import css from "./adminStyle.js";

const fmt = (n) => n.toLocaleString("fr-FR");
const pct = (part, total) =>
  total ? ((100 * part) / total).toFixed(1).replace(".", ",") + "%" : "—";
const metrics = {
  visits: ["Այցելություններ", MousePointer2],
  unique: ["Եզակի այցելուներ", Users],
  views: ["Գույքերի դիտումներ", Eye],
  adds: ["Պահպանումներ", Heart],
  removes: ["Հեռացումներ", HeartOff],
  calls: ["Համարի սեղմումներ", Phone],
  leads: ["Հայտեր", Inbox],
  searches: ["Որոնումներ", Search],
  empty: ["Առանց արդյունքի", SearchX],
};
const pages = [
  ["Ամփոփում", LayoutDashboard, ["visits", "unique", "views", "leads"]],
  ["Գույքեր", Building2, ["views", "adds", "removes", "calls"]],
  ["Որոնումներ", Search, ["searches", "empty"]],
  ["Հայտեր և կապ", Inbox, ["leads", "calls"]],
];
const palette = ["#756655", "#718096", "#1a202c", "#e2e8f0"];
const dateRange = (r) =>
  formatDay(r.start, true) + " – " + formatDay(r.end, true);
function Trend({ current, previous, metric }) {
  const daily = current.daily.map((v, i) => ({
    date: formatDay(v.day),
    now: v[metric],
    before: previous.daily[i][metric],
    old: formatDay(previous.daily[i].day),
  }));
  return (
    <section className="ad-panel ad-trend">
      <h2>{metrics[metric][0]}</h2>
      <div className="ad-legend">
        <span>{dateRange(current)}</span>
        <span>{dateRange(previous)}</span>
      </div>
      <div
        className="ad-chart"
        role="group"
        aria-label={metrics[metric][0] + " ըստ օրերի"}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={1}>
          <AreaChart
            data={daily}
            margin={{ top: 10, left: 0, right: 18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="ad-shade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette[0]} stopOpacity={0.19} />
                <stop offset="100%" stopColor={palette[0]} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke={palette[3]}
              strokeDasharray="3 4"
            />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              minTickGap={23}
              tickMargin={10}
              tick={{ fontSize: 11, fill: palette[2] }}
            />
            <YAxis
              width={35}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tick={{ fontSize: 11, fill: palette[2] }}
            />
            <Tooltip
              content={({ active, payload }) => {
                const d = payload?.[0]?.payload;
                return active && d ? (
                  <div className="ad-tip">
                    <b>Ընտրված շրջան</b>
                    <div>
                      {d.date} · {fmt(d.now)}
                    </div>
                    <b>Նախորդ շրջան</b>
                    <div>
                      {d.old} · {fmt(d.before)}
                    </div>
                  </div>
                ) : null;
              }}
            />
            <Area
              type="monotone"
              dataKey="before"
              name="Նախորդ շրջան"
              fill="none"
              stroke={palette[1]}
              strokeWidth={1.8}
              strokeDasharray="5 5"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="now"
              name="Ընտրված շրջան"
              fill="url(#ad-shade)"
              stroke={palette[0]}
              strokeWidth={2.6}
              activeDot={{ r: 5, stroke: "white", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
function Distribution({ page, current }) {
  const { totals: t, listings } = current;
  const groups =
    page === 2
      ? [
          ["Արդյունքով", t.searches - t.empty],
          ["Առանց արդյունքի", t.empty],
        ]
      : page === 3
        ? [
            ["Հայտեր", t.leads],
            ["Համարի սեղմումներ", t.calls],
          ]
        : ["Նորակառույցներ", "Վաճառք", "Վարձակալություն"].map((name, i) => [
            name,
            listings
              .filter((p) => p.type === i)
              .reduce((n, p) => n + p.views, 0),
          ]);
  const data = groups.map(([name, value]) => ({ name, value })),
    total = data.reduce((n, o) => n + o.value, 0);
  return (
    <section className="ad-panel ad-split">
      <h2>
        {page === 2
          ? "Որոնման արդյունքներ"
          : page === 3
            ? "Կապի գործողություններ"
            : "Դիտումներն ըստ շուկայի"}
      </h2>
      <div className="ad-ring">
        <PieChart width={152} height={152}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={54}
            outerRadius={73}
            startAngle={90}
            endAngle={-270}
            paddingAngle={2}
            isAnimationActive={false}
          >
            {data.map((d, i) => (
              <Cell key={d.name} fill={palette[i]} />
            ))}
          </Pie>
        </PieChart>
        <div>
          <strong>{fmt(total)}</strong>Ընդամենը
        </div>
      </div>
      {data.map(({ name, value }, i) => (
        <div key={name} className="ad-group">
          <i style={{ background: palette[i] }} />
          {name}
          <b>{fmt(value)}</b>
          <span>{pct(value, total)}</span>
        </div>
      ))}
    </section>
  );
}
function download(rows, columns, current) {
  const cells = (r) =>
    r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(",");
  const csv = [
    cells(["Ցուցադրական տվյալներ", dateRange(current)]),
    cells(columns.map((c) => c.header)),
    ...rows.map((r) => cells(columns.map((c) => r[c.accessorKey]))),
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "respect-demo-" + formatDay(current.end, true) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Ranking({ current, page }) {
  const query = page === 2;
  const [emptyOnly, filter] = useState(false);
  const [sorting, sort] = useState([
    { id: query ? "count" : page === 3 ? "leads" : "views", desc: true },
  ]);
  const data = useMemo(
    () =>
      query
        ? current.terms.filter((r) => !emptyOnly || !r.matches)
        : current.listings,
    [current, query, emptyOnly],
  );
  const columns = useMemo(() => {
    const keys = query
      ? [
          ["title", "Որոնում"],
          ["count", "Որոնումների քանակ"],
          ["matches", "Գտնված գույքեր"],
        ]
      : [
          ["title", "Գույք"],
          ["views", "Դիտումներ"],
          ["adds", "Պահպանումներ"],
          ["removes", "Հեռացումներ"],
          ["calls", "Համարի սեղմումներ"],
          ["leads", "Հայտեր"],
        ];
    return keys.map(([accessorKey, header]) => ({
      accessorKey,
      header,
      cell: (info) => {
        const p = info.row.original;
        if (accessorKey === "title")
          return (
            <a href={p.link}>
              {!query && <img loading="lazy" alt="" src={p.thumb} />}
              <span>
                {p.title}
                {!query && (
                  <small>
                    {p.place} · {p.code || p.id.toUpperCase()}
                  </small>
                )}
              </span>
              <ArrowUpRight />
            </a>
          );
        if (accessorKey === "matches" && !p.matches)
          return <strong>0 · Չի գտնվել</strong>;
        return fmt(info.getValue());
      },
    }));
  }, [query]);
  const [{ id, desc }] = sorting;
  const rows = useMemo(
    () =>
      [...data].sort((a, b) => {
        const delta =
          id === "title" ? a.title.localeCompare(b.title, "hy") : a[id] - b[id];
        return desc ? -delta : delta;
      }),
    [data, id, desc],
  );
  return (
    <section className="ad-panel ad-ranking">
      <div className="ad-rank-head">
        <h2>
          {query
            ? "Որոնման պայմաններ"
            : page === 3
              ? "Կապն ըստ գույքի"
              : "Գույքերի ցուցանիշներ"}
        </h2>
        {query ? (
          <label>
            <input
              type="checkbox"
              checked={emptyOnly}
              onChange={(e) => filter(e.target.checked)}
            />
            Միայն առանց արդյունքի
          </label>
        ) : null}
        <div className={query ? "ad-mobile-sort" : "ad-sort"}>
          <Choice
            aria-label="Դասավորել ըստ"
            value={sorting[0].id}
            onChange={(id) => sort([{ id, desc: id !== "title" }])}
          >
            {columns.map((col) => (
              <option key={col.accessorKey} value={col.accessorKey}>
                {col.header}
              </option>
            ))}
          </Choice>
          <button
            className="ad-direction"
            aria-label={
              desc ? "Դասավորել աճման կարգով" : "Դասավորել նվազման կարգով"
            }
            onClick={() => sort([{ id, desc: !desc }])}
          >
            {desc ? <ArrowDown /> : <ArrowUp />}
          </button>
        </div>
        <button
          className="ad-export"
          onClick={() => download(rows, columns, current)}
        >
          <Download />
          Ներբեռնել CSV
        </button>
      </div>
      <div
        className="ad-scroll"
        tabIndex={0}
        role="region"
        aria-label="Տվյալների աղյուսակ"
      >
        <table>
          <thead>
            <tr>
              {columns.map((h) => {
                const order =
                    h.accessorKey === id ? (desc ? "desc" : "asc") : null,
                  Icon =
                    order === "desc"
                      ? ArrowDown
                      : order === "asc"
                        ? ArrowUp
                        : ArrowUpDown;
                return (
                  <th
                    scope="col"
                    key={h.accessorKey}
                    aria-sort={
                      order
                        ? order === "desc"
                          ? "descending"
                          : "ascending"
                        : "none"
                    }
                  >
                    <button
                      onClick={() =>
                        sort([
                          {
                            id: h.accessorKey,
                            desc: order
                              ? order === "asc"
                              : h.accessorKey !== "title",
                          },
                        ])
                      }
                    >
                      {h.header}
                      <Icon />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id || r.link}>
                {columns.map((c) => (
                  <td key={c.accessorKey} data-label={c.header}>
                    {c.cell({
                      row: { original: r },
                      getValue: () => r[c.accessorKey],
                    })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>Տվյալներ չկան</p>}
      </div>
    </section>
  );
}
export default function Admin({ catalog, queries, logo }) {
  const [days, setDays] = useState(30),
    [page, setPage] = useState(0),
    [metric, setMetric] = useState("visits");
  const end = calendarDay() - 1;
  const [current, previous] = useMemo(
    () => [
      report(days, catalog, queries, end),
      report(days, catalog, queries, end - days),
    ],
    [days, end, catalog, queries],
  );
  useEffect(() => {
    const title = document.title,
      lang = document.documentElement.lang;
    document.title = "Կառավարման վահանակ · Respect Realty";
    document.documentElement.lang = "hy";
    return () => {
      document.title = title;
      document.documentElement.lang = lang;
    };
  }, []);
  return (
    <div className="ad" lang="hy">
      <style>{css}</style>
      <div className="ad-top">
        <div className="ad-wrap">
          {logo}
          <span className="ad-brand">
            <ChartNoAxesCombined />
            Կառավարման վահանակ
          </span>
          <a className="ad-return" href="#home">
            <ArrowLeft />
            Դեպի կայք
          </a>
        </div>
      </div>
      <main>
        <div className="ad-wrap">
          <div className="ad-intro">
            <div>
              <h1>Վերլուծություն</h1>
              <p>
                <b>Ցուցադրական տվյալներ</b> · Իրական այցելություններ չեն
                գրանցվում։
              </p>
            </div>
            <div className="ad-dates">
              <div>
                {[7, 30, 90].map((n) => (
                  <button
                    key={n}
                    aria-pressed={n === days}
                    onClick={() => setDays(n)}
                  >
                    {n} օր
                  </button>
                ))}
              </div>
              <small>
                <CalendarDays />
                {dateRange(current)}
              </small>
            </div>
          </div>
          <div className="ad-tabs">
            {pages.map(([name, Icon, keys], i) => (
              <button
                key={i}
                aria-pressed={page === i}
                onClick={() => {
                  if (page !== i) {
                    setPage(i);
                    setMetric(keys[0]);
                  }
                }}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
          <div className="ad-kpis">
            {pages[page][2].map((k) => {
              const [name, Icon] = metrics[k],
                count = current.totals[k],
                prior = previous.totals[k],
                change = prior
                  ? Number((((count - prior) / prior) * 100).toFixed(1))
                  : null;
              return (
                <button
                  key={k}
                  aria-pressed={metric === k}
                  onClick={() => setMetric(k)}
                >
                  <span>
                    <Icon />
                    {name}
                  </span>
                  <strong>{fmt(count)}</strong>
                  <small>
                    {prior
                      ? (change > 0 ? "+" : "") +
                        change.toFixed(1).replace(".", ",") +
                        "%"
                      : "—"}{" "}
                    <span>նախորդ {days} օրվա համեմատ</span>
                  </small>
                </button>
              );
            })}
          </div>
          <div className="ad-plots">
            <Trend current={current} previous={previous} metric={metric} />
            <Distribution current={current} page={page} />
          </div>
          <Ranking current={current} page={page} key={page} />
          <p className="ad-note">
            Ժամերը՝ Երևանի ժամանակով։ Այսօրվա տվյալները ներառված չեն։ Եզակի
            այցելուները հաշվվում են ամբողջ ժամանակահատվածում մեկ անգամ։
            Պահպանումներն ու հեռացումները նախընտրածների ցանկի փոփոխություններն
            են։ Համարի սեղմումը չի հաստատում, որ զանգը կայացել է։
          </p>
        </div>
      </main>
    </div>
  );
}
