import Link from "next/link";
import BinaryLogo from "./BinaryLogo";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/70 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <Link
          href="/#top"
          aria-label="Back to top"
          className="inline-flex items-center opacity-75 transition-opacity hover:opacity-100"
        >
          <BinaryLogo
            mode="static"
            color="#e2e8f0"
            accentColor="#34d399"
            className="h-4 w-auto"
          />
        </Link>

        <p className="font-mono text-xs text-slate-500">
          &copy; 2026 Kritz Bitz LLC
        </p>
      </div>
    </footer>
  );
}
