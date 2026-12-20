import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { skillCategories, skillConnections, type SkillCategory } from "../../data/skills";
import { skillsSequence } from "../../sequences/skills";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

interface ConnectionEdge {
  key: string;
  from: string;
  to: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function SkillCard({
  cat,
  isSelected,
  isRelated,
  isDimmed,
  revealed,
  onSelect,
  onClear,
}: {
  cat: SkillCategory;
  isSelected: boolean;
  isRelated: boolean;
  isDimmed: boolean;
  revealed: boolean;
  onSelect: () => void;
  onClear: () => void;
}) {
  const nodeTarget = useBuildTarget<HTMLDivElement>(`skill-node-${cat.id}`);
  const isAgentInspecting = nodeTarget.isActive && nodeTarget.snapshot.action === "select";

  return (
    <div
      ref={nodeTarget.ref}
      id={`skill-node-${cat.id}`}
      data-build-kind="custom"
      tabIndex={0}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onBlur={onClear}
      className={`relative z-10 border bg-[#0e0e12] p-4 transition-[opacity,transform,border-color,box-shadow] duration-250 ${
        isDimmed ? "opacity-45" : "opacity-100"
      }`}
      style={{
        opacity: revealed ? (isDimmed ? 0.45 : 1) : 0.08,
        transform: revealed ? "translateY(0)" : "translateY(8px)",
        borderColor: isAgentInspecting
          ? "#06b6d4"
          : isSelected
          ? cat.accent
          : isRelated
          ? "rgba(255,255,255,0.28)"
          : "rgba(255,255,255,0.09)",
        boxShadow: isAgentInspecting ? "0 0 0 1px rgba(6, 182, 212, 0.35)" : undefined,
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
}

function SkillListRow({
  cat,
  revealed,
}: {
  cat: SkillCategory;
  revealed: boolean;
}) {
  const nodeTarget = useBuildTarget<HTMLDivElement>(`skill-node-${cat.id}`);
  const isAgentInspecting = nodeTarget.isActive && nodeTarget.snapshot.action === "select";

  return (
    <div
      ref={nodeTarget.ref}
      id={`skill-node-${cat.id}`}
      data-build-kind="custom"
      className="grid gap-2 p-4 transition-[opacity,background-color] duration-250 sm:grid-cols-12 sm:items-center"
      style={{
        opacity: revealed ? 1 : 0.12,
        backgroundColor: isAgentInspecting ? "rgba(6, 182, 212, 0.08)" : undefined,
      }}
    >
      <dt
        className="font-mono text-xs font-medium text-zinc-100 sm:col-span-3"
        style={{ color: cat.accent }}
      >
        {cat.label}
      </dt>
      <dd className="text-xs leading-relaxed text-zinc-300 sm:col-span-9">
        {cat.items.join(" · ")}
      </dd>
    </div>
  );
}

export function SkillsSection() {
  const { ref } = useSectionObserver(skillsSequence, 0.2);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"ecosystem" | "list">("ecosystem");
  const [edges, setEdges] = useState<ConnectionEdge[]>([]);
  const [graphSize, setGraphSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const frameTarget = useBuildTarget<HTMLDivElement>("skills-frame");
  const gridTarget = useBuildTarget<HTMLElement>("skills-grid");
  const connTarget = useBuildTarget<HTMLDivElement>("skills-connections");

  const gridElRef = useRef<HTMLElement | null>(null);
  const activeCategory = skillCategories.find((c) => c.id === activeId) ?? null;

  const setGridRef = useCallback(
    (el: HTMLElement | null) => {
      gridElRef.current = el;
      gridTarget.ref(el);
    },
    [gridTarget]
  );

  useLayoutEffect(() => {
    if (viewMode !== "ecosystem") {
      setEdges([]);
      setGraphSize({ w: 0, h: 0 });
      return;
    }

    const container = gridElRef.current;
    if (!container) return;

    const measure = () => {
      const base = container.getBoundingClientRect();
      if (base.width < 520 || base.height <= 0) {
        setEdges([]);
        setGraphSize({ w: 0, h: 0 });
        return;
      }

      const centers = new Map<string, { x: number; y: number }>();
      for (const cat of skillCategories) {
        const node = container.querySelector<HTMLElement>(`#skill-node-${cat.id}`);
        if (!node) continue;
        const r = node.getBoundingClientRect();
        centers.set(cat.id, {
          x: r.left - base.left + r.width * 0.5,
          y: r.top - base.top + r.height * 0.5,
        });
      }

      const nextEdges: ConnectionEdge[] = [];
      for (const [from, to] of skillConnections) {
        const a = centers.get(from);
        const b = centers.get(to);
        if (!a || !b) continue;
        nextEdges.push({
          key: `${from}-${to}`,
          from,
          to,
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
        });
      }

      setGraphSize({ w: base.width, h: base.height });
      setEdges(nextEdges);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [viewMode]);

  const edgeDrawProgress = connTarget.isBuilt ? 1 : connTarget.progress;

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

      <div
        ref={frameTarget.ref}
        id="skills-frame"
        data-build-kind="frame"
        className="border border-white/[0.06] bg-[#0b0b0f]/40 p-3 sm:p-4"
      >
        {viewMode === "ecosystem" ? (
          <div
            ref={setGridRef}
            id="skills-grid"
            data-build-kind="custom"
            className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            onMouseLeave={() => setActiveId(null)}
          >
            {/* Domain dependency graph lines drawn by BACKEND */}
            <div
              ref={connTarget.ref}
              id="skills-connections"
              data-build-kind="stroke"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
            >
              {graphSize.w > 0 && graphSize.h > 0 ? (
                <svg
                  className="h-full w-full"
                  viewBox={`0 0 ${graphSize.w} ${graphSize.h}`}
                  fill="none"
                >
                  {edges.map((edge, idx) => {
                    const isHighlighted =
                      activeCategory !== null &&
                      (edge.from === activeCategory.id || edge.to === activeCategory.id);
                    const segProgress = connTarget.isBuilt
                      ? 1
                      : clamp01(edgeDrawProgress * edges.length - idx * 0.7);

                    return (
                      <line
                        key={edge.key}
                        x1={edge.x1}
                        y1={edge.y1}
                        x2={edge.x2}
                        y2={edge.y2}
                        stroke={
                          isHighlighted
                            ? activeCategory.accent
                            : connTarget.isActive
                            ? "rgba(34, 197, 94, 0.35)"
                            : "rgba(255, 255, 255, 0.14)"
                        }
                        strokeWidth={isHighlighted ? 1.5 : 1}
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={1 - segProgress}
                      />
                    );
                  })}
                </svg>
              ) : null}
            </div>

            {skillCategories.map((cat, idx) => {
              const isSelected = activeId === cat.id;
              const isRelated = activeCategory
                ? activeCategory.related.includes(cat.id)
                : false;
              const isDimmed = activeCategory !== null && !isSelected && !isRelated;
              const revealed = gridTarget.isBuilt || gridTarget.subStep >= idx + 1;

              return (
                <SkillCard
                  key={cat.id}
                  cat={cat}
                  isSelected={isSelected}
                  isRelated={isRelated}
                  isDimmed={isDimmed}
                  revealed={revealed}
                  onSelect={() => setActiveId(cat.id)}
                  onClear={() => setActiveId(null)}
                />
              );
            })}
          </div>
        ) : (
          <dl
            ref={setGridRef}
            id="skills-grid"
            data-build-kind="custom"
            className="divide-y divide-white/[0.08] border border-white/10 bg-[#0e0e12]"
          >
            {skillCategories.map((cat, idx) => (
              <SkillListRow
                key={cat.id}
                cat={cat}
                revealed={gridTarget.isBuilt || gridTarget.subStep >= idx + 1}
              />
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}