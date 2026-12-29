import { zone, sessions, type Slot } from "./data/schedule";
export const mins = (t: string) =>
  Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const pad = (n: number) => String(n).padStart(2, "0");
export const hm = (m: number) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
export const duration = (m: number) =>
  [
    m >= 60 ? Math.floor(m / 60) + " h" : "",
    m % 60 || !m ? (m % 60) + " min" : "",
  ]
    .filter(Boolean)
    .join(" ");
const formatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function chile(now = new Date()) {
  const parts = Object.fromEntries(
    formatter.formatToParts(now).map((x) => [x.type, x.value]),
  );
  return {
    date: [parts.year, parts.month, parts.day].join("-"),
    m: Number(parts.hour) * 60 + Number(parts.minute),
  };
}
export const add = (d: string, n: number) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
export const day = (d: string) => new Date(d).getUTCDay() || 7;
export const monday = (d: string) => add(d, 1 - day(d));
export const label = (
  d: string,
  fmt: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
  },
) => new Date(d).toLocaleDateString("es-CL", { ...fmt, timeZone: "UTC" });
export const defaults = {
  sessions,
  start: "",
  end: "",
  off: [] as string[],
  include: true,
};
type Config = typeof defaults;
export function on(d: string, c = defaults) {
  return (c.start && d < c.start) || (c.end && d > c.end) || c.off.includes(d)
    ? []
    : c.sessions
        .filter((x) => x.day === day(d))
        .sort((a, b) => a.start.localeCompare(b.start));
}
export function next(d: string, m: number, c: Config, course?: number) {
  for (
    let date = c.start > d ? c.start : d, i = 0;
    i < 14 + 7 * c.off.length && (!c.end || date <= c.end);
    date = add(date, 1), i++
  ) {
    const slot = on(date, c).find(
      (s) =>
        (course == null || course === s.course) &&
        (date > d || mins(s.start) > m),
    );
    if (slot) return { slot, date };
  }
}
export const lengthOf = (s: Slot) => mins(s.end) - mins(s.start);
export const gap = (a: Slot, b: Slot) => mins(b.start) - mins(a.end);
export function status(date: string, m: number, c = defaults) {
  const list = on(date, c),
    active = list.find((x) => mins(x.start) <= m && m < mins(x.end)),
    up = next(date, m, c),
    prev = list.filter((x) => mins(x.end) <= m).at(-1);
  const state = !list.length
    ? "free"
    : active
      ? "live"
      : up?.date !== date
        ? "done"
        : !prev
          ? "before"
          : gap(prev, up.slot) <= 15
            ? "break"
            : "gap";
  const count = list.filter((x) => c.include || !x.help),
    total = count.reduce((a, x) => a + lengthOf(x), 0),
    done = count.reduce(
      (a, x) => a + Math.max(0, Math.min(lengthOf(x), m - mins(x.start))),
      0,
    );
  return {
    list,
    active,
    up,
    state,
    total,
    done,
    left: active
      ? mins(active.end) - m
      : up?.date === date
        ? mins(up.slot.start) - m
        : 0,
  };
}
export function stats(list: Slot[]) {
  let classes = 0,
    tutorials = 0,
    windows = 0,
    rest = 0;
  list.forEach((s, i) => {
    if (s.help) tutorials += lengthOf(s);
    else classes += lengthOf(s);
    if (i && list[i - 1].day === s.day) {
      const n = gap(list[i - 1], s);
      if (n > 15) windows += n;
      else rest += n;
    }
  });
  return { classes, tutorials, windows, rest };
}
