"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BinaryLogo from "./BinaryLogo";
import { useLogoMode } from "./LogoModeProvider";

const NAV_LINKS = [
  { label: "Projects", id: "work" },
  { label: "About", href: "/about" },
  { label: "Contact", id: "contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { logoMode, replayKey } = useLogoMode();

  const hrefFor = (item) =>
    item.href ? item.href : pathname === "/" ? `#${item.id}` : `/#${item.id}`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-[#080c12]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link
          href={pathname === "/" ? "#top" : "/"}
          aria-label="Kritz Bitz home"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center transition-opacity hover:opacity-85"
        >
          <BinaryLogo
            variant="mark"
            mode={logoMode}
            replayKey={replayKey}
            amplitude={3.2}
            color="#f8fafc"
            accentColor="#34d399"
            className="w-7"
            ariaLabel="Kritz Bitz"
          />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => {
            const active = item.href && pathname === item.href;
            return (
              <Link
                key={item.label}
                href={hrefFor(item)}
                className={`text-sm transition-colors ${
                  active
                    ? "text-emerald-400"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-300 transition-colors hover:border-slate-700 hover:text-white md:hidden"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          aria-label="Mobile primary"
          className="border-t border-slate-800/70 bg-[#080c12]/95 px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => {
              const active = item.href && pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={hrefFor(item)}
                  onClick={() => setMenuOpen(false)}
                  className={`py-1.5 text-sm transition-colors ${
                    active
                      ? "text-emerald-400"
                      : "text-slate-300 hover:text-emerald-400"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
