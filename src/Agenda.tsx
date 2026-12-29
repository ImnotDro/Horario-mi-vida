import { useState, useRef } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  GraduationCap,
  MapPin,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Timer,
  CalendarDays,
  ArrowUpRight,
  Coffee,
} from "lucide-react";
import { useData, patch, type Task } from "./store";
import { type Slot } from "./data/schedule";
import {
  add,
  day,
  duration,
  gap,
  hm,
  label,
  mins,
  monday,
  on,
  status,
  stats,
} from "./time";
import { greetings, messages, wishes } from "./data/messages";
import { Mochi } from "./Mochi";
export type Clock = { date: string; m: number };
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const short = (d: string) =>
  label(d, { day: "numeric", month: "short" });
export const typeOf = (s: Slot) => (s.help ? "Ayudantía" : "Clase");
export const sorted = (tasks: Task[]) =>
  [...tasks].sort(
    (a, b) =>
      +a.done - +b.done ||
      (a.date + (a.time || "23:59")).localeCompare(
        b.date + (b.time || "23:59"),
      ),
  );
export function due(t: Task, { date, m }: Clock) {
  const n = (Date.parse(t.date) - Date.parse(date)) / 86400000;
  if (t.done) return "Completado";
  if (n < 0 || (!n && t.time && mins(t.time) < m)) return "Vencido";
  return n > 1
    ? "En " + n + " días"
    : n
      ? "Mañana"
      : t.time
        ? duration(mins(t.time) - m)
        : "Hoy";
}
export function Home({
  now,
  go,
  timer,
  covered,
}: {
  now: Clock;
  go: (i: number) => void;
  timer: () => void;
  covered: boolean;
}) {
  const d = useData(),
    { m, date } = now,
    { list, up, state, active, total, done, left } = status(date, m, d),
    s = active || up?.slot;
  const [hello, nick] = greetings[m < 720 ? 0 : m < 1200 ? 1 : 2],
    index = Math.floor(Date.parse(date) / 86400000);
  const nextTasks = sorted(
    d.tasks.filter(
      (t) =>
        !t.done &&
        (t.date > date || (t.date === date && (!t.time || mins(t.time) >= m))),
    ),
  ).slice(0, 3);
  return (
    <div className="stack">
      <div className="row greeting">
        <div>
          <small className="date">
            <CalendarDays /> {label(date)}
          </small>
          <h1>
            {hello}, {d.name || nick} <em>♡</em>
          </h1>
        </div>
        <button aria-label="Pomodoro" className="soft" onClick={timer}>
          <Timer />
          <span>Pomodoro</span>
        </button>
      </div>
      <div className="hero">
        <div>
          <div className="badge">
            {
              {
                free: "Hoy tienes el día libre",
                done: "Terminaste por hoy",
                gap: "Ventana · " + duration(left),
                break: "Recreo · " + duration(left),
                before: "En " + duration(left),
                live: "En curso · quedan " + duration(left),
              }[state]
            }
          </div>
          {s ? (
            <>
              <p>
                {active
                  ? "Ahora"
                  : up?.date === date
                    ? "A continuación"
                    : "Próxima · " + short(up!.date)}{" "}
                · {typeOf(s)}
              </p>
              <h2>{d.subjects[s.course].name}</h2>
              <div className="facts">
                <span>
                  <Clock3 /> {s.start} – {s.end}
                </span>
                <span>
                  <MapPin /> {s.room}
                </span>
              </div>
            </>
          ) : (
            <h2>Sin actividades próximas</h2>
          )}
          {state === "gap" && <p>{wishes[index % 4]}</p>}
        </div>
        {!covered && (
          <Mochi
            mode={
              m < 720 && state === "before" && left > 60 ? "morning" : state
            }
          />
        )}
        {total > 0 && (
          <div className="progress">
            <div className="row">
              <b>Progreso de hoy · {Math.round((100 * done) / total)}%</b>
              <b>Salida {list.at(-1)?.end}</b>
            </div>
            <div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: (done / total) * 100 + "%" }}
              />
            </div>
          </div>
        )}
      </div>
      <p className="quote">♡　{messages[index % messages.length]}</p>
      <div className="cols">
        <section className="card stack">
          <div className="row">
            <h2>Mi día</h2>
            <button onClick={() => go(1)}>
              Horario <ArrowUpRight />
            </button>
          </div>
          {list
            .filter((x) => d.show || !x.help)
            .map((x) => (
              <Block
                key={x.start}
                s={x}
                dte={date}
                now={now}
                open={() => go(1)}
              />
            ))}
          {!list.some((x) => d.show || !x.help) && (
            <p className="empty">Sin actividades visibles para hoy.</p>
          )}
        </section>
        <section className="card stack">
          <div className="row">
            <h2>Próximos pendientes</h2>
            <button aria-label="Ver pendientes" onClick={() => go(3)}>
              <ArrowUpRight />
            </button>
          </div>
          {nextTasks.length ? (
            nextTasks.map((t) => (
              <button className="row item" key={t.id} onClick={() => go(3)}>
                {t.title}
                <small>{due(t, now)}</small>
              </button>
            ))
          ) : (
            <div className="empty">
              <CalendarDays />
              <p>Sin evaluaciones ni tareas próximas</p>
              <button onClick={() => go(3)}>+ Agregar pendiente</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
function Block({
  s,
  dte,
  now,
  open,
  week = false,
}: {
  s: Slot;
  dte: string;
  now: Clock;
  open: () => void;
  week?: boolean;
}) {
  const d = useData(),
    sub = d.subjects[s.course],
    past = dte < now.date || (dte === now.date && mins(s.end) <= now.m),
    live = dte === now.date && !past && mins(s.start) <= now.m,
    up = status(now.date, now.m, d).up;
  return (
    <button
      className={
        "block " +
        (s.help ? "tutorial " : "") +
        (past
          ? "past"
          : live
            ? "live"
            : up?.slot === s && up.date === dte
              ? "up"
              : "")
      }
      onClick={open}
      style={{
        backgroundColor: s.help
          ? "color-mix(in srgb," + sub.light + " 47%,white)"
          : sub.light,
        borderColor: sub.color,
        ...(week ? { top: "var(--top)", height: "var(--height)" } : {}),
      }}
    >
      <small>
        {s.help ? <GraduationCap /> : <BookOpen />} {typeOf(s)}{" "}
        {live
          ? "· Ahora"
          : !week && up?.slot === s && dte === up.date
            ? "· Próxima"
            : ""}
      </small>
      <b>{sub.name}</b>
      <span>
        {s.start} – {s.end}
      </span>
      <span>
        <MapPin /> {s.room}
      </span>
    </button>
  );
}
export function Agenda({
  now,
  course,
}: {
  now: Clock;
  course: (i: number) => void;
}) {
  const d = useData(),
    [selected, pick] = useState(now.date),
    [week, setWeek] = useState(innerWidth >= 800),
    [zoom, scale] = useState(1.6),
    touch = useRef(0);
  const start = monday(selected),
    dates = range(7).map((i) => add(start, i)),
    visible = (date: string) => on(date, d).filter((s) => d.show || !s.help),
    list = visible(selected),
    all = dates.flatMap((dt) => on(dt, d)),
    numbers = stats(all);
  const low = Math.min(495, ...all.map((x) => mins(x.start))),
    high = Math.max(1120, ...all.map((x) => mins(x.end))),
    change = (n: number) => pick(add(selected, n * (week ? 7 : 1)));
  return (
    <div className="stack">
      <div className="row">
        <h1>Mi horario</h1>
        <div className="tabs">
          {["Día", "Semana"].map((x, i) => (
            <button
              key={x}
              className={week === !!i ? "chosen" : ""}
              onClick={() => setWeek(!!i)}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="row">
        <button
          className="round"
          aria-label="Anterior"
          onClick={() => change(-1)}
        >
          <ChevronLeft />
        </button>
        <b>
          {week ? short(start) + " – " + short(dates[4]) : label(selected)} ·{" "}
          {selected.slice(0, 4)}
        </b>
        <button
          className="round"
          aria-label="Siguiente"
          onClick={() => change(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="row wrap legend">
        <button className="soft" onClick={() => pick(now.date)}>
          Hoy
        </button>
        <span>
          <BookOpen /> Clase
        </span>
        <label>
          <input
            type="checkbox"
            checked={d.show}
            onChange={() => patch({ show: !d.show })}
          />
          <GraduationCap /> Ayudantía
        </label>
        {week && (
          <label>
            Escala
            <input
              type="range"
              min="1.52"
              max="3"
              step=".04"
              value={zoom}
              onChange={(e) => scale(+e.target.value)}
            />
          </label>
        )}
      </div>
      {week ? (
        <div className="gridscroll card">
          <div
            className="week"
            style={{ gridTemplateColumns: "60px repeat(5,minmax(164px,1fr))" }}
          >
            <strong>Hora</strong>
            {dates.slice(0, 5).map((dt) => (
              <strong key={dt} className={dt === now.date ? "current" : ""}>
                <button
                  onClick={() => {
                    pick(dt);
                    setWeek(false);
                  }}
                >
                  {label(dt, { weekday: "long", day: "numeric" })}
                </button>
              </strong>
            ))}
            <div className="hours" style={{ height: (high - low) * zoom + 18 }}>
              {[
                low,
                ...range(24)
                  .map((i) => 60 * i)
                  .filter((m) => m > low + 14 && m < high - 15),
                high,
              ].map((m) => (
                <small key={m} style={{ top: (m - low) * zoom }}>
                  {hm(m)}
                </small>
              ))}
            </div>
            {dates.slice(0, 5).map((dt) => (
              <div
                key={dt}
                className={"column " + (dt === now.date ? "current" : "")}
                style={{
                  backgroundSize: "100% " + 60 * zoom + "px",
                  backgroundPositionY: (60 - (low % 60)) * zoom,
                }}
              >
                {visible(dt).map((s) => (
                  <div
                    key={s.start}
                    style={
                      {
                        "--top": (mins(s.start) - low) * zoom + "px",
                        "--height": (mins(s.end) - mins(s.start)) * zoom + "px",
                      } as React.CSSProperties
                    }
                  >
                    <Block
                      s={s}
                      dte={dt}
                      now={now}
                      week
                      open={() => course(s.course)}
                    />
                  </div>
                ))}
                {now.date === dt && now.m >= low && now.m <= high && (
                  <i className="now" style={{ top: (now.m - low) * zoom }} />
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 65) change(dx < 0 ? 1 : -1);
          }}
        >
          <div className="days">
            {dates.map((dt) => (
              <button
                className={
                  (dt === selected ? "chosen " : "") +
                  (dt === now.date ? "today" : "")
                }
                key={dt}
                onClick={() => pick(dt)}
              >
                {label(dt, { weekday: "short" }).replace(".", "")}
                <b>{+dt.slice(-2)}</b>
              </button>
            ))}
          </div>
          <motion.div
            className="timeline"
            key={selected}
            initial={{ x: 10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            {list.map((s, i) => (
              <div key={s.start}>
                {i > 0 && gap(list[i - 1], s) > 0 && (
                  <p>
                    <Coffee />{" "}
                    {gap(list[i - 1], s) <= 15 ? "Recreo" : "Ventana"} ·{" "}
                    {duration(gap(list[i - 1], s))}{" "}
                    <small>
                      {list[i - 1].end} – {s.start}
                    </small>
                  </p>
                )}
                {selected === now.date &&
                  now.m < mins(s.end) &&
                  (!i || now.m >= mins(list[i - 1].end)) && (
                    <em>Ahora · {hm(now.m)}</em>
                  )}
                <Block
                  s={s}
                  dte={selected}
                  now={now}
                  open={() => course(s.course)}
                />
              </div>
            ))}
            {list.length ? (
              <>
                {selected === now.date && now.m >= mins(list.at(-1)!.end) && (
                  <em>Ahora · {hm(now.m)}</em>
                )}
                <b>Salida · {list.at(-1)!.end}</b>
              </>
            ) : (
              <p>Día sin actividades visibles</p>
            )}
          </motion.div>
        </div>
      )}
      <section className="card">
        <h3>Resumen semanal</h3>
        <p>
          {all.length} sesiones ·{" "}
          {duration(numbers.classes + numbers.tutorials)} en total
        </p>
        <p>
          Clases {duration(numbers.classes)} · Ayudantías{" "}
          {duration(numbers.tutorials)}
        </p>
        <p>
          Ventanas {duration(numbers.windows)} · Recreos{" "}
          {duration(numbers.rest)}
        </p>
      </section>
    </div>
  );
}
