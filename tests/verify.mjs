import { chromium } from "playwright";
import fs from "node:fs";
fs.mkdirSync("shots", { recursive: true });
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
  acceptDownloads: true,
});
p.setDefaultTimeout(45000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.on("dialog", (d) => {
  console.log(d.message());
  return d.accept();
});
const btn = (name) => p.getByRole("button", { name, exact: true }),
  click = (name) => btn(name).last().click(),
  field = (k, v) => p.locator('[name="' + k + '"]').fill(v),
  shot = (name) => p.screenshot({ path: "shots/" + name + ".png" }),
  wait = (ms) => p.waitForTimeout(ms);
try {
  await p.clock.setFixedTime(new Date("2026-08-03T16:00:00Z"));
  await p.goto(process.env.URL || "http://localhost:3000/");
  await field("name", "Sofi");
  await click("Comenzar mi aventura");
  await p.getByText("En 30 min", { exact: true }).waitFor();
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  console.log("SW ready");
  for (const [width, height] of [
    [375, 812],
    [390, 844],
    [393, 852],
    [430, 932],
    [768, 1024],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await wait(280);
    await shot("home" + width);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await click("Horario");
  await click("Semana");
  await wait(350);
  await shot("week");
  await p.setViewportSize({ width: 375, height: 812 });
  await click("Día");
  await wait(350);
  await shot("day");
  await click("Ramos");
  await wait(350);
  await shot("courses");
  await p
    .getByText(/Ver ramo/)
    .first()
    .click();
  await click("Nota");
  await field("title", "A");
  await field("weight", "25");
  await field("score", "6");
  await click("Guardar");
  await p.getByText("25% evaluado").waitFor();
  await p.locator("textarea").fill("Apunte");
  await click("Pendientes");
  await click("Agregar");
  await field("title", "Ensayo QA");
  await click("Guardar");
  await click("Completar");
  await p.locator(".party").click();
  await click("Reabrir");
  await click("Editar");
  await field("title", "Ensayo B");
  await click("Guardar");
  await click("Calendario");
  await wait(350);
  await shot("tasks");
  await click("Inicio");
  await click("Pomodoro");
  await click("Iniciar");
  await p.clock.setFixedTime(new Date("2026-08-03T16:01:00Z"));
  await p.locator(".ring").getByText("24:00").waitFor();
  await click("Pausar");
  await click("Pausa");
  await p.getByText("05:00").waitFor();
  await click("Larga");
  await p.getByText("15:00").waitFor();
  await click("Cerrar");
  await btn("Corazón").click({ clickCount: 5 });
  await p.getByText(/Para el amor/).waitFor();
  await click("Guardar este abrazo");
  await wait(300);
  await click("Cerrar");
  await click("Ajustes");
  for (const theme of ["Cherry Blossom", "Midnight Pink", "Pink Dream"]) {
    await p.locator("select").first().selectOption(theme);
    await wait(300);
    await shot(theme);
  }
  await p.locator("input[type=date]").nth(0).fill("2026-08-03");
  await p.locator("input[type=date]").nth(1).fill("2026-08-09");
  for (const ext of ["JSON", "PDF", "PNG", "ICS"]) {
    console.log(ext);
    const task = p.waitForEvent("download");
    await click(ext);
    const download = await task;
    await download.saveAs("shots/test." + ext.toLowerCase());
  }
  const data = JSON.parse(fs.readFileSync("shots/test.json", "utf8"));
  assert.equal(data.tasks[0].title, "Ensayo B");
  assert.equal(data.grades[0].score, 6);
  assert.equal(data.subjects[0].notes, "Apunte");
  assert.equal(
    fs.readFileSync("shots/test.ics", "utf8").match(/BEGIN:VEVENT/g).length,
    10,
  );
  assert(fs.readFileSync("shots/test.pdf").toString("ascii", 0, 4) === "%PDF");
  await click("Pendientes");
  await click("Editar");
  await click("Eliminar");
  await click("Ajustes");
  await p.locator("input[type=file]").setInputFiles("shots/test.json");
  await wait(300);
  await p.context().setOffline(true);
  await p.reload();
  await p.getByText(/Sofi/).waitFor();
  await click("Pendientes");
  await p.getByText("Ensayo B").waitFor();
  await click("Ramos");
  await p.getByText(/Promedio 6/).click();
  await p.locator("button.item").first().click();
  await field("score", "5");
  await click("Guardar");
  await p.getByText("5,0", { exact: true }).first().waitFor();
  await click("Nota");
  await field("title", "Pendiente");
  await field("weight", "80");
  await click("Guardar");
  assert(await p.locator("dialog").isVisible());
  await click("Cerrar");
  await p.locator("button.item").first().click();
  await click("Eliminar");
  await p.getByText("0% evaluado", { exact: true }).waitFor();
  await click("Ajustes");
  await p.getByText(/Lunes · 12:30/).click();
  await field("room", "QA 1");
  await click("Guardar");
  await p.getByText(/Lunes · 12:30 · QA 1/).waitFor();
  await p.locator("[name=off]").fill("2026-08-03");
  await click("Día libre");
  await click("Inicio");
  await p.getByText("Hoy tienes el día libre").waitFor();
  await click("Ajustes");
  await click("Volver a la bienvenida");
  await btn("Comenzar mi aventura").waitFor();
  await p.clock.setFixedTime(new Date("2026-08-07T18:00:00Z"));
  await click("Comenzar mi aventura");
  await p.getByText(/Terminaste otra semana/).waitFor();
  await wait(300);
  await p.reload();
  await p.getByText("Terminaste por hoy").waitFor();
  assert.equal(await p.locator(".party").count(), 0);
  console.log(
    "Offline, grades, tasks, themes, timer, secret, exports and import OK",
  );
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await shot("last");
  await b.close();
}
