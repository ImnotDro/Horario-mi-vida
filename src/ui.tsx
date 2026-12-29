import { useEffect, useRef, type ReactNode } from "react";
import { X, Heart, ArrowRight, UserRound, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { patch, useData } from "./store";
import { welcome } from "./data/messages";
import { Mochi } from "./Mochi";
export function Logo() {
  return (
    <div className="brand">
      <div>
        P
        <span>
          ı<Heart fill="currentColor" />
        </span>
        nkly
      </div>
      <small>My University Companion</small>
    </div>
  );
}
export function Welcome() {
  const d = useData();
  return (
    <main className="welcome">
      <div className="glints">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 39) % 97) + "%",
              top: ((i * 67) % 99) + "%",
              animationDelay: -i * 0.43 + "s",
              width: 9 + (i % 4) * 5,
            }}
          />
        ))}
      </div>
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42 }}
      >
        <Logo />
        <div className="stage">
          <Mochi />
        </div>
        <h1>
          <Sparkles />
          {welcome[0].slice(0, -1)}
          <span>♡</span>
          <Sparkles />
        </h1>
        <p>{welcome[1]}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            patch({
              name: String(new FormData(e.currentTarget).get("name")).trim(),
              started: true,
            });
          }}
        >
          <label className="nickname">
            <UserRound />
            <input
              name="name"
              defaultValue={d.name}
              placeholder="Tu nombre o apodo"
              aria-label="Tu nombre o apodo"
              maxLength={32}
              autoComplete="given-name"
            />
            <Heart />
          </label>
          <button className="primary">
            <Heart fill="white" />
            {welcome[3]}
            <ArrowRight />
          </button>
        </form>
        <div className="love">
          {welcome[2]} <Heart fill="currentColor" />
        </div>
      </motion.section>
    </main>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <motion.div
        className="sheet"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 24, stiffness: 280 }}
      >
        <div className="row">
          <h2>{title}</h2>
          <button className="round" onClick={close} aria-label="Cerrar">
            <X />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}
export function Particles() {
  return (
    <div className="particles">
      {Array.from({ length: 32 }, (_, i) => (
        <Heart
          key={i}
          fill="currentColor"
          style={{
            left: ((i * 37) % 100) + "%",
            animationDelay: ((i * 23) % 32) * 0.048 + "s",
            width: 10 + (i % 5) * 5,
            animationDuration: 1.7 + (i % 7) * 0.18 + "s",
          }}
        />
      ))}
    </div>
  );
}
export function Ring({
  percent,
  children,
}: {
  percent: number;
  children: ReactNode;
}) {
  return (
    <div className="ring">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" />
        <circle
          cx="50"
          cy="50"
          r="45"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
        />
      </svg>
      {children}
    </div>
  );
}
export function Field({
  name,
  title,
  type = "text",
  value = "",
  optional = false,
  min,
  max,
  step,
  options,
}: {
  name: string;
  title: string;
  type?: string;
  value?: string | number;
  optional?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number;
  options?: string[];
}) {
  return (
    <label>
      {title}
      {options ? (
        <select name={name} defaultValue={value}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea name={name} defaultValue={value} />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={value}
          required={!optional}
          min={min}
          max={max}
          step={step}
        />
      )}
    </label>
  );
}
export function Actions({ remove }: { remove?: () => void }) {
  return (
    <div className="row">
      {remove && (
        <button
          type="button"
          className="soft"
          onClick={() => {
            if (confirm("¿Eliminar este registro?")) remove();
          }}
        >
          Eliminar
        </button>
      )}
      <button className="primary">Guardar</button>
    </div>
  );
}
