import { useState } from "react";
import {
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Pencil,
} from "lucide-react";
import { useData, patch, type Task, type Grade, summary } from "./store";
import { range, short, sorted, due, type Clock, typeOf } from "./Agenda";
import { add, day, label, next } from "./time";
import { Actions, Field, Ring, Sheet } from "./ui";
import { days } from "./data/schedule";
const priorities = ["Alta", "Media", "Baja"],
  types = [
    "Prueba",
    "Certamen",
    "Control",
    "Trabajo",
    "Presentación",
    "Entrega",
    "Tarea",
    "Recordatorio personal",
  ];
export function Tasks({
  now,
  celebrate,
}: {
  now: Clock;
  celebrate: () => void;
}) {
  const d = useData(),
    [edit, set] = useState<Task>(),
    [course, filter] = useState(-2),
    [priority, choose] = useState(""),
    [calendar, toggle] = useState(false),
    [month, move] = useState(now.date.slice(0, 7) + "-01"),
    [date, pick] = useState("");
  const list = sorted(
    d.tasks.filter(
      (t) =>
        (course === -2 || course === t.course) &&
        (!priority || priority === t.priority),
    ),
  );
  const monthEnd = add(
    new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 1))
      .toISOString()
      .slice(0, 10),
    -1,
  );
  function save(t: Task) {
    if (t.done && !d.tasks.find((x) => x.id === t.id)?.done) celebrate();
    patch({ tasks: [...d.tasks.filter((x) => x.id !== t.id), t] });
    set(undefined);
  }
  function courses(all: boolean) {
    return (
      <>
        {all && <option value="-2">Todos los ramos</option>}
        <option value="-1">Personal</option>
        {d.subjects.map((x, i) => (
          <option key={i} value={i}>
            {x.name}
          </option>
        ))}
      </>
    );
  }
  return (
    <div className="stack">
      <div className="row">
        <h1>Pendientes</h1>
        <button
          className="primary"
          onClick={() =>
            set({
              id: "",
              title: "",
              date: date || now.date,
              time: "",
              course: Math.max(course, -1),
              type: "Tarea",
              priority: priority || "Media",
              description: "",
              done: false,
            })
          }
        >
          <Plus />
          Agregar
        </button>
      </div>
      <div className="row">
        <select
          aria-label="Filtrar ramo"
          value={course}
          onChange={(e) => filter(+e.target.value)}
        >
          {courses(true)}
        </select>
        <select
          aria-label="Filtrar prioridad"
          value={priority}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Prioridad</option>
          {priorities.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <button
          aria-label="Calendario"
          className={"round " + (calendar ? "chosen" : "")}
          onClick={() => {
            toggle(!calendar);
            pick("");
          }}
        >
          <CalendarDays />
        </button>
      </div>
      {calendar && (
        <section className="card">
          <div className="row">
            <button
              className="round"
              aria-label="Mes anterior"
              onClick={() => {
                move(add(month, -1).slice(0, 7) + "-01");
                pick("");
              }}
            >
              <ChevronLeft />
            </button>
            <h2>{label(month, { month: "long", year: "numeric" })}</h2>
            <button
              className="round"
              aria-label="Mes siguiente"
              onClick={() => {
                move(add(monthEnd, 1));
                pick("");
              }}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="calendar">
            {days.map((x) => (
              <b key={x}>{x.slice(0, 2)}</b>
            ))}
            {range(day(month) - 1).map((i) => (
              <span key={i} />
            ))}
            {range(+monthEnd.slice(-2)).map((i) => {
              const dt = add(month, i);
              return (
                <button
                  key={dt}
                  className={
                    (date === dt ? "chosen " : "") +
                    (dt === now.date ? "today " : "") +
                    (list.some((t) => t.date === dt) ? "marked" : "")
                  }
                  onClick={() => pick(dt === date ? "" : dt)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button onClick={() => pick("")}>Ver todo</button>
        </section>
      )}
      {!list.some((t) => !date || t.date === date) && (
        <section className="card empty">
          <CalendarDays />
          <h3>Sin pendientes</h3>
          <p>Aquí aparecerán tus tareas y evaluaciones.</p>
        </section>
      )}
      {list
        .filter((t) => !date || t.date === date)
        .map((t) => (
          <div className="card row" key={t.id}>
            <button
              aria-label={t.done ? "Reabrir" : "Completar"}
              className={"round " + (t.done ? "chosen" : "")}
              onClick={() => save({ ...t, done: !t.done })}
            >
              <Check />
            </button>
            <button className="task" onClick={() => set(t)}>
              <small>
                {t.type} · {d.subjects[t.course]?.name || "Personal"} ·{" "}
                {t.priority}
              </small>
              <h3 style={{ textDecoration: t.done ? "line-through" : "" }}>
                {t.title}
              </h3>
              <p>{t.description}</p>
              <span>
                {short(t.date)} {t.time} · <em>{due(t, now)}</em>
              </span>
            </button>
            <button aria-label="Editar" onClick={() => set(t)}>
              <Pencil />
            </button>
          </div>
        ))}
      {edit && (
        <Sheet
          title={edit.id ? "Editar pendiente" : "Nuevo pendiente"}
          close={() => set(undefined)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>;
              save({
                ...edit,
                ...f,
                id: edit.id || crypto.randomUUID(),
                course: +f.course,
                done: !!f.done,
              });
            }}
          >
            <Field name="title" title="Título" value={edit.title} />
            <Field title="Tipo" name="type" options={types} value={edit.type} />
            <label>
              Ramo
              <select name="course" defaultValue={edit.course}>
                {courses(false)}
              </select>
            </label>
            <div className="pair">
              <Field name="date" title="Fecha" type="date" value={edit.date} />
              <Field
                name="time"
                title="Hora opcional"
                type="time"
                optional
                value={edit.time}
              />
            </div>
            <Field
              name="description"
              title="Descripción"
              type="textarea"
              value={edit.description}
            />
            <Field
              name="priority"
              title="Prioridad"
              options={priorities}
              value={edit.priority}
            />
            <label>
              <input type="checkbox" name="done" defaultChecked={edit.done} />{" "}
              Completado
            </label>
            <Actions
              remove={
                edit.id
                  ? () => {
                      patch({ tasks: d.tasks.filter((x) => x.id !== edit.id) });
                      set(undefined);
                    }
                  : undefined
              }
            />
          </form>
        </Sheet>
      )}
    </div>
  );
}
function grade(n: number | null) {
  return n === null
    ? "—"
    : n.toLocaleString("es-CL", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      });
}
export function Courses({
  now,
  selected,
  pick,
}: {
  now: Clock;
  selected: number;
  pick: (i: number) => void;
}) {
  const d = useData(),
    [edit, set] = useState<Grade>(),
    sub = d.subjects[selected],
    calc = summary(d.grades, selected, sub?.goal);
  function update(x: Partial<typeof sub>) {
    patch({
      subjects: d.subjects.map((s, i) => (i === selected ? { ...s, ...x } : s)),
    });
  }
  return (
    <div className="stack">
      <div className="row">
        <h1>Mis ramos</h1>
        {sub ? (
          <button className="soft" onClick={() => pick(-1)}>
            Todos
          </button>
        ) : (
          <b>{d.subjects.reduce((n, s) => n + s.credits, 0)} créditos</b>
        )}
      </div>
      <div className={sub ? "cols" : "subjects"}>
        {d.subjects.map((s, i) => {
          if (sub && selected !== i) return null;
          const slot = next(now.date, now.m, d, i),
            task = sorted(
              d.tasks.filter(
                (t) =>
                  t.course === i &&
                  !t.done &&
                  t.date >= now.date &&
                  !types.slice(-2).includes(t.type),
              ),
            )[0];
          return (
            <section
              key={i}
              className="subject card stack"
              style={{
                background: "linear-gradient(150deg," + s.light + ",white 76%)",
              }}
              onClick={() => pick(i)}
            >
              <div className="row">
                <img width="86" src={"/course" + i + ".webp"} alt="" />
                <b>
                  {s.code} · {s.credits} créditos
                </b>
              </div>
              <div>
                <h2>{s.name}</h2>
                <p>{s.teacher}</p>
                <small>Paralelo {s.section}</small>
              </div>
              {d.sessions
                .filter((x) => x.course === i)
                .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))
                .map((x) => (
                  <div key={x.day + x.start}>
                    <b>
                      {days[x.day - 1]} · {typeOf(x)}
                    </b>
                    <p>
                      {x.start} – {x.end} · {x.room}
                    </p>
                    <small>Bloques {x.blocks}</small>
                  </div>
                ))}
              <p>
                Próxima sesión ·{" "}
                {slot ? short(slot.date) + " " + slot.slot.start : "—"}
                <br />
                Evaluación ·{" "}
                {task ? task.title + " · " + short(task.date) : "—"}
              </p>
              {!sub && (
                <button className="soft">
                  Promedio {grade(summary(d.grades, i, s.goal).avg)} · Ver ramo{" "}
                  <ChevronRight />
                </button>
              )}
            </section>
          );
        })}
        {sub && (
          <section className="card stack">
            <div className="row">
              <h2>Mis notas</h2>
              <button
                className="soft"
                onClick={() =>
                  set({
                    course: selected,
                    id: "",
                    title: "",
                    score: null,
                    weight: 0,
                  })
                }
              >
                <Plus />
                Nota
              </button>
            </div>
            <div className="row">
              <Ring percent={calc.weight}>{grade(calc.avg)}</Ring>
              <div>
                <b>{calc.weight}% evaluado</b>
                <p>{+(100 - calc.weight).toFixed(3)}% restante</p>
              </div>
            </div>
            <label>
              Meta
              <select
                value={sub.goal}
                onChange={(e) => update({ goal: +e.target.value })}
              >
                {range(61).map((i) => (
                  <option key={i} value={1 + i / 10}>
                    {grade(1 + i / 10)}
                  </option>
                ))}
              </select>
            </label>
            <p>
              {calc.need === null
                ? calc.avg! >= sub.goal
                  ? "Meta alcanzada"
                  : "Meta no alcanzada"
                : calc.need > 7.00001
                  ? "La meta requiere más de un 7,0"
                  : calc.need <= 1
                    ? "Meta asegurada"
                    : "Necesitas promediar " +
                      grade(Math.ceil((calc.need - 1e-8) * 100) / 100) +
                      " en lo que queda."}
            </p>
            {d.grades
              .filter((g) => g.course === selected)
              .map((g) => (
                <button key={g.id} className="item row" onClick={() => set(g)}>
                  {g.title} · {g.weight}%{" "}
                  <b>{g.score ? grade(g.score) : "Pendiente"}</b>
                  <Pencil />
                </button>
              ))}
            <label>
              Apuntes personales
              <textarea
                rows={5}
                value={sub.notes}
                onChange={(e) => update({ notes: e.target.value })}
              />
            </label>
          </section>
        )}
      </div>
      {edit && (
        <Sheet title="Evaluación" close={() => set(undefined)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(new FormData(e.currentTarget));
              const grades = [
                ...d.grades.filter((g) => g.id !== edit.id),
                {
                  ...edit,
                  title: String(f.title),
                  id: edit.id || crypto.randomUUID(),
                  score: f.score ? Number(f.score) : null,
                  weight: Number(f.weight),
                },
              ];
              if (summary(grades, selected, 4).sum > 100)
                return alert("Las ponderaciones superan el 100%.");
              patch({ grades });
              set(undefined);
            }}
          >
            <Field name="title" title="Nombre" value={edit.title} />
            <Field
              name="score"
              title="Nota de 1,0 a 7,0 · en blanco si está pendiente"
              type="number"
              min={1}
              max={7}
              step={0.01}
              optional
              value={edit.score ?? ""}
            />
            <Field
              name="weight"
              title="Ponderación (%)"
              type="number"
              min={0.01}
              max={100}
              step={0.01}
              value={edit.weight || ""}
            />
            <Actions
              remove={
                edit.id
                  ? () => {
                      patch({
                        grades: d.grades.filter((g) => g.id !== edit.id),
                      });
                      set(undefined);
                    }
                  : undefined
              }
            />
          </form>
        </Sheet>
      )}
    </div>
  );
}
