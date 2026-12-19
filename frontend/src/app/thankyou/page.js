import Link from "next/link";
import BinaryLogo from "@/components/BinaryLogo";

export const metadata = {
  title: "Thank You — Kritz Bitz",
};

export default function ThankYou() {
  return (
    <section className="flex min-h-[calc(100svh-9rem)] items-center justify-center px-6 py-24">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800/80 bg-[#0e141f]/70 p-8 text-center sm:p-12">
        <div className="mx-auto mb-6 w-20">
          <BinaryLogo
            variant="mark"
            mode="wave"
            color="#f8fafc"
            accentColor="#34d399"
            interactive={false}
          />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
          Message received
        </p>
        <h1 className="mt-3 text-2xl font-medium tracking-tight text-slate-100 sm:text-3xl">
          Thank you for reaching out.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
          Your note has been sent. I&apos;ll follow up as soon as possible.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-emerald-300"
          >
            <span aria-hidden="true">&larr;</span>
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
