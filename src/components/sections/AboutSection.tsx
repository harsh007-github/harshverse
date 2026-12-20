import { profile } from "../../data/profile";
import { aboutSequence } from "../../sequences/about";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

export function AboutSection() {
  const { ref } = useSectionObserver(aboutSequence, 0.25);

  return (
    <section
      ref={ref}
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="about-heading">
        <SectionHeader
          index="01"
          label="About"
          title="Engineering Profile"
          agent="researcher"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* README.md pane */}
        <div
          id="about-panel"
          className="md:col-span-7 border border-white/10 bg-[#0e0e12]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#131318] px-4 py-2 font-mono text-[11px] text-zinc-400">
            <span>README.md</span>
            <span className="text-zinc-500">UTF-8 · Markdown</span>
          </div>
          <div className="space-y-3 p-5 font-mono text-xs leading-relaxed text-zinc-300 sm:text-[13px]">
            {profile.about.readmeLines.map((line, i) => {
              if (line.kind === "blank") return <div key={i} className="h-2" />;
              if (line.kind === "heading") {
                return (
                  <p key={i} className="text-sm font-semibold text-white">
                    {line.text}
                  </p>
                );
              }
              if ("highlight" in line && line.highlight) {
                const [before, after] = line.text.split(line.highlight);
                return (
                  <p key={i}>
                    <span className="mr-2 text-zinc-600 select-none">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {before}
                    <mark className="bg-[#06b6d4]/15 px-1 text-[#67e8f9]">
                      {line.highlight}
                    </mark>
                    {after}
                  </p>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Structured profile facts */}
        <div
          id="about-highlights"
          className="md:col-span-5 flex flex-col justify-between gap-3 border border-white/10 bg-[#0e0e12] p-5"
        >
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            profile.json // Key Facts
          </div>
          <dl className="space-y-4">
            {profile.about.highlights.map((item) => (
              <div key={item.key} className="border-l border-white/15 pl-3">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-sm text-zinc-200">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
