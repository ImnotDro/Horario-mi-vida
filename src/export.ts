import { type Data } from "./store";
import { on, add, monday, label, mins } from "./time";
import { days, campus, semester, zone } from "./data/schedule";
export function save(blob: Blob, ext: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Pinkly-" + semester + "." + ext;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 45000);
}
const clean = (x: string) =>
  x.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, "\\$&");
const compact = (d: string) => d.replace(/[-:]/g, "");
function fold(line: string) {
  let n = 0,
    out = "";
  for (const c of line) {
    const bytes = new TextEncoder().encode(c).length;
    if (n + bytes > 75) {
      out += "\r\n ";
      n = 1;
    }
    out += c;
    n += bytes;
  }
  return out;
}
export function calendar(d: Data) {
  if (!d.start || !d.end)
    throw Error("Configura primero el inicio y término del semestre.");
  if (Date.parse(d.end) - Date.parse(d.start) > 366 * 86400000)
    throw Error("Revisa las fechas del semestre.");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pinkly//Agenda//ES",
    "X-WR-TIMEZONE:" + zone,
  ];
  for (let dt = d.start; dt <= d.end; dt = add(dt, 1))
    for (const s of on(dt, d)) {
      const stamp = compact(dt) + "T",
        sub = d.subjects[s.course];
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + stamp + compact(s.start) + "-" + s.course + "@pinkly.local",
        "DTSTAMP:" + compact(new Date().toISOString().slice(0, 19)) + "Z",
        "DTSTART;TZID=" + zone + ":" + stamp + compact(s.start) + "00",
        "DTEND;TZID=" + zone + ":" + stamp + compact(s.end) + "00",
        "SUMMARY:" + clean(sub.name + (s.help ? " · Ayudantía" : " · Clase")),
        "LOCATION:" + clean(s.room + " · " + campus),
        "DESCRIPTION:" + clean(sub.code + " · " + sub.teacher),
      );
      if (d.notify && (!s.help || d.remindHelp))
        lines.push(
          "BEGIN:VALARM",
          "TRIGGER:-PT" + d.lead + "M",
          "ACTION:DISPLAY",
          "DESCRIPTION:Pinkly",
          "END:VALARM",
        );
      lines.push("END:VEVENT");
    }
  return [...lines, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
export async function download(format: string, d: Data, date: string) {
  if (format === "JSON")
    return save(
      new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
      "json",
    );
  if (format === "ICS")
    return save(
      new Blob([calendar(d)], { type: "text/calendar;charset=utf-8" }),
      "ics",
    );
  await document.fonts.ready;
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d")!,
    start = monday(date),
    dates = days.slice(0, 5).map((_, i) => add(start, i)),
    list = dates.flatMap((dt) => on(dt, d));
  const low = Math.min(480, ...list.map((s) => mins(s.start))),
    high = Math.max(1140, ...list.map((s) => mins(s.end)));
  canvas.width = 3200;
  canvas.height = (high - low) * 3 + 400;
  ctx.scale(2, 2);
  function write(t: string, x: number, y: number, size = 18, w = 270) {
    ctx.fillStyle = "#531c40";
    ctx.font = "800 " + size + 'px "Nunito Variable", sans-serif';
    ctx.fillText(t, x, y, w);
  }
  ctx.fillStyle = "#fff5fa";
  ctx.fillRect(0, 0, 1600, canvas.height);
  write("Pinkly   ♡   " + semester + "   ·   " + campus, 38, 62, 32, 940);
  write(label(start) + " – " + label(dates[4]), 970, 62, 21, 590);
  for (let h = Math.ceil(low / 60); h <= high / 60; h++) {
    const top = 150 + (h * 60 - low) * 1.5;
    write(h + ":00", 24, top + 6);
    ctx.fillStyle = "#f3d2e4";
    ctx.fillRect(90, top, 1480, 1);
  }
  dates.forEach((dt, i) => {
    const x = 100 + i * 296;
    write(days[i] + " " + dt.slice(-2), x + 28, 122, 23);
    for (const s of on(dt, d)) {
      const y = 150 + (mins(s.start) - low) * 1.5,
        h = (mins(s.end) - mins(s.start)) * 1.5,
        sub = d.subjects[s.course];
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, 283, h, 14);
      ctx.fillStyle = sub.light;
      ctx.fill();
      ctx.strokeStyle = sub.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(s.help ? [5, 5] : []);
      ctx.stroke();
      ctx.translate(x + 12, y);
      ctx.scale(1, Math.min(1, h / 98));
      write(sub.name, 0, 26, 21, 253);
      write(s.help ? "Ayudantía" : "Clase", 0, 53);
      write(s.start + " – " + s.end + " · " + s.room, 0, 80, 17, 255);
      ctx.restore();
    }
  });
  if (format === "PNG") {
    const image = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!image) throw Error("No se pudo crear el PNG.");
    return save(image, "png");
  }
  const { jsPDF } = await import("jspdf"),
    pdf = new jsPDF("l", "mm", "a4"),
    scale = Math.min(281 / canvas.width, 194 / canvas.height),
    width = canvas.width * scale,
    height = canvas.height * scale;
  pdf.addImage(
    canvas.toDataURL("image/jpeg", 0.96),
    "JPEG",
    (297 - width) / 2,
    (210 - height) / 2,
    width,
    height,
  );
  save(pdf.output("blob"), "pdf");
}
