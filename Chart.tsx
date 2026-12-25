import { useState } from "react";
import {
  Send,
  UserCheck,
  MessagesSquare,
  CalendarCheck,
  ChartNoAxesCombined,
  ListFilter,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { type Lead, count, stages, num, rate } from "./data";
const icons = [Send, UserCheck, MessagesSquare, CalendarCheck];

function Flow({ values }: { values: number[] }) {
  // Use a compressed scale so small final stages stay visible.
  const high = values.map((v) => 154 - 145 * Math.pow(v / values[0], 0.39));
  return (
    <svg
      className="flow"
      viewBox="0 0 1000 155"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="peach" x2="1" y2=".1">
          <stop stopColor="#ff5427" />
          <stop offset=".55" stopColor="#ff8645" />
          <stop offset="1" stopColor="#ffb95d" />
        </linearGradient>
      </defs>
      {[1, 0.78, 0.54, 0.3].map((s, j) => {
        const y = high.map((v) => 155 - (155 - v) * s);
        let path = "M0 " + y[0] + " H105";
        for (let i = 1; i < 4; i++) {
          const x = 250 * i;
          path +=
            " C " +
            (x + 10) +
            " " +
            y[i - 1] +
            " " +
            (x - 10) +
            " " +
            y[i] +
            " " +
            (x + 125) +
            " " +
            y[i];
        }
        return (
          <path
            key={s}
            d={path + " H1000V155H0Z"}
            fill={j ? "white" : "url(#peach)"}
            opacity={j ? 0.23 : 1}
          />
        );
      })}
    </svg>
  );
}
function Trend({
  rows,
  stage,
  days,
}: {
  rows: Lead[];
  stage: number;
  days: number;
}) {
  const values = Array.from(
    { length: days },
    (_, i) =>
      rows.filter((l) => l.age === days - i - 1 && l.stage >= stage).length,
  );
  const max = Math.max(...values, 1);
  return (
    <div className="trend">
      {values.map((v, i) => (
        <button
          key={i}
          aria-label={days - i - 1 + " days ago, " + v}
          style={{ height: Math.max(2, (100 * v) / max) + "%" }}
        >
          <span>
            {i === days - 1 ? "Today" : days - i - 1 + "d ago"} · {v}
          </span>
        </button>
      ))}
    </div>
  );
}
export function Chart({
  rows,
  days,
  open,
  help,
}: {
  rows: Lead[];
  days: number;
  open: (i: number) => void;
  help: () => void;
}) {
  const [trend, setTrend] = useState(false);
  const [stage, setStage] = useState(0);
  const values = count(rows);
  return (
    <section className="card overflow-hidden">
      <div className="heading">
        <h2>
          Outreach funnel{" "}
          <button aria-label="How metrics work" onClick={help}>
            <Info size={15} />
          </button>
        </h2>
        <div className="switch">
          <button aria-pressed={!trend} onClick={() => setTrend(false)}>
            <ListFilter />
            Funnel
          </button>
          <button aria-pressed={trend} onClick={() => setTrend(true)}>
            <ChartNoAxesCombined />
            Trend
          </button>
        </div>
      </div>
      <div className="relative">
        <div className="metrics grid grid-cols-2 md:grid-cols-4">
          {values.map((n, i) => {
            const Icon = icons[i];
            return (
              <button
                key={i}
                className={trend && stage === i ? "selected" : ""}
                onClick={() => (trend ? setStage(i) : open(i))}
              >
                <div className="flex items-center gap-2">
                  <Icon size={16} />
                  {stages[i]}
                  <ArrowUpRight className="jump" size={14} />
                </div>
                <strong>{num(n)}</strong>
                <div className="caption">
                  {i ? (
                    <>
                      <b>{rate(n, values[i - 1])}</b> of{" "}
                      {["", "sent", "accepted", "replies"][i]}
                    </>
                  ) : (
                    "Total outreach"
                  )}
                </div>
              </button>
            );
          })}
        </div>
        {trend ? (
          <>
            <Trend rows={rows} days={days} stage={stage} />
            <div className="flex justify-between px-6 pb-3 text-xs text-stone-500">
              <span>{days - 1} days ago</span>By invite date<span>Today</span>
            </div>
          </>
        ) : (
          <Flow values={values} />
        )}
      </div>
    </section>
  );
}
