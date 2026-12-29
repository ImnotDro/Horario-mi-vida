import * as T from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useRef, useEffect } from "react";
type V = [number, number, number];
const sphere = new T.SphereGeometry(1, 40, 28);
const white = "#fffaf6",
  pink = "#ff86ac",
  hot = "#ff1976",
  brown = "#431f2a";
function Ball({
  p,
  s,
  c = white,
  r = 0,
  gloss = false,
}: {
  p: V;
  s: V;
  c?: string;
  r?: number;
  gloss?: boolean;
}) {
  return (
    <mesh
      castShadow
      receiveShadow
      position={p}
      scale={s}
      rotation-z={r}
      geometry={sphere}
    >
      <meshStandardMaterial color={c} roughness={gloss ? 0.21 : 0.62} />
    </mesh>
  );
}
function Box({ p, s, c, r = 0 }: { p: V; s: V; c: string; r?: number }) {
  return (
    <RoundedBox
      args={s}
      radius={Math.min(...s) * 0.3}
      smoothness={2}
      position={p}
      rotation-y={r}
    >
      <meshStandardMaterial color={c} />
    </RoundedBox>
  );
}
const heart = new T.Shape();
heart.moveTo(0, -0.91);
heart.bezierCurveTo(-0.17, -0.91, -1, -0.24, -1, 0.34);
heart.bezierCurveTo(-1, 0.94, -0.38, 1.01, 0, 0.61);
heart.bezierCurveTo(0.38, 1.01, 1, 0.94, 1, 0.34);
heart.bezierCurveTo(1, -0.24, 0.17, -0.91, 0, -0.91);
const heartGeo = new T.ExtrudeGeometry(heart, {
  depth: 0.09,
  bevelSegments: 12,
  bevelSize: 0.2,
  bevelThickness: 0.5,
  curveSegments: 32,
});
function Heart({ p, n, r = 0 }: { p: V; n: number; r?: number }) {
  return (
    <group position={p} rotation={[0.05, -0.16, r]} scale={n}>
      <mesh castShadow geometry={heartGeo}>
        <meshStandardMaterial color={hot} roughness={0.22} />
      </mesh>
      <Ball
        p={[-0.67, 0.63, 0.5]}
        s={[0.23, 0.092, 0.042]}
        r={0.62}
        c="#fff1f5"
      />
    </group>
  );
}
function Smile({ side, eye = false }: { side: number; eye?: boolean }) {
  const curve = new T.QuadraticBezierCurve3(
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.09, -0.14, 0),
    new T.Vector3(0.18, 0, 0),
  );
  return (
    <mesh
      position={eye ? [side * 0.44 - 0.09, -0.09, 0.939] : [0, -0.24, 0.995]}
      scale={[eye ? 1 : side, 1, 1]}
    >
      <tubeGeometry args={[curve, 16, 0.019, 8]} />
      <meshBasicMaterial color={brown} />
    </mesh>
  );
}
export type Props = {
  mode: string;
  tap: number;
  animate: boolean;
  onReady: () => void;
};
function Figure({ mode, tap, animate, onReady }: Props) {
  const root = useRef<T.Group>(null!),
    head = useRef<T.Group>(null!),
    eyes = useRef<T.Group>(null!),
    flap = useRef<T.Mesh>(null!),
    arms = useRef<T.Group>(null!),
    ears = useRef<T.Group>(null!),
    beat = useRef(-10);
  const loaded = useRef(false),
    time = useRef(0),
    { invalidate, camera, size } = useThree();
  useEffect(() => {
    (camera as T.OrthographicCamera).zoom =
      Math.min(size.height, size.width) / 4.65;
    camera.updateProjectionMatrix();
    invalidate();
  }, [size, camera, invalidate]);
  useEffect(() => {
    if (tap) beat.current = time.current;
    invalidate();
  }, [tap, mode, invalidate]);
  useEffect(() => {
    if (!animate) return;
    let id: number | undefined;
    const refresh = () => {
      window.clearInterval(id);
      if (!document.hidden)
        id = window.setInterval(invalidate.bind(null, 1), 1000 / 30);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [animate, invalidate]);
  const since = useRef(performance.now());
  const sleep = mode === "free" || mode === "gap" || mode === "break",
    hug = mode === "hug";
  useFrame((_, dt) => {
    if (!loaded.current) {
      loaded.current = true;
      onReady();
    }
    const t = (time.current += animate ? Math.min(dt, 0.065) : 0),
      b = Math.sin(t * 2),
      jump = Math.max(0, 1 - (t - beat.current) * 1.3);
    root.current.position.y =
      -0.12 + 0.028 * b + 0.42 * Math.sin(jump * Math.PI);
    root.current.scale.y = 1 + 0.012 * b;
    head.current.rotation.set(
      sleep ? 0.16 : 0.025 * b,
      0.085 * Math.sin(t * 1.2),
      sleep ? -0.16 : 0.058 * Math.cos(t * 1.3) + jump * 0.24,
    );
    ears.current.children.forEach(
      (x, i) =>
        (x.rotation.z =
          (i ? -1 : 1) * (0.22 + 0.06 * Math.sin(t * 2 + i) + jump * 0.23)),
    );
    eyes.current.scale.y = Math.max(
      0.05,
      Math.min(1, Math.abs(((t + 1) % 4) - 2) * 10),
    );
    arms.current.scale.x = hug ? 0.65 + 0.12 * Math.cos(t * 5) : 1;
    if (flap.current)
      flap.current.rotation.x = animate
        ? -Math.PI *
          Math.min(
            1,
            Math.max(0, (performance.now() - since.current) / 1000 - 0.55),
          )
        : -Math.PI;
  });
  return (
    <group ref={root}>
      {mode === "before" && (
        <Box p={[0.13, -0.9, -0.3]} s={[1.8, 1.15, 0.8]} c="#dd57a7" />
      )}
      <Ball p={[0, -1.04, 0]} s={[0.84, 0.88, 0.71]} />
      {[-1, 1].map((i) => (
        <group key={i}>
          <Ball
            p={[i * 0.54, -1.61, 0.42]}
            s={[0.4, 0.38, 0.43]}
            r={-0.3 * i}
          />
          <Ball
            p={[i * 0.55, -1.65, 0.818]}
            s={[0.19, 0.15, 0.038]}
            c="#ffbed0"
            r={-0.3 * i}
          />
          {mode === "before" && (
            <Ball
              p={[i * 0.66, -0.93, 0.43]}
              s={[0.12, 0.59, 0.1]}
              r={i * 0.18}
              c={hot}
            />
          )}
        </group>
      ))}
      <group ref={head} position={[0, 0.17, 0]}>
        <group ref={ears}>
          {[-1, 1].map((i) => (
            <group position={[0.47 * i, 0.57, 0]} key={i}>
              <Ball p={[0, 0.66, 0]} s={[0.34, 0.91, 0.305]} />
              <Ball
                p={[0, 0.72, 0.155]}
                s={[0.212, 0.687, 0.162]}
                c="#ff99b9"
              />
            </group>
          ))}
        </group>
        <Ball p={[0, 0, 0]} s={[1.18, 0.955, 1]} />
        {[-1, 1].map((i) => (
          <group key={i}>
            <group
              position={[i * 0.73, -0.254, 0.737]}
              rotation={[0.31, 0.69 * i, 0]}
            >
              <Ball p={[0, 0, 0]} s={[0.232, 0.138, 0.058]} c="#ff85a5" />
              {[-1, 1].map((j) => (
                <Ball
                  key={j}
                  p={[0.055 * j, 0.006, 0.057]}
                  s={[0.015, 0.046, 0.008]}
                  c="#ffc4cf"
                  r={-0.27}
                />
              ))}
            </group>
            <Smile side={i} />
            {sleep && <Smile side={i} eye />}
          </group>
        ))}
        <group ref={eyes}>
          {!sleep &&
            [-1, 1].map((i) => (
              <group key={i} position={[0.46 * i, -0.07, 0.926]}>
                <Ball
                  p={[0, 0, 0]}
                  s={[0.112, 0.142, 0.084]}
                  c="#341824"
                  gloss
                />
                <Ball p={[-0.032, 0.05, 0.078]} s={[0.034, 0.035, 0.016]} />
                <Ball p={[0.032, -0.045, 0.078]} s={[0.014, 0.014, 0.009]} />
              </group>
            ))}
        </group>
        <Ball p={[0, -0.185, 1]} s={[0.084, 0.059, 0.045]} c="#ba526c" />
        <group position={[0.81, 0.8, 0.58]} rotation-z={-0.29}>
          {[-1, 1].map((i) => (
            <group key={i}>
              <Ball
                p={[i * 0.225, 0.015, 0]}
                s={[0.248, 0.234, 0.144]}
                c={hot}
                r={0.21 * i}
                gloss
              />
              <Ball
                p={[i * 0.16, -0.02, 0.106]}
                s={[0.135, 0.032, 0.035]}
                c="#d00057"
                r={0.23 * i}
              />
            </group>
          ))}
          <Ball p={[0, 0, 0.13]} s={[0.136, 0.151, 0.117]} c="#ff4390" gloss />
        </group>
      </group>
      <group ref={arms}>
        {[-1, 1].map((i) => (
          <Ball
            key={i}
            p={[i * 0.59, -1.044, hug ? 1.19 : 0.785]}
            s={[0.251, 0.364, 0.245]}
            r={-i * 0.79}
          />
        ))}
      </group>
      {mode === "live" ? (
        [-1, 1].map((i) => (
          <group key={i}>
            <Box
              p={[i * 0.3, -1.15, 0.95]}
              s={[0.62, 0.62, 0.13]}
              r={0.32 * i}
              c="#af81fa"
            />
            <Box
              p={[i * 0.3, -1.102, 0.88]}
              s={[0.55, 0.57, 0.09]}
              r={0.32 * i}
              c={white}
            />
          </group>
        ))
      ) : mode === "letter" ? (
        <group position={[0, -1.12, 0.97]}>
          <Box p={[0, 0, 0]} s={[1.19, 0.69, 0.09]} c="#ff9cb9" />
          <mesh ref={flap} position={[0, 0.34, 0.05]}>
            <shapeGeometry
              args={[
                new T.Shape([
                  new T.Vector2(-0.59, 0),
                  new T.Vector2(0, -0.43),
                  new T.Vector2(0.59, 0),
                ]),
              ]}
            />
            <meshStandardMaterial color="#ffdfeb" side={T.DoubleSide} />
          </mesh>
          <Heart p={[0, -0.06, 0.11]} n={0.112} />
        </group>
      ) : mode === "morning" ? (
        <group position={[0, -1.16, 0.9]}>
          <mesh>
            <cylinderGeometry args={[0.39, 0.32, 0.55, 48]} />
            <meshStandardMaterial color={pink} />
          </mesh>
          <mesh position={[0.39, 0, 0]}>
            <torusGeometry args={[0.16, 0.055]} />
            <meshStandardMaterial color={pink} />
          </mesh>
          <Heart p={[0, 0, 0.36]} n={0.13} />
        </group>
      ) : (
        <Heart p={[0, -1.14, 0.94]} n={0.46} />
      )}
      {["welcome", "done", "hug"].includes(mode) && (
        <>
          <Heart p={[-1.52, 0.71, 0]} n={0.18} r={0.32} />
          <Heart p={[1.53, -0.53, 0]} n={0.14} r={-0.3} />
        </>
      )}
    </group>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      shadows="percentage"
      orthographic
      camera={{ position: [0, 0, 8], zoom: 45 }}
      frameloop="demand"
      dpr={[1, innerWidth < 700 ? 1.65 : 2]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <hemisphereLight args={["#fff5fa", "#f5aec6", 1.87]} />
      <directionalLight
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-normalBias={0.026}
        shadow-bias={-0.0004}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        position={[-4, 6, 5]}
        intensity={2.32}
      />
      <directionalLight position={[4, 3, -3]} color="#ffe9ee" intensity={3.2} />
      <Figure {...props} />
    </Canvas>
  );
}
