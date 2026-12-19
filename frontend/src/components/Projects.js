const PROJECTS = [
  {
    name: "Uncut Mountain Press",
    domain: "uncutmountainpress.com",
    url: "https://uncutmountainpress.com/",
    image: "/ump.png",
    hero: "/ump-hero.jpg",
    scrim: "bg-[#080c12]/62 group-hover:bg-[#080c12]/48",
    role: "Shopify Storefront",
    description:
      "Custom Shopify storefront for an Orthodox Christian publisher, showcasing theological texts, translations, and catalog releases.",
  },
  {
    name: "St. John the Divine",
    domain: "stjohngochurch.org",
    url: "https://stjohngochurch.org/",
    image: "/st_john.svg",
    hero: "/stjohn-hero.jpg",
    scrim: "bg-[#080c12]/52 group-hover:bg-[#080c12]/38",
    role: "Parish Website",
    description:
      "Content-rich parish website featuring service schedules, event calendars, and community resources.",
  },
  {
    name: "Humble Band",
    domain: "humble.band",
    url: "https://humble.band/",
    image: "/humble.png",
    hero: "/humble-hero.jpg",
    scrim: "bg-[#080c12]/52 group-hover:bg-[#080c12]/38",
    role: "Artist Landing Page",
    description:
      "Clean, responsive showcase for a local band highlighting latest releases, upcoming shows, and band story.",
  },
];

export default function Projects() {
  return (
    <section
      id="work"
      className="border-t border-slate-800/70 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
            01 / Featured Work
          </p>
          <h2 className="mt-4 text-2xl font-medium tracking-tight text-slate-100 sm:text-3xl">
            Selected projects.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <a
              key={project.name}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-2xl border border-slate-800/80 bg-[#0e141f]/70 p-5 transition-all duration-200 hover:border-emerald-400/40 hover:bg-[#111927]"
            >
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950 p-6">
                <img
                  src={project.hero}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover object-center blur-[1px] transition-all duration-500 ease-out group-hover:scale-110 group-hover:blur-0"
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${project.scrim}`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080c12]/80 via-transparent to-[#080c12]/40"
                />
                <img
                  src={project.image}
                  alt={`${project.name} logo`}
                  className="relative z-10 max-h-24 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="mt-5 flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-medium text-slate-100 transition-colors group-hover:text-emerald-300">
                    {project.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {project.role}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400"
                >
                  &#8599;
                </span>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                {project.description}
              </p>

              <div className="mt-5 border-t border-slate-800/70 pt-3 font-mono text-xs text-slate-500 transition-colors group-hover:text-slate-300">
                {project.domain}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
