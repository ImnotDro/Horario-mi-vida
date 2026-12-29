import { chromium } from "playwright";
import fs from "node:fs";
fs.mkdirSync("shots", { recursive: true });
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(20000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const cdp = await page.context().newCDPSession(page);
await cdp.send("Page.enable");
try {
  await page.clock.setFixedTime(new Date("2026-08-05T21:20:00Z"));
  await page.goto("http://localhost:3000/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const manifest = await cdp.send("Page.getAppManifest");
  console.log("manifest", manifest.errors);
  assert.equal(JSON.parse(manifest.data).display, "standalone");
  const install = await cdp.send("Page.getInstallabilityErrors");
  console.log("installation", install);
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const scene = async () => {
    await page.waitForSelector("canvas");
    await page.waitForSelector(".mochi img", { state: "hidden" });
    await page.waitForTimeout(650);
  };
  await scene();
  await btn("Mochi").click();
  await page.waitForSelector(".bubble");
  await btn("Comenzar mi aventura").click();
  await page.getByText("Recreo · 10 min").waitFor();
  await scene();
  await page.screenshot({ path: "shots/recess.png" });
  await btn("Corazón").click({ clickCount: 5 });
  await scene();
  await page.waitForSelector("article");
  await page.screenshot({ path: "shots/letter.png" });
  await btn("Guardar este abrazo").click();
  await scene();
  await page.screenshot({ path: "shots/hug.png" });
  await btn("Cerrar").click();
  await page.context().setOffline(true);
  await page.reload();
  await scene();
  assert.deepEqual(errors, []);
  console.log("WebGL online and offline OK");
} finally {
  console.log(errors);
  await browser.close();
}
