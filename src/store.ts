import { create } from "zustand";
import { get, set } from "idb-keyval";
import { z } from "zod";
import { defaults } from "./time";
import { subjects } from "./data/schedule";
const str = z.string(),
  num = z.number(),
  bool = z.boolean(),
  course = num.int().min(0).max(2),
  date = z.iso.date().or(z.literal("")),
  time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  mark = num.min(1).max(7);
const schema = z.object({
  name: str,
  started: bool,
  theme: z.enum(["Pink Dream", "Cherry Blossom", "Midnight Pink"]),
  animate: bool,
  mochi: bool,
  show: bool,
  include: bool,
  notify: bool,
  lead: num.int().min(0).max(120),
  remindHelp: bool,
  start: date,
  end: date,
  off: z.array(z.iso.date()),
  timers: z.array(num.int().min(1).max(180)).length(3),
  celebrated: str,
  subjects: z
    .array(
      z.object({
        name: str,
        code: str,
        teacher: str,
        credits: num,
        section: str,
        color: str.regex(/^#[0-9a-f]{6}$/i),
        light: str.regex(/^#[0-9a-f]{6}$/i),
        goal: mark,
        notes: str,
      }),
    )
    .length(3),
  sessions: z.array(
    z
      .object({
        course,
        day: num.int().min(1).max(5),
        start: time,
        end: time,
        blocks: str,
        room: str,
        help: bool,
      })
      .refine((s) => s.start < s.end),
  ),
  tasks: z.array(
    z.object({
      id: str,
      title: str,
      type: str,
      course: course.or(z.literal(-1)),
      date: z.iso.date(),
      time: time.or(z.literal("")),
      description: str,
      priority: str,
      done: bool,
    }),
  ),
  grades: z.array(
    z.object({
      id: str,
      course,
      title: str,
      score: mark.nullable(),
      weight: num.positive().max(100),
    }),
  ),
});
export type Data = z.infer<typeof schema>;
export type Task = Data["tasks"][number];
export type Grade = Data["grades"][number];
export function parse(x: unknown) {
  const d = schema.parse(x);
  if (
    (d.start && d.end && d.end < d.start) ||
    d.subjects.some((_, i) => summary(d.grades, i, 4).sum > 100) ||
    d.sessions.some((a, i) =>
      d.sessions.some(
        (b, j) =>
          i !== j && a.day === b.day && a.start < b.end && b.start < a.end,
      ),
    )
  )
    throw Error();
  return d;
}
export function summary(grades: Grade[], course: number, goal: number) {
  let sum = 0,
    weight = 0,
    points = 0;
  for (const g of grades.filter((g) => g.course === course)) {
    sum += g.weight;
    if (g.score !== null) {
      weight += g.weight;
      points += g.score * g.weight;
    }
  }
  return {
    sum: +sum.toFixed(4),
    weight: +weight.toFixed(4),
    avg: weight ? points / weight : null,
    need: weight < 99.99999 ? (goal * 100 - points) / (100 - weight) : null,
  };
}
const initial: Data = {
  ...defaults,
  name: "",
  started: false,
  theme: "Pink Dream",
  animate: true,
  mochi: true,
  show: true,
  notify: false,
  lead: 10,
  remindHelp: true,
  timers: [25, 5, 15],
  celebrated: "",
  subjects,
  grades: [],
  tasks: [],
};
export const useData = create<Data>(() => initial);
export const patch = useData.setState;
export async function load() {
  try {
    const d = await get("pinkly");
    if (d) patch(parse(d));
  } catch {
    alert("No se pudo leer la agenda guardada. Recarga antes de editar.");
    return;
  }
  useData.subscribe((s) => {
    set("pinkly", s).catch(() =>
      alert("No se pudo guardar en este dispositivo. Exporta una copia JSON."),
    );
  });
}
