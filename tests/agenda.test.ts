import { expect, test } from "vitest";
import { sessions, subjects } from "../src/data/schedule";
import { messages } from "../src/data/messages";
import {
  status,
  mins,
  add,
  stats,
  on,
  chile,
  defaults,
  next,
  monday,
} from "../src/time";
import { summary } from "../src/store";
const base = "2026-08-03";
test.each([
  [0, "12:00", "before", 30, 0],
  [0, "14:00", "gap", 40, 2],
  [0, "15:51", "done", 0, 2],
  [1, "12:00", "gap", 160, 0],
  [1, "16:05", "done", 0, 1],
  [2, "17:20", "break", 10, 0],
  [3, "12:00", "gap", 245, 1],
  [3, "17:16", "done", 0, 1],
  [4, "14:00", "done", 0, 0],
  [5, "14:00", "free", 0, 0],
  [6, "16:30", "free", 0, 0],
  [2, "17:30", "live", 70, 0],
] as const)("día %i a las %s", (i, t, state, left, course) => {
  const r = status(add(base, i), mins(t));
  expect([r.state, r.left, (r.active || r.up?.slot)?.course]).toEqual([
    state,
    left,
    course,
  ]);
});
test("carga, ventanas, salas y límites", () => {
  expect(stats(sessions)).toEqual({
    classes: 490,
    tutorials: 210,
    windows: 1005,
    rest: 15,
  });
  expect(
    sessions.filter((x) => x.help).map((x) => [x.day, x.start, x.course]),
  ).toEqual([
    [1, "14:40", 2],
    [2, "14:40", 0],
    [4, "16:05", 1],
  ]);
  expect(sessions.filter((x) => !x.help)).toHaveLength(7);
  expect(subjects.reduce((n, s) => n + s.credits, 0)).toBe(18);
  expect(sessions.map((x) => x.room)).toEqual([
    "A108 H",
    "A112 H",
    "B203 H",
    "BELLOTO 2 H",
    "B202 H",
    "A112 H",
    "A112 H",
    "B203 H",
    "A101 H",
    "A101 H",
  ]);
  expect(
    [...Array(5)].map((_, i) => {
      let list = on(add(base, i));
      return [list[0].start, list.at(-1)?.end];
    }),
  ).toEqual([
    ["12:30", "15:50"],
    ["09:40", "15:50"],
    ["09:40", "18:40"],
    ["08:15", "17:15"],
    ["12:30", "13:40"],
  ]);
  expect(status(base, 840).done).toBe(70);
  expect(status(base, 840, { ...defaults, include: false }).total).toBe(70);
  expect(status(add(base, 2), 1040).done).toBe(140);
  expect(new Set(messages).size).toBeGreaterThanOrEqual(50);
});
test("cambio de semana, horario de verano y días libres", () => {
  expect(monday(add(base, 6))).toBe(base);
  expect(next(add(base, 4), 900, defaults)?.date).toBe(add(base, 7));
  expect(next(base, 0, { ...defaults, off: [base] })?.date).toBe(add(base, 1));
  expect(next(base, 0, { ...defaults, start: "2026-10-05" })?.date).toBe(
    "2026-10-05",
  );
  expect(next(base, 999, { ...defaults, end: base })).toBeUndefined();
  expect(chile(new Date("2026-08-03T16:00Z"))).toEqual({ date: base, m: 720 });
  expect(chile(new Date("2026-12-01T15:00Z")).m).toBe(720);
});
test("promedio y meta", () => {
  const g = { id: "a", title: "A", course: 0, weight: 25, score: 6 };
  expect(summary([g, { ...g, score: null }], 0, 4)).toEqual({
    avg: 6,
    sum: 50,
    weight: 25,
    need: 250 / 75,
  });
});
