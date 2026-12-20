import { useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { skillCategories } from "../../data/skills";
import { skillsSequence } from "../../sequences/skills";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

export function SkillsSection() {
  const { ref } = useSectionObserver(skillsSequence, 0.2);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"ecosystem" | "list">("ecosystem");

  const activeCategory = skillCategories.find((c) => c.id === activeId) ?? null;

  return (
    <section
      ref={ref}
      id="skills"
      aria-labelledby="skills-heading"
      className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div id="skills-heading" className="relative">
        <SectionHeader
          index="03"
          label="Technical Skills"
          title="Technical Ecosystem"
          agent="backend"
          description="Hover or focus a category to highlight connected domains. No arbitrary percentages or progress bars."
        />
      </div>

      <div className="mb-6 flex items-center justify-between gap-2">
        <div className="font-mono text-[11px] text-zinc-400">
          {activeCategory ? (
            <span>
              Highlighting <strong className="text-white">{activeCategory.label}</strong>{" "}
              ↔{" "}
              {activeCategory.related
                .map((r) => skillCategories.find((c) => c.id === r)?.label)
                .filter(Boolean)
                .join(", ")}
            </span>
          ) : (
            <span>6 interconnected skill domains</span>
          )}
        </div>

        <div className="inline-flex border border-white/10 bg-[#111115]">
          <button
            type="button"
            onClick={() => setViewMode("ecosystem")}
            aria-pressed={viewMode === "ecosystem"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] transition-colors ${
              viewMode === "ecosystem"
                ? "bg-white/10 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <LayoutGrid className="h-3 w-3" aria-hidden="true" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] transition-colors ${
              viewMode === "list"
                ? "bg-white/10 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <List className="h-3 w-3" aria-hidden="true" />
            <span>List</span>
          </button>
        </div>
      </div>

      {viewMode === "ecosystem" ? (
        <div
          id="skills-grid"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          onMouseLeave={() => setActiveId(null)}
        >
          {skillCategories.map((cat) => {
            const isSelected = activeId === cat.id;
            const isRelated = activeCategory
              ? activeCategory.related.includes(cat.id)
              : false;
            const isDimmed = activeCategory !== null && !isSelected && !isRelated;

            return (
              <div
                key={cat.id}
                id={`skill-node-${cat.id}`}
                tabIndex={0}
                onMouseEnter={() => setActiveId(cat.id)}
                onFocus={() => setActiveId(cat.id)}
                onBlur={() => setActiveId(null)}
                className={`border bg-[#0e0e12] p-4 transition-all duration-200 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
                style={{
                  borderColor: isSelected
                    ? cat.accent
                    : isRelated
                    ? "rgba(255,255,255,0.28)"
                    : "rgba(255,255,255,0.09)",
                }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-wider" style={{ color: cat.accent }}>
                    {cat.shortLabel}
                  </span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: cat.accent }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mb-3 text-sm font-semibold text-zinc-100">{cat.label}</h3>
                <ul className="flex flex-wrap gap-1.5">
                  {cat.items.map((item) => (
                    <li
                      key={item}
                      className="border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : (
        <dl id="skills-grid" className="divide-y divide-white/[0.08] border border-white/10 bg-[#0e0e12]">
          {skillCategories.map((cat) => (
            <div key={cat.id} className="grid gap-2 p-4 sm:grid-cols-12 sm:items-center">
              <dt className="font-mono text-xs font-medium text-zinc-100 sm:col-span-3" style={{ color: cat.accent }}>
                {cat.label}
              </dt>
              <dd className="text-xs leading-relaxed text-zinc-300 sm:col-span-9">
                {cat.items.join(" · ")}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
