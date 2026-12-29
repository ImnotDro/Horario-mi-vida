import Dashboard from "./Dashboard";
import "@fontsource-variable/nunito/index.css";
import "@fontsource/pacifico/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "./style.css";
import { createRoot } from "react-dom/client";
import { Welcome } from "./ui";
import { load, useData } from "./store";
import { MotionConfig } from "motion/react";
import { registerSW } from "virtual:pwa-register";
const update = registerSW({
  onNeedRefresh() {
    if (confirm("Hay una nueva versión de Pinkly. ¿Actualizar ahora?"))
      update(true);
  },
});
function App() {
  const d = useData();
  return (
    <MotionConfig reducedMotion={d.animate ? "user" : "always"}>
      <div data-theme={d.theme} className={d.animate ? "" : "still"}>
        {d.started ? <Dashboard /> : <Welcome />}
      </div>
    </MotionConfig>
  );
}
load().then(() => createRoot(document.getElementById("root")!).render(<App />));
