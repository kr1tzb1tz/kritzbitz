"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BinaryLogo from "./BinaryLogo";
import { useLogoMode } from "./LogoModeProvider";

export default function Footer() {
  const { logoMode, replayKey } = useLogoMode();
  const [inViewReplay, setInViewReplay] = useState(0);
  const footerRef = useRef(null);

  // Replay one-shot animations (fly-in, matrix, explode, bounce) when scrolled into view
  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInViewReplay((k) => k + 1);
        }
      },
      { threshold: 0.35 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [logoMode]);

  return (
    <footer
      ref={footerRef}
      className="overflow-hidden border-t border-slate-800/70 py-10"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <Link
          href="/#top"
          aria-label="Back to top"
          className="inline-flex items-center opacity-85 transition-opacity hover:opacity-100"
        >
          <BinaryLogo
            mode={logoMode}
            replayKey={replayKey + inViewReplay}
            amplitude={3.2}
            color="#e2e8f0"
            accentColor="#34d399"
            className="w-28"
          />
        </Link>

        <p className="font-mono text-xs text-slate-500">
          &copy; 2026 Kritz Bitz LLC
        </p>
      </div>
    </footer>
  );
}
