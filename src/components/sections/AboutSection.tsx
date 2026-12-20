import { profile } from "../../data/profile";
import { aboutSequence } from "../../sequences/about";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function AboutSection() {
  const { ref } = useSectionObserver(aboutSequence, 0.25);

  const panelTarget = useBuildTarget<HTMLDivElement>("about-panel");
  const headingTarget = useBuildTarget<HTMLParagraphElement>("about-readme-heading");
  const readmeTarget = useBuildTarget<HTMLDivElement>("about-readme");
  const factsTarget = useBuildTarget<HTMLDivElement>("about-highlights");

  const highlightTotal = profile.about.readmeLines.filter(
    (line) => "highlight" in line && Boolean(line.highlight)
  ).length;

  let highlightCursor = 0;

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
          ref={panelTarget.ref}
          id="about-panel"
          data-build-kind="frame"
          data-build-stamp="true"
          className="md:col-span-7 border border-white/10 bg-[#0e0e12]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#131318] px-4 py-2 font-mono text-[11px] text-zinc-400">
            <span>README.md</span>
            <span className="text-zinc-500">UTF-8 · Markdown</span>
          </div>
          <div
            ref={readmeTarget.ref}
            id="about-readme"
            data-build-kind="custom"
            className="space-y-3 p-5 font-mono text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
          >
            {profile.about.readmeLines.map((line, i) => {
              if (line.kind === "blank") return <div key={i} className="h-2" />;
              if (line.kind === "heading") {
                const chars = headingTarget.isBuilt
                  ? line.text.length
                  : Math.round(line.text.length * headingTarget.progress);
                const visibleHeading = line.text.slice(0, chars);
                const showCaret =
                  headingTarget.isActive &&
                  !headingTarget.isBuilt &&
                  headingTarget.snapshot.action === "type";

                return (
                  <p
                    key={i}
                    ref={headingTarget.ref}
                    id="about-readme-heading"
                    data-build-kind="custom"
                    aria-label={line.text}
                    className="text-sm font-semibold text-white"
                  >
                    <span className="relative block">
                      <span className="invisible" aria-hidden="true">
                        {line.text}
                      </span>
                      <span className="absolute inset-0" aria-hidden="true">
                        {visibleHeading}
                        {showCaret ? <span className="build-caret" /> : null}
                      </span>
                    </span>
                  </p>
                );
              }
              if ("highlight" in line && line.highlight) {
                const currentIdx = highlightCursor++;
                const sweep = readmeTarget.isBuilt
                  ? 1
                  : clamp01(readmeTarget.progress * Math.max(1, highlightTotal) - currentIdx);
                const [before, after] = line.text.split(line.highlight);

                return (
                  <p key={i}>
                    <span className="mr-2 text-zinc-600 select-none">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {before}
                    <mark
                      className="bg-transparent bg-no-repeat bg-left px-1 transition-colors duration-200"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgba(6, 182, 212, 0.16), rgba(6, 182, 212, 0.16))",
                        backgroundSize: `${(sweep * 100).toFixed(1)}% 100%`,
                        color: sweep >= 0.3 ? "#67e8f9" : "#d4d4d8",
                      }}
                    >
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
          ref={factsTarget.ref}
          id="about-highlights"
          data-build-kind="custom"
          className="md:col-span-5 flex flex-col justify-between gap-3 border border-white/10 bg-[#0e0e12] p-5"
        >
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            profile.json // Key Facts
          </div>
          <dl className="space-y-4">
            {profile.about.highlights.map((item, idx) => {
              const revealed = factsTarget.isBuilt || factsTarget.subStep >= idx + 1;
              return (
                <div
                  key={item.key}
                  className="border-l pl-3 transition-[opacity,transform,border-color] duration-300"
                  style={{
                    borderColor: revealed
                      ? "rgba(6, 182, 212, 0.45)"
                      : "rgba(255, 255, 255, 0.08)",
                    opacity: revealed ? 1 : 0.12,
                    transform: revealed ? "translateX(0)" : "translateX(-6px)",
                  }}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-sm text-zinc-200">{item.value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}