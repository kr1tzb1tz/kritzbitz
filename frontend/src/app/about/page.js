import Link from "next/link";

export const metadata = {
  title: "About — Kritz Bitz",
  description:
    "Noah Kritz — Orthodox Christian, family man, security researcher.",
};

const HIGHLIGHTS = [
  {
    label: "Software Engineering",
    value: "15+ years",
  },
  {
    label: "Offensive Security",
    value: "10+ years",
  },
  {
    label: "Core Crafts",
    value:
      "iOS Research · Binary Analysis · Reverse Engineering · Vulnerability Research · Software Development",
  },
];

const EXPERIENCE = [
  {
    company: "REDLattice",
    logos: [{ src: "/redlattice-logo.svg", alt: "REDLattice", className: "h-5" }],
    role: "Senior Software Engineer",
    summary:
      "iOS vulnerability research, reverse engineering, and exploit development.",
  },
  {
    company: "Battelle Memorial Institute",
    logos: [
      {
        src: "/battelle-logo.svg",
        alt: "Battelle Memorial Institute",
        className: "h-[18px]",
      },
    ],
    role: "Cyber Software Engineer",
    summary:
      "Embedded vulnerability research, reverse engineering, and exploit development.",
  },
  {
    company: "Best Buy & Geek Squad",
    logos: [
      { src: "/bestbuy-logo.svg", alt: "Best Buy", className: "h-7" },
      { src: "/geeksquad-logo.svg", alt: "Geek Squad", className: "h-8" },
    ],
    role: "Software Engineering Intern · Autotech",
    summary:
      "Full-stack web development and vehicle electronics installation (remote starters, security systems, and car audio).",
  },
];

export default function AboutPage() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      {/* Subtle top ambient wash matching the home hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/[0.05] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6">
        {/* Intro header */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
            About
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-slate-100 sm:text-4xl">
            Hi, I&apos;m Noah.
          </h1>
        </div>

        {/* Family photo */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0e141f]/70">
          <img
            src="/family.jpg"
            alt="Noah Kritz with his wife Brittany and their four children Roman, Daphne, Hermione, and Titus"
            className="block h-auto w-full object-cover"
          />
        </div>

        {/* High-level stats strip */}
        <div className="mt-10 grid gap-4 border-y border-slate-800/70 py-6 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">
                {item.label}
              </span>
              <span className="text-sm font-medium text-slate-200">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Short, high-level bio */}
        <div className="mt-12 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Fai
              <span className="sr-only">t</span>
              <svg
                viewBox="0 0 12 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
                className="mr-[0.2em] inline-block h-[1.15em] w-[0.85em] align-[-0.18em]"
              >
                <path d="M6 1.25V14.75" />
                <path d="M3.75 3.6H8.25" />
                <path d="M1.75 6.5H10.25" />
                <path d="M3.5 10.7L8.5 12.5" />
              </svg>
              h &amp; Family
            </h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-slate-300 md:col-span-8">
            <p>
              I&apos;m an Orthodox Christian, married to my wife Brittany, and
              father to four kids — Roman, Daphne, Hermione, and Titus. Faith
              and family are the most important things in my life, and
              everything else comes second.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-10 border-t border-slate-800/70 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Career
            </h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-slate-300 md:col-span-8">
            <p>
              I started out jailbreaking phones and soft modding Halo 2 as a
              kid, and that curiosity grew into a career as a professional
              hacker. Today I bring over 15 years of software engineering
              experience and 10 years in offensive security.
            </p>
            <p>
              Day to day, that means taking complex software and compiled
              binaries apart to understand how systems work under the hood,
              identifying vulnerabilities, and developing exploits that are used
              in an operational setting. I love tackling deeply technical
              challenges, and I find it rewarding to apply this work in service
              of our nation&apos;s security.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-10 border-t border-slate-800/70 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Experience
            </h2>
          </div>
          <div className="space-y-8 md:col-span-8">
            {EXPERIENCE.map((item) => (
              <div key={item.company}>
                <div className="flex items-center gap-3.5">
                  <h3 className="sr-only">{item.company}</h3>
                  {item.logos.map((logo, idx) => (
                    <div key={logo.src} className="flex items-center gap-3.5">
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="h-5 w-px bg-slate-800"
                        />
                      )}
                      <img
                        src={logo.src}
                        alt={logo.alt}
                        className={`${logo.className} w-auto object-contain opacity-95`}
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 font-mono text-xs text-emerald-400/90">
                  {item.role}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-10 border-t border-slate-800/70 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Education
            </h2>
          </div>
          <div className="flex items-center justify-between gap-6 md:col-span-8">
            <div>
              <p className="text-base font-medium text-slate-100">
                Bachelor of Science in Computer Science &amp; Engineering
              </p>
              <p className="mt-1 text-sm text-slate-400">
                The Ohio State University
              </p>
            </div>
            <svg
              viewBox="0 0 24 28"
              fill="none"
              aria-hidden="true"
              className="h-11 w-auto shrink-0"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M6 1.5H18L22.5 6V22L18 26.5H6L1.5 22V6L6 1.5ZM8.8 7H15.2L17 8.8V19.2L15.2 21H8.8L7 19.2V8.8L8.8 7Z"
                fill="#ba0c2f"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeLinejoin="miter"
              />
            </svg>
          </div>
        </div>

        <div className="mt-12 grid gap-10 border-t border-slate-800/70 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Why Kritz Bitz?
            </h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-slate-300 md:col-span-8">
            <p>
              Kritz Bitz is my side business, focused on helping individuals and
              businesses bring their ideas to life through software development,
              security consulting, and custom technology solutions. Beyond
              client work, it also serves as an outlet for exploring emerging
              technologies and pursuing personal projects.
            </p>
          </div>
        </div>

        {/* Bottom CTA & links */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-slate-800/70 pt-10">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-emerald-300"
            >
              Send a message
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/#work"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            >
              Featured work
            </Link>
          </div>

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
