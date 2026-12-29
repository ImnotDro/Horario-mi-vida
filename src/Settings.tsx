import { useState } from "react";
import { ChevronRight, Share, SquarePlus, Plus, Download } from "lucide-react";
import { parse, patch, useData } from "./store";
import { days, type Slot, campus, semester } from "./data/schedule";
import { Field, Sheet, Actions } from "./ui";
import { typeOf } from "./Agenda";
import { download } from "./export";
export function Settings({ date }: { date: string }) {
  const d = useData(),
    [edit, set] = useState(-1),
    [idx, slot] = useState(-1),
    [exportDate, pick] = useState(date),
    [guide, guideSet] = useState(false);
  const s = d.subjects[edit],
    x = d.sessions[idx];
  function toggle(
    key: "animate" | "mochi" | "include" | "show" | "remindHelp" | "notify",
    text: string,
  ) {
    return (
      <label className="row">
        {text}
        <input
          type="checkbox"
          checked={d[key]}
          onChange={async () => {
            if (
              key === "notify" &&
              !d.notify &&
              (!("Notification" in window) ||
                (await Notification.requestPermission().catch(
                  () => "denied",
                )) !== "granted")
            )
              return alert(
                "No hay permiso para notificaciones. En iPhone, instala Pinkly y revisa los permisos del sistema.",
              );
            patch({ [key]: !d[key] });
          }}
        />
      </label>
    );
  }
  function updateSessions(a?: Slot) {
    const sessions = d.sessions.filter((_, i) => i !== idx);
    if (a) sessions.push(a);
    try {
      parse({ ...d, sessions });
      patch({
        sessions: sessions.sort(
          (a, b) => a.day - b.day || a.start.localeCompare(b.start),
        ),
      });
      slot(-1);
    } catch {
      alert(
        "Revisa las horas. El inicio debe ser anterior al término y no se pueden superponer actividades.",
      );
    }
  }
  return (
    <div className="stack">
      <div>
        <h1>Ajustes</h1>
        <p>
          {semester} · {campus}
        </p>
      </div>
      <div className="cols">
        <section className="card stack">
          <h2>Mi Pinkly</h2>
          <label>
            Nombre o apodo
            <input
              maxLength={32}
              value={d.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
          <label>
            Tema
            <select
              value={d.theme}
              onChange={(e) =>
                patch({ theme: e.target.value as typeof d.theme })
              }
            >
              {["Pink Dream", "Cherry Blossom", "Midnight Pink"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {toggle("animate", "Animaciones")}
          {toggle("mochi", "Mostrar a Mochi")}
          <button className="soft" onClick={() => patch({ started: false })}>
            Volver a la bienvenida
          </button>
          <button onClick={() => guideSet(true)}>
            Instalar en iPhone <ChevronRight />
          </button>
        </section>
        <section className="card stack">
          <h2>Semestre</h2>
          <p>Sin fechas, el horario se repite cada semana.</p>
          <div className="pair">
            {(["start", "end"] as const).map((k) => (
              <label key={k}>
                {k === "start" ? "Inicio" : "Término"}
                <input
                  type="date"
                  value={d[k]}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (
                      value &&
                      (k === "start" ? d.end && value > d.end : value < d.start)
                    )
                      return alert("Revisa el orden de las fechas.");
                    patch({ [k]: value });
                  }}
                />
              </label>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const v = String(new FormData(e.currentTarget).get("off"));
              patch({ off: [...new Set([...d.off, v])].sort() });
              e.currentTarget.reset();
            }}
          >
            <Field name="off" title="Feriado o día sin clases" type="date" />
            <button className="soft">
              <Plus /> Día libre
            </button>
          </form>
          {d.off.map((v) => (
            <button
              key={v}
              onClick={() => patch({ off: d.off.filter((a) => a !== v) })}
            >
              {v} · Quitar
            </button>
          ))}
          {toggle("show", "Mostrar ayudantías")}
          {toggle("include", "Sumarlas al progreso")}
          {toggle("remindHelp", "Recordar ayudantías")}
        </section>
        <section className="card stack">
          <h2>Ramos y horarios</h2>
          {d.subjects.map((a, i) => (
            <button key={i} className="row soft" onClick={() => set(i)}>
              {a.name}
              <ChevronRight />
            </button>
          ))}
          {d.sessions.map((a, i) => (
            <button className="item row" key={i} onClick={() => slot(i)}>
              <span>
                {days[a.day - 1]} · {a.start} · {a.room}
                <br />
                {d.subjects[a.course].name} · {typeOf(a)}
              </span>
              <ChevronRight />
            </button>
          ))}
          <button className="soft" onClick={() => slot(d.sessions.length)}>
            Agregar sesión
          </button>
        </section>
        <div className="stack">
          <section className="card stack">
            <h2>Pomodoro</h2>
            {["Concentración", "Descanso", "Descanso largo"].map((x, i) => (
              <label key={i}>
                {x} (min)
                <input
                  type="number"
                  min="1"
                  max="180"
                  defaultValue={d.timers[i]}
                  onBlur={(e) => {
                    const v = +e.target.value;
                    if (v < 1 || v > 180 || !Number.isInteger(v))
                      e.target.value = String(d.timers[i]);
                    else
                      patch({
                        timers: d.timers.map((n, j) => (i === j ? v : n)),
                      });
                  }}
                />
              </label>
            ))}
          </section>
          <section className="card stack">
            <h2>Recordatorios</h2>
            {toggle("notify", "Avisar clases y pendientes con hora")}
            <label>
              Minutos antes
              <input
                type="number"
                min="0"
                max="120"
                value={d.lead}
                onChange={(e) =>
                  patch({
                    lead: Math.min(
                      120,
                      Math.max(0, Math.round(+e.target.value)),
                    ),
                  })
                }
              />
            </label>
            <p>
              Solo mientras Pinkly esté activa y el dispositivo lo permita. Para
              clases con la app cerrada, importa el ICS en tu calendario y
              revisa las alertas.
            </p>
          </section>
          <section className="card stack">
            <h2>Exportar y respaldar</h2>
            <label>
              Semana del horario PNG y PDF
              <input
                type="date"
                value={exportDate}
                onChange={(e) => pick(e.target.value || date)}
              />
            </label>
            <div className="row wrap">
              {["PNG", "PDF", "ICS", "JSON"].map((f) => (
                <button
                  key={f}
                  className="soft"
                  onClick={() =>
                    download(f, d, exportDate).catch((e) => alert(e.message))
                  }
                >
                  <Download />
                  {f}
                </button>
              ))}
            </div>
            <p>
              ICS incluye el semestre completo. La copia JSON contiene todos tus
              datos personales.
            </p>
            <label>
              Restaurar copia JSON
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    const data = parse(JSON.parse(await file.text()));
                    if (
                      confirm(
                        "¿Reemplazar los datos de este dispositivo por la copia?",
                      )
                    ) {
                      patch(data);
                      alert("Copia restaurada.");
                    }
                  } catch {
                    alert("Copia inválida. Se conservaron los datos.");
                  }
                }}
              />
            </label>
          </section>
        </div>
      </div>
      {guide && (
        <Sheet title="Pinkly en tu iPhone" close={() => guideSet(false)}>
          <div className="stack">
            <p>1. Abre Pinkly en Safari.</p>
            <p>
              <Share /> 2. Toca Compartir en el menú.
            </p>
            <p>
              <SquarePlus /> 3. Elige “Agregar a inicio”.
            </p>
            <p>4. Activa “Abrir como app web” si aparece y toca Agregar.</p>
            <img
              width="80"
              style={{ borderRadius: 18 }}
              src="/icon180.png"
              alt="Icono Pinkly"
            />
            <p>
              Abre el ícono con conexión la primera vez. Si ya tenías datos en
              Safari, usa la copia JSON para transferirlos.
            </p>
          </div>
        </Sheet>
      )}
      {s && (
        <Sheet title="Editar ramo" close={() => set(-1)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>;
              patch({
                subjects: d.subjects.map((a, i) =>
                  i === edit ? { ...a, ...f, credits: +f.credits } : a,
                ),
              });
              set(-1);
            }}
          >
            <Field name="name" title="Nombre" value={s.name} />
            <Field name="code" title="Código" value={s.code} />
            <Field name="teacher" title="Docente" value={s.teacher} />
            <Field
              name="credits"
              title="Créditos"
              type="number"
              min={0}
              value={s.credits}
            />
            <Field name="section" title="Paralelo" value={s.section} />
            <Actions />
          </form>
        </Sheet>
      )}
      {idx >= 0 && (
        <Sheet title="Sesión" close={() => slot(-1)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>;
              updateSessions({
                course: +f.course,
                day: days.indexOf(f.day) + 1,
                start: f.start,
                end: f.end,
                blocks: f.blocks,
                room: f.room,
                help: f.type === "Ayudantía",
              });
            }}
          >
            <label>
              Ramo
              <select name="course" defaultValue={x?.course}>
                {d.subjects.map((a, i) => (
                  <option key={i} value={i}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              name="day"
              title="Día"
              options={days.slice(0, 5)}
              value={days[x?.day - 1]}
            />
            <Field
              name="type"
              title="Tipo"
              options={["Clase", "Ayudantía"]}
              value={x ? typeOf(x) : "Clase"}
            />
            <div className="pair">
              <Field name="start" title="Inicio" type="time" value={x?.start} />
              <Field name="end" title="Término" type="time" value={x?.end} />
            </div>
            <Field name="room" title="Sala" value={x?.room} />
            <Field name="blocks" title="Bloques" optional value={x?.blocks} />
            <Actions remove={x ? () => updateSessions() : undefined} />
          </form>
        </Sheet>
      )}
    </div>
  );
}
