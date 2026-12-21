import Link from "next/link";

export const metadata = {
  title: "kritzbitz - about",
  description:
    "kritzbitz exists to help others and pursue technical hobbies.",
};

export default function AboutPage() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/[0.05] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-2xl px-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
          About
        </p>
        <h1 className="mt-4 text-3xl font-medium tracking-tight text-slate-100 sm:text-4xl">
          Hi, I&apos;m Noah.
        </h1>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0e141f]/70">
          <img
            src="/family.jpg"
            alt="Noah Kritz with his wife Brittany and their four children Roman, Daphne, Hermione, and Titus"
            className="block h-auto w-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-5 text-base leading-relaxed text-slate-300">
          <p>
            I&apos;m an Orthodox Christian, married to my wife Brittany, and
            father to four kids — Roman, Daphne, Hermione, and Titus. Faith and
            family are the most important things in my life.
          </p>

          <p>
            I started out jailbreaking phones and modding Halo as a kid, and
            that curiosity grew into a career in software and offensive
            security. Day to day, I take complex systems and binaries apart to
            understand how they work under the hood, find vulnerabilities, and
            develop exploits in service of our nation&apos;s security.
          </p>

          <p>
            Kritz Bitz serves as an outlet to help individuals and
            businesses in my community with websites, software, and technical consulting.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-slate-800/70 pt-8">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-emerald-300"
          >
            Send a message
            <span aria-hidden="true">&rarr;</span>
          </Link>

          <div className="flex items-center gap-5 font-mono text-xs text-slate-500">
            <a
              href="https://github.com/kr1tzy"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-emerald-400"
            >
              GitHub &#8599;
            </a>
            <a
              href="https://linkedin.com/in/noahkritz"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-emerald-400"
            >
              LinkedIn &#8599;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
