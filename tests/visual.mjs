import { chromium } from "playwright";
import fs from "node:fs";
fs.mkdirSync("shots", { recursive: true });
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
p.on("pageerror", console.error);
await p.goto(process.env.URL || "http://localhost:5173/");
await p.waitForTimeout(2300);
const sizes = [1440, 390, 375, 393, 430, 768],
  heights = [900, 844, 812, 852, 932, 1024];
for (let [i, width] of sizes.entries()) {
  await p.setViewportSize({ width, height: heights[i] });
  await p.waitForTimeout(400);
  await p.screenshot({ path: "shots/w" + width + ".png" });
}
await b.close();
