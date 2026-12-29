import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 540, height: 540 },
  reducedMotion: "reduce",
});
page.on("pageerror", console.error);
await page.goto("http://localhost:5173/");
await page.waitForSelector(".welcome");
await page.evaluate(async () => {
  const {
    default: { createRoot },
  } = await import("/node_modules/.vite/deps/react-dom_client.js");
  const {
    default: { createElement },
  } = await import("/node_modules/.vite/deps/react.js");
  const { default: Scene } = await import("/src/Scene.tsx");
  document.body.innerHTML = '<div style="height:540px"></div>';
  document.body.style = "margin:0;background:none";
  document.documentElement.style = "background:none";
  const root = createRoot(document.querySelector("div"));
  window.renderMode = (mode) =>
    new Promise((resolve) =>
      root.render(
        createElement(Scene, {
          mode,
          key: mode,
          tap: 0,
          animate: false,
          onReady: resolve,
        }),
      ),
    );
});
for (const mode of [
  "welcome",
  "live",
  "gap",
  "morning",
  "before",
  "letter",
  "hug",
]) {
  await page.evaluate((m) => window.renderMode(m), mode);
  await page.waitForTimeout(400);
  const buf = await page.screenshot({ omitBackground: true });
  await sharp(buf)
    .webp({ quality: 94 })
    .toFile("public/" + (mode === "welcome" ? "mochi" : mode) + ".webp");
}
await browser.close();
