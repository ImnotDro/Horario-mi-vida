import {
  lazy,
  Suspense,
  useEffect,
  useState,
  Component,
  type ReactNode,
} from "react";
import { useData } from "./store";
import { messages } from "./data/messages";
import { useReducedMotion } from "motion/react";
const Scene = lazy(() => import("./Scene"));
const webgl = !!document.createElement("canvas").getContext("webgl2");
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Mochi({ mode = "welcome" }: { mode?: string }) {
  const { mochi, animate } = useData(),
    reduce = useReducedMotion(),
    [tap, set] = useState(0),
    [bubble, show] = useState(""),
    [ready, start] = useState(false);
  useEffect(() => {
    if (bubble) {
      const id = setTimeout(() => show(""), 3300);
      return () => clearTimeout(id);
    }
  }, [bubble]);
  const fallback = ["before", "morning", "letter", "hug", "live"].includes(mode)
    ? mode
    : ["gap", "break", "free"].includes(mode)
      ? "gap"
      : "mochi";
  if (!mochi) return null;
  return (
    <button
      type="button"
      aria-label="Mochi"
      className="mochi"
      onClick={() => {
        set(tap + 1);
        show(messages[Math.floor(Math.random() * messages.length)]);
      }}
    >
      {!ready && <img src={"/" + fallback + ".webp"} alt="" />}
      {webgl && (
        <Guard>
          <Suspense fallback={null}>
            <Scene
              mode={mode}
              tap={tap}
              animate={animate && !reduce}
              onReady={() => start(true)}
            />
          </Suspense>
        </Guard>
      )}
      {bubble && <span className="bubble">{bubble}</span>}
    </button>
  );
}
