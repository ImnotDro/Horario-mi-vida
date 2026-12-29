import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
await p.goto("http://localhost:5173");
const data = await p.evaluate(async () => {
  const T = await import("/node_modules/three/build/three.module.js");
  const { RoundedBoxGeometry } =
    await import("/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js");
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 100);
  camera.position.z = 9;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setSize(380, 380);
  return [0, 1, 2].map((i) => {
    const scene = new T.Scene(),
      g = new T.Group();
    const light = new T.DirectionalLight(0xffffff, 3.1);
    light.position.set(-3, 5, 4);
    scene.add(light, new T.HemisphereLight(0xffffff, 0xffbed9, 1.9), g);
    g.rotation.set(0.28, -0.37, 0.08);
    function mesh(geo, c, x, y, z) {
      const a = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ color: c, roughness: 0.26 }),
      );
      a.position.set(x, y, z);
      g.add(a);
      return a;
    }
    const gold = 0xffac25,
      hot = 0xff207a,
      white = 0xfffaff;
    if (i < 2) {
      for (let j = 0; j < 3; j++) {
        let h = 0.9 + 0.68 * j;
        mesh(
          new RoundedBoxGeometry(0.75, h, 0.9, 5, 0.16),
          i ? [0xf8dcff, 0xc379fa, 0x9253e8][j] : [0xffc5d6, 0xff79b0, hot][j],
          (j - 1) * 0.91,
          h / 2 - 1.2,
          0,
        );
      }
      mesh(
        new RoundedBoxGeometry(2.97, 0.25, 1.1, 4, 0.12),
        white,
        0,
        -1.31,
        0,
      );
      if (i)
        for (let j = 0; j < 4; j++)
          mesh(
            new T.CylinderGeometry(0.6, 0.6, 0.25, 48),
            j % 2 ? gold : 0xffd444,
            0.47,
            -1.1 + j * 0.26,
            1,
          );
      else {
        mesh(
          new T.CapsuleGeometry(0.108, 2.5),
          gold,
          -0.19,
          0.91,
          0,
        ).rotation.z = -1.02;
        mesh(new T.ConeGeometry(0.39, 0.73, 18), gold, 1, 1.61, 0).rotation.z =
          -1.02;
      }
    } else {
      for (let j = 0; j < 5; j++)
        mesh(
          new T.CylinderGeometry(1.56 - j * 0.31, 1.56 - j * 0.31, 0.37, 60),
          j % 2 ? white : hot,
          0,
          0,
          j * 0.13,
        ).rotation.x = Math.PI / 2;
      mesh(
        new T.CapsuleGeometry(0.085, 1.59),
        gold,
        0.58,
        0.59,
        1.1,
      ).rotation.set(0.43, 0, -0.78);
      mesh(
        new RoundedBoxGeometry(0.55, 0.7, 0.14, 2, 0.06),
        hot,
        1.1,
        1.11,
        1.4,
      ).rotation.z = -0.77;
    }
    r.render(scene, camera);
    return r.domElement.toDataURL();
  });
});
for (let [i, x] of data.entries())
  await sharp(Buffer.from(x.split(",")[1], "base64"))
    .webp()
    .toFile("public/course" + i + ".webp");
await b.close();
