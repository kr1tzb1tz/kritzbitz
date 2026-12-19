"use client";

import BinaryLogo from "./BinaryLogo";
import { useLogoMode } from "./LogoModeProvider";

const LOGO_MODES = [
  { id: "wave", label: "wave", hint: "Move cursor or click logo to ripple" },
  { id: "fly-in", label: "fly-in", hint: "Click logo or mode to replay converge" },
  { id: "matrix", label: "matrix", hint: "Click logo or mode to replay rain" },
  { id: "explode", label: "explode", hint: "Click anywhere on logo to detonate" },
  { id: "bounce", label: "bounce", hint: "Click logo or mode to replay bounce" },
  { id: "loading", label: "loading", hint: "Continuous loading wave state" },
];

export default function Hero() {
  const { logoMode, replayKey, setLogoMode } = useLogoMode();

  const activeMeta =
    LOGO_MODES.find((m) => m.id === logoMode) || LOGO_MODES[0];

  const handleModeChange = (nextMode) => {
    setLogoMode(nextMode);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden"
    >
      {/* Subtle architectural dot grid + restrained top slate-emerald ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 slate-grid opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/[0.06] blur-3xl"
      />

      {/* Main Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-6 py-24 sm:py-32">
        {/* Dynamic Binary Wordmark */}
        <div className="w-full max-w-3xl">
          <BinaryLogo
            mode={logoMode}
            replayKey={replayKey}
            color="#f8fafc"
            accentColor="#34d399"
            className="w-full"
          />
        </div>

        <p className="mt-10 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
          Software, security, and custom technical solutions.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-emerald-300"
          >
            Send a message
            <span aria-hidden="true">&rarr;</span>
          </a>
          <a
            href="#work"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            Featured work
          </a>
        </div>
      </div>

      {/* Subtle binary logo mode bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-center border-t border-slate-800/50 px-6 py-4 text-[11px] font-mono text-slate-500 md:justify-between">
        <span className="hidden md:inline">{activeMeta.hint}</span>
        <div
          className="grid w-full grid-cols-3 gap-1 rounded-lg border border-slate-800/70 bg-slate-900/40 p-1 sm:flex sm:w-auto sm:items-center sm:gap-1 sm:border-0 sm:bg-transparent sm:p-0"
          role="group"
          aria-label="Logo animation mode"
        >
          <span className="mr-1 hidden text-slate-600 sm:inline">mode:</span>
          {LOGO_MODES.map((m) => {
            const active = logoMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-md px-2 py-1.5 text-center transition-colors sm:rounded sm:py-0.5 ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
