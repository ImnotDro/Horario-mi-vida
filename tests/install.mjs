import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("shots", { recursive: true });
const profile = fs.mkdtempSync("./shots/pinkly-");
const url = "http://localhost:3000/";
const context = await chromium.launchPersistentContext(profile, {
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
try {
  const page = context.pages()[0];
  const session = await context.newCDPSession(page);
  await session.send("Page.enable");
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForTimeout(800);
  const { installabilityErrors } = await session.send(
    "Page.getInstallabilityErrors",
  );
  console.log("installabilityErrors", installabilityErrors);
  assert.deepEqual(installabilityErrors, []);
  const data = await session.send("Page.getAppManifest");
  console.log(data.url);
  await session.send("PWA.install", {
    manifestId: url,
    installUrlOrBundleUrl: url,
  });
  console.log(
    "installed",
    await session.send("PWA.getOsAppState", { manifestId: url }),
  );
  await session.send("PWA.uninstall", { manifestId: url });
} finally {
  await context.close();
}
