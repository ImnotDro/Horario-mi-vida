import { useEffect, useRef, useState } from "react";
import {
  House,
  CalendarDays,
  BookOpen,
  ClipboardCheck,
  Settings2,
  Heart,
  RotateCcw,
  Timer,
} from "lucide-react";
import { motion } from "motion/react";
import { patch, useData } from "./store";
import { Logo, Sheet, Particles, Ring } from "./ui";
import { Home, Agenda } from "./Agenda";
import { Courses, Tasks } from "./Records";
import { Settings } from "./Settings";
import { Mochi } from "./Mochi";
import { letter, finish, taskDone, hugButton } from "./data/messages";
import { chile, day, add, mins, on, pad, status } from "./time";
const titles = ["Inicio", "Horario", "Ramos", "Pendientes", "Ajustes"];
function restoreTimer() {
  try {
    const a = JSON.parse(sessionStorage.getItem("timer") || "{}");
    return {
      phase: Number(a.phase || 0),
      deadline: Number(a.deadline || 0),
      paused: a.paused ?? null,
    };
  } catch {
    return { phase: 0, deadline: 0, paused: null };
  }
}
const phases = ["Enfoque", "Pausa", "Larga"];
function display(sec: number) {
  return pad(Math.floor(sec / 60)) + ":" + pad(sec % 60);
}
async function notify(body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted")
    return;
  try {
    const sw = await navigator.serviceWorker?.getRegistration();
    if (sw) await sw.showNotification("Pinkly", { body, icon: "/icon192.png" });
    else new Notification("Pinkly", { body });
  } catch {
    /* El sistema puede suspender el permiso. */
  }
}
export default function Dashboard() {
  const [last] = useState(restoreTimer);
  const d = useData(),
    [page, set] = useState(0),
    [course, pick] = useState(-1),
    [modal, pop] = useState(""),
    [time, tick] = useState(Date.now()),
    [party, cheer] = useState(""),
    [phase, choose] = useState(last.phase),
    [deadline, run] = useState(last.deadline),
    [paused, stop] = useState<number | null>(last.paused),
    [opened, open] = useState(false);
  useEffect(() => {
    sessionStorage.setItem(
      "timer",
      JSON.stringify({ phase, deadline, paused }),
    );
  }, [phase, deadline, paused]);
  const taps = useRef<number[]>([]),
    now = chile(new Date(time)),
    { date, m } = now,
    state = status(date, m, d).state,
    full = d.timers[phase] * 60,
    sec = deadline
      ? Math.max(0, Math.ceil((deadline - time) / 1000))
      : (paused ?? full);
  const go = (i: number) => {
    set(i);
    pick(-1);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const update = () => tick(Date.now()),
      id = setInterval(update, deadline ? 500 : 10000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, [deadline]);
  useEffect(() => {
    if (deadline && !sec) {
      run(0);
      stop(0);
      if (d.notify) notify(phases[phase] + " terminado");
      if (!modal) pop("timer");
    }
  }, [sec, deadline]);
  useEffect(() => {
    if (!party) return;
    const id = setTimeout(() => cheer(""), 4400);
    return () => clearTimeout(id);
  }, [party]);
  useEffect(() => {
    if (state === "done" && d.celebrated !== date) {
      patch({ celebrated: date });
      cheer(finish[day(date) === 5 ? 1 : 0]);
    }
  }, [state, date]);
  useEffect(() => {
    if (!d.notify) return;
    const target = m + d.lead,
      dt = add(date, Math.floor(target / 1440)),
      at = target % 1440;
    const items = [
      ...on(dt, d)
        .filter((s) => (!s.help || d.remindHelp) && mins(s.start) === at)
        .map(
          (s) => d.subjects[s.course].name + " · " + s.room + " · " + s.start,
        ),
      ...d.tasks
        .filter(
          (t) => t.date === dt && !t.done && t.time && mins(t.time) === at,
        )
        .map((t) => t.title + " · " + t.time),
    ];
    if (items.length && !sessionStorage.getItem("alert" + dt + at)) {
      sessionStorage.setItem("alert" + dt + at, "1");
      notify(items.join(" / "));
    }
  }, [date, m, d.notify, d.lead]);
  useEffect(() => {
    if (modal === "letter") {
      const id = setTimeout(() => open(true), d.animate ? 2100 : 0);
      return () => clearTimeout(id);
    }
    open(false);
  }, [modal]);
  const close = () => pop("");
  return (
    <div className="shell">
      <header>
        <button onClick={() => go(0)} aria-label="Ir al inicio">
          <Logo />
        </button>
        <div className="row">
          {deadline > 0 && (
            <button className="soft" onClick={() => pop("timer")}>
              <Timer />
              {display(sec)}
            </button>
          )}
          <button
            className="secret"
            aria-label="Corazón"
            onClick={() => {
              const t = Date.now();
              taps.current = [...taps.current.filter((x) => t - x < 4000), t];
              if (taps.current.length === 5) {
                taps.current = [];
                pop("letter");
              }
            }}
          >
            <Heart fill="currentColor" />
          </button>
        </div>
      </header>
      <motion.main
        key={page + "-" + course}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 230, damping: 24 }}
      >
        {page === 0 ? (
          <Home
            now={now}
            go={go}
            timer={() => pop("timer")}
            covered={!!modal || !!party}
          />
        ) : page === 1 ? (
          <Agenda
            now={now}
            course={(i) => {
              go(2);
              pick(i);
            }}
          />
        ) : page === 2 ? (
          <Courses
            now={now}
            selected={course}
            pick={(i) => {
              pick(i);
              window.scrollTo(0, 0);
            }}
          />
        ) : page === 3 ? (
          <Tasks now={now} celebrate={() => cheer(taskDone)} />
        ) : (
          <Settings date={date} />
        )}
      </motion.main>
      <nav>
        {[House, CalendarDays, BookOpen, ClipboardCheck, Settings2].map(
          (Icon, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-current={i === page ? "page" : undefined}
            >
              {page === i && (
                <motion.i
                  layoutId="active"
                  transition={{ type: "spring", bounce: 0.22 }}
                />
              )}
              <Icon />
              {titles[i]}
            </button>
          ),
        )}
      </nav>
      {party && !modal && (
        <div className="party" onClick={() => cheer("")}>
          <Particles />
          <Mochi mode="done" />
          <h3>{party}</h3>
        </div>
      )}
      {modal === "timer" && (
        <Sheet title="Pomodoro" close={close}>
          <div className="timer stack">
            <div className="tabs">
              {phases.map((x, i) => (
                <button
                  key={i}
                  className={phase === i ? "chosen" : ""}
                  onClick={() => {
                    choose(i);
                    run(0);
                    stop(null);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            <Mochi mode={phase ? "gap" : "live"} />
            <Ring percent={100 - (100 * sec) / full}>{display(sec)}</Ring>
            {!sec && <b>¡Tiempo cumplido!</b>}
            <div className="row">
              <button
                className="primary"
                onClick={() => {
                  if (deadline) {
                    stop(sec);
                    run(0);
                  } else {
                    const t = Date.now();
                    tick(t);
                    run(t + 1000 * (sec || full));
                  }
                }}
              >
                {deadline ? "Pausar" : paused ? "Continuar" : "Iniciar"}
              </button>
              <button
                className="round"
                aria-label="Reiniciar"
                onClick={() => {
                  run(0);
                  stop(null);
                }}
              >
                <RotateCcw />
              </button>
            </div>
          </div>
        </Sheet>
      )}
      {modal === "letter" && (
        <Sheet title="♡" close={close}>
          <Particles />
          <div className="letter">
            <Mochi mode="letter" />
            {opened && (
              <motion.article
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {letter}
                <button className="primary" onClick={() => pop("hug")}>
                  {hugButton}
                </button>
              </motion.article>
            )}
          </div>
        </Sheet>
      )}
      {modal === "hug" && (
        <Sheet title="♡" close={close}>
          <Particles />
          <div className="letter">
            <Mochi mode="hug" />
            <p>♡</p>
          </div>
        </Sheet>
      )}
    </div>
  );
}
