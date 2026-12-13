"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { useLang } from "@/lib/i18n";

// Басты беттегі логотип анимациясы (intro).
// Сессияда бір рет қана көрсетіледі; басу немесе Esc арқылы өткізіп жіберуге болады.
// «Анимацияны азайту» қосулы болса — мүлдем көрсетілмейді.

const STORAGE_KEY = "erk_intro_seen";
const SHOW_MS = 3400; // анимация ұзақтығы
const FADE_MS = 500; // жоғалу ұзақтығы

const NAME = "ERKEK AI";

// Сақинадағы «нейрон» нүктелері
const DOTS = [-60, -20, 25, 70, 160, 205].map((deg) => {
  const r = (deg * Math.PI) / 180;
  return [
    Math.round((120 + 104 * Math.cos(r)) * 10) / 10,
    Math.round((120 + 104 * Math.sin(r)) * 10) / 10,
  ] as const;
});

const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [4, 5],
];

// Гидратациядан бұрын іске қосылады: көрсетілген болса, intro бірден жасырылады
const HIDE_SCRIPT = `try{if(sessionStorage.getItem("${STORAGE_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){document.getElementById("erk-intro").style.display="none"}}catch(e){}`;

export function IntroSplash() {
  const { tr } = useLang();
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    let seen = false;
    try {
      seen =
        !!sessionStorage.getItem(STORAGE_KEY) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches;
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sessionStorage жоқ болуы мүмкін — анимацияны көрсете береміз.
    }

    // Бұрын көрсетілген болса, intro скрипт арқылы жасырылған — тек DOM-нан алып тастаймыз.
    const fadeTimer = setTimeout(() => setPhase(seen ? "done" : "fade"), seen ? 0 : SHOW_MS);
    const doneTimer = setTimeout(() => setPhase("done"), seen ? 0 : SHOW_MS + FADE_MS);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhase("done");
    };
    window.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <>
      <div
        id="erk-intro"
        className={`erk-intro${phase === "fade" ? " erk-intro-out" : ""}`}
        onClick={() => setPhase("done")}
        aria-hidden="true"
        suppressHydrationWarning
      >
        <div className="erk-intro-stage">
          <svg className="erk-intro-mark" viewBox="0 0 240 240">
            <defs>
              <linearGradient id="erk-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e6cc8f" />
                <stop offset=".55" stopColor="#c9a45c" />
                <stop offset="1" stopColor="#a8855a" />
              </linearGradient>
            </defs>

            <circle className="erk-ring" cx="120" cy="120" r="104" pathLength={1} strokeDasharray="1" />
            <circle className="erk-ring erk-ring2" cx="120" cy="120" r="112" pathLength={1} strokeDasharray="1" />

            {LINKS.map(([a, b]) => (
              <line
                key={`${a}-${b}`}
                className="erk-link"
                pathLength={1}
                strokeDasharray="1"
                x1={DOTS[a][0]}
                y1={DOTS[a][1]}
                x2={((DOTS[a][0] + DOTS[b][0]) / 2) * 0.9 + 12}
                y2={((DOTS[a][1] + DOTS[b][1]) / 2) * 0.9 + 12}
              />
            ))}

            {DOTS.map(([x, y], i) => (
              <circle
                key={i}
                className="erk-dot"
                style={{ "--i": i } as CSSProperties}
                cx={x}
                cy={y}
                r="3"
              />
            ))}

            <text className="erk-e" x="120" y="166" textAnchor="middle">
              E
            </text>
          </svg>

          <div className="erk-intro-name">
            {[...NAME].map((c, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {c === " " ? " " : c}
              </span>
            ))}
          </div>

          <p className="erk-intro-sub">
            {tr("Ер адамдарға арналған цифрлық ментор", "Цифровой наставник для мужчин")}
          </p>
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: HIDE_SCRIPT }} />
    </>
  );
}
