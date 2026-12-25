import { useState, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ChartColumn,
  Send,
  Users,
  ChevronDown,
  ChevronRight,
  CalendarDays,
  Download,
  Search,
  Rocket,
  Layers,
  BriefcaseBusiness,
  Globe,
  CodeXml,
  ArrowDownUp,
  CircleHelp,
  X,
  Bookmark,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { leads, campaigns, stages, count, num, rate, type Lead } from "./data";
import { Chart } from "./Chart";
import "./style.css";

const tabs = ["Analytics", "Campaigns", "Leads"];
const logos = [Rocket, Layers, CodeXml, BriefcaseBusiness, Globe];
const colors = ["purple", "blue", "orange", "pink", "teal"];
const daysList = [7, 14, 30];
function Select({
  label,
  children,
  options,
  value,
  onChange,
}: {
  label: string;
  children?: ReactNode;
  options: string[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="control relative">
      {children}
      {options[value]}
      <ChevronDown size={14} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="absolute inset-0 opacity-0 w-full cursor-pointer"
      >
        {options.map((x, i) => (
          <option key={x} value={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}
function download(rows: Lead[]) {
  const csv = [
    "Name,Company,Campaign,Latest stage,Days since invite",
    ...rows.map((l) =>
      [l.name, l.company, campaigns[l.c], stages[l.stage], l.age].join(","),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv" }),
  );
  link.download = "ampliflow-demo.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function App() {
  const [tab, setTab] = useState(0),
    [campaign, setCampaign] = useState(0),
    [period, setPeriod] = useState(2);
  const [query, setQuery] = useState(""),
    [sort, setSort] = useState(1),
    [asc, setAsc] = useState(false);
  const [stage, setStage] = useState(0),
    [page, setPage] = useState(0),
    [onlySaved, saveFilter] = useState(false);
  const [saved, setSaved] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("ampli.saved") || "[]");
    } catch {
      return [];
    }
  });
  const help = useRef<HTMLDialogElement>(null);
  const days = daysList[period];
  const rows = leads.filter(
    (x) => x.age < days && (!campaign || x.c === campaign - 1),
  );
  const match = (s: string) =>
    s.toLowerCase().includes(query.trim().toLowerCase());
  const visible = rows
    .filter(
      (x) =>
        (stage === 4 ? x.stage === 2 : x.stage >= stage) &&
        (!onlySaved || saved.includes(x.id)) &&
        match(x.name + " " + x.company + " " + campaigns[x.c]),
    )
    .sort((a, b) => a.age - b.age);
  const stats = campaigns
    .map((name, i) => {
      const v = count(rows.filter((x) => x.c === i));
      return { name, i, v, keys: [name, ...v, v[2] / v[1]] };
    })
    .filter((x) => x.v[0] && match(x.name))
    .sort(
      (a, b) =>
        (asc ? 1 : -1) *
        (sort
          ? Number(a.keys[sort]) - Number(b.keys[sort])
          : a.name.localeCompare(b.name)),
    );
  function go(t: number, s = 0) {
    setTab(t);
    setQuery("");
    setStage(s);
    setPage(0);
    saveFilter(false);
    window.scrollTo(0, 0);
  }
  function toggle(id: number) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    if (onlySaved && visible.length === page * 10 + 1)
      setPage(Math.max(0, page - 1));
    try {
      localStorage.setItem("ampli.saved", JSON.stringify(next));
    } catch {}
  }
  const search = (
    <label className="control search">
      <Search size={16} />
      <input
        aria-label="Search"
        placeholder={tab === 2 ? "Search leads" : "Search campaigns"}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(0);
        }}
      />
      {query && (
        <button
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            setPage(0);
          }}
        >
          <X size={14} />
        </button>
      )}
    </label>
  );
  const exported =
    tab === 2 ? visible : rows.filter((x) => match(campaigns[x.c]));
  return (
    <>
      <header>
        <div className="wrap flex items-center">
          <button
            className="brand"
            onClick={() => {
              go(0);
              setCampaign(0);
              setPeriod(2);
            }}
          >
            <svg width="34" height="32" viewBox="0 0 34 32" fill="currentColor">
              <path d="M0 27 12 5Q13 3 15 3H21L8 27ZM12 27 23 7 34 27H25L23 22H18L15.5 27Z" />
            </svg>
            Ampliflow
          </button>
          <nav>
            {tabs.map((x, i) => {
              const Icon = [ChartColumn, Send, Users][i];
              return (
                <button
                  key={x}
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => {
                    go(i);
                    if (i === 1) setCampaign(0);
                  }}
                >
                  <Icon size={17} />
                  {x}
                </button>
              );
            })}
          </nav>
          <div className="ml-auto flex gap-5 items-center">
            <button className="demo" onClick={() => help.current?.showModal()}>
              Demo data
            </button>
            <button aria-label="Help" onClick={() => help.current?.showModal()}>
              <CircleHelp size={19} />
            </button>
            <span className="avatar">AK</span>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <h1>{tab ? tabs[tab] : "Campaign analytics"}</h1>
          <div className="filters">
            {tab !== 1 && (
              <Select
                options={["All campaigns", ...campaigns]}
                label="Campaign"
                value={campaign}
                onChange={(v) => {
                  setCampaign(v);
                  setPage(0);
                }}
              >
                <Megaphone size={16} />
              </Select>
            )}
            <Select
              options={daysList.map((d) => "Last " + d + " days")}
              label="Period"
              value={period}
              onChange={(v) => {
                setPeriod(v);
                setPage(0);
              }}
            >
              <CalendarDays size={16} />
            </Select>
            <button
              className="control primary"
              disabled={!exported.length}
              onClick={() => download(exported)}
            >
              <Download size={16} />
              Export
            </button>
          </div>
        </div>
        {tab === 0 && (
          <Chart
            rows={rows}
            days={days}
            open={(s) => go(2, s)}
            help={() => help.current?.showModal()}
          />
        )}
        {tab !== 2 ? (
          <section className="card">
            <div className="heading">
              <h2>
                {tab ? "All campaigns" : "Campaign performance"}{" "}
                <small>{stats.length}</small>
              </h2>
              {search}
            </div>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      "Campaign",
                      "Status",
                      "Invites sent",
                      "Accepted",
                      "Replied",
                      "Booked",
                      "Reply rate",
                    ].map((name, i) => {
                      const k = i ? i - 1 : 0;
                      return (
                        <th key={name}>
                          {i === 1 ? (
                            name
                          ) : (
                            <button
                              onClick={() => {
                                setSort(k);
                                setAsc(sort === k ? !asc : k === 0);
                              }}
                            >
                              {name}
                              {k === sort ? (
                                <span>{asc ? "↑" : "↓"}</span>
                              ) : (
                                <ArrowDownUp size={12} />
                              )}
                            </button>
                          )}
                        </th>
                      );
                    })}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {stats.map(({ name, i, v }) => {
                    const Icon = logos[i];
                    const drill = (s: number) => {
                      setCampaign(i + 1);
                      go(2, s);
                    };
                    return (
                      <tr
                        key={i}
                        onClick={() => {
                          setCampaign(i + 1);
                          go(0);
                        }}
                      >
                        <td>
                          <button className="font-semibold">
                            <span className={"logo " + colors[i]}>
                              <Icon size={17} />
                            </span>
                            {name}
                          </button>
                        </td>
                        <td>
                          <span
                            className={"status " + (i === 2 ? "paused" : "")}
                          >
                            {i === 2 ? "Paused" : "Active"}
                          </span>
                        </td>
                        {v.map((x, j) => (
                          <td
                            key={j}
                            data-label={
                              ["Sent", "Accepted", "Replied", "Booked"][j]
                            }
                          >
                            <button
                              className="numeric"
                              aria-label={name + " " + stages[j] + " " + x}
                              onClick={(e) => {
                                e.stopPropagation();
                                drill(j);
                              }}
                            >
                              {num(x)}
                            </button>
                          </td>
                        ))}
                        <td data-label="Reply rate">
                          <div className="flex items-center gap-3">
                            {rate(v[2], v[1])}
                            <div className="bar">
                              <div style={{ width: rate(v[2], v[1]) }} />
                            </div>
                          </div>
                        </td>
                        <td>
                          <ChevronRight size={16} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {!stats.length && (
              <p className="empty">No campaigns match your search.</p>
            )}
          </section>
        ) : (
          <section className="card">
            <div className="heading">
              <h2>
                {num(visible.length)} {visible.length === 1 ? "lead" : "leads"}
              </h2>
              <div className="filters">
                <Select
                  label="Stage reached"
                  value={stage}
                  options={[
                    "All stages",
                    "Accepted or later",
                    "Replied or later",
                    "Meetings booked",
                    "Replied, no meeting",
                  ]}
                  onChange={(v) => {
                    setStage(v);
                    setPage(0);
                  }}
                />
                <button
                  className="control"
                  aria-pressed={onlySaved}
                  onClick={() => {
                    saveFilter(!onlySaved);
                    setPage(0);
                  }}
                >
                  <Bookmark size={15} />
                  Saved
                </button>
                {search}
              </div>
            </div>
            {stage === 2 && (
              <div className="shortcut">
                <button
                  onClick={() => {
                    setStage(4);
                    setPage(0);
                  }}
                >
                  Show replies without a meeting (
                  {visible.filter((l) => l.stage === 2).length}){" "}
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
            <div className="scroll">
              <table className="people">
                <thead>
                  <tr>
                    {[
                      "Lead",
                      "Company",
                      "Campaign",
                      "Latest stage",
                      "Invited",
                      "Save",
                    ].map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.slice(page * 10, page * 10 + 10).map((l) => (
                    <tr key={l.id}>
                      <td className="font-semibold">{l.name}</td>
                      <td>{l.company}</td>
                      <td>{campaigns[l.c]}</td>
                      <td>{stages[l.stage]}</td>
                      <td data-label="Invited">
                        {l.age ? l.age + "d ago" : "Today"}
                      </td>
                      <td>
                        <button
                          aria-label={"Save " + l.name}
                          aria-pressed={saved.includes(l.id)}
                          onClick={() => toggle(l.id)}
                        >
                          <Bookmark
                            size={18}
                            fill={
                              saved.includes(l.id) ? "currentColor" : "none"
                            }
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visible.length ? (
              <p className="empty">
                No leads found. Try changing the filters or search.
              </p>
            ) : (
              <div className="heading">
                <button disabled={!page} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                Page {page + 1} of {Math.ceil(visible.length / 10)}
                <button
                  disabled={(page + 1) * 10 >= visible.length}
                  onClick={() => setPage(page + 1)}
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            )}
          </section>
        )}
        <footer>Independent Ampliflow concept · Fictional data</footer>
      </main>
      <dialog ref={help}>
        <div className="flex justify-between">
          <h2>Reading the funnel</h2>
          <button aria-label="Close" onClick={() => help.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Each period groups leads by when they were invited. Counts include
          everyone who reached a stage, even if they progressed further.
          Percentages compare adjacent stages. Reply rate is replies divided by
          acceptances.
        </p>
        <p>
          The shaded funnel illustrates the drop between stages on a compressed
          scale. Select a count to see the people behind it. In Trend, choose a
          metric to see daily counts by invite date.
        </p>
        <p>
          Try Leads → Replied, no meeting. Bookmark people for review and export
          your filtered list. Bookmarks stay in this browser when storage is
          available. This prototype uses fictional data and sends no messages.
        </p>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
