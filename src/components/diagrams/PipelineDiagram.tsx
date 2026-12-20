import { useState } from "react";
import type { PipelineNode } from "../../data/projects";
import { useBuildTarget } from "../../hooks/useBuildTarget";

interface PipelineDiagramProps {
  id: string;
  nodes: PipelineNode[];
  accent: string;
  isInView: boolean;
  showRouteGraph?: boolean;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function PipelineDiagram({
  id,
  nodes,
  accent,
  isInView,
  showRouteGraph = false,
}: PipelineDiagramProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? "");
  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const diagramTarget = useBuildTarget<HTMLDivElement>(id);

  const count = Math.max(1, nodes.length);
  const progress = diagramTarget.isBuilt ? 1 : diagramTarget.progress;
  const routeDrawProgress = diagramTarget.isBuilt ? 1 : clamp01((progress - 0.35) / 0.65);

  return (
    <div
      ref={diagramTarget.ref}
      id={id}
      data-build-kind="custom"
      className="border border-white/10 bg-[#0d0d11] p-4 sm:p-5 transition-colors"
      style={{
        borderColor: diagramTarget.isActive ? `${accent}88` : undefined,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          Interactive Pipeline Diagram
        </span>
        <span className="font-mono text-[10px] text-zinc-500">
          {diagramTarget.isActive ? "Assembling nodes..." : "Click or focus a node"}
        </span>
      </div>

      {/* Horizontal scrollable pipeline on small screens */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[600px] items-center">
          {nodes.map((node, idx) => {
            const isSelected = node.id === activeNode?.id;
            const nodeVisible =
              diagramTarget.isBuilt ||
              diagramTarget.subStep >= idx + 1 ||
              progress >= idx / count + 0.02;
            const edgeProgress = diagramTarget.isBuilt
              ? 1
              : clamp01(progress * count - (idx + 0.35));

            return (
              <div key={node.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  onFocus={() => setSelectedId(node.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[68px] w-full flex-col justify-between border px-2.5 py-2 text-left transition-[opacity,transform,border-color,background-color,color] duration-300 ${
                    isSelected
                      ? "bg-[#15151c] text-white"
                      : "border-white/10 bg-[#111115] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                  style={{
                    borderColor: isSelected ? accent : undefined,
                    opacity: nodeVisible ? 1 : 0.14,
                    transform: nodeVisible ? "translateY(0)" : "translateY(6px)",
                  }}
                >
                  <span
                    className="font-mono text-[9px] tracking-wider"
                    style={{ color: isSelected ? accent : "#71717a" }}
                  >
                    {node.shortLabel}
                  </span>
                  <span className="text-[11px] font-medium leading-tight">
                    {node.label}
                  </span>
                </button>

                {idx < nodes.length - 1 ? (
                  <svg
                    width="24"
                    height="12"
                    viewBox="0 0 24 12"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <line
                      x1="0"
                      y1="6"
                      x2="24"
                      y2="6"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="1"
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={1 - edgeProgress}
                    />
                    {diagramTarget.isActive && edgeProgress > 0 && edgeProgress < 1 ? (
                      <line
                        x1="0"
                        y1="6"
                        x2="24"
                        y2="6"
                        stroke={accent}
                        strokeWidth="1.5"
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={1 - edgeProgress}
                      />
                    ) : null}
                    {isInView && diagramTarget.isBuilt ? (
                      <line
                        x1="0"
                        y1="6"
                        x2="24"
                        y2="6"
                        stroke={accent}
                        strokeWidth="1.5"
                        strokeDasharray="4 20"
                        className="animate-packet"
                      />
                    ) : null}
                    <path
                      d="M19 3L23 6L19 9"
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth="1"
                      style={{
                        opacity: edgeProgress >= 0.85 ? 1 : 0,
                        transition: "opacity 180ms ease-out",
                      }}
                    />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected node detail */}
      {activeNode ? (
        <div
          className="mt-3 border-t border-white/[0.08] pt-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between transition-opacity duration-300"
          style={{ opacity: diagramTarget.isBuilt || progress >= 0.2 ? 1 : 0.25 }}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-medium" style={{ color: accent }}>
                {activeNode.shortLabel} // {activeNode.label}
              </span>
              {activeNode.tech ? (
                <span className="border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
                  {activeNode.tech}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">{activeNode.detail}</p>
          </div>
        </div>
      ) : null}

      {/* Conceptual route graph illustration for RouteWise */}
      {showRouteGraph ? (
        <div className="mt-4 border-t border-white/[0.08] pt-3">
          <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-zinc-500">
            <span>Conceptual Route Graph (Transfer Validation)</span>
            <span>Illustrative only — not live data</span>
          </div>
          <svg
            viewBox="0 0 420 90"
            className="h-20 w-full"
            role="img"
            aria-label="Illustrative route graph showing origin, intermediate hubs, and destination with one highlighted optimal path"
          >
            {/* Alternate edges */}
            <g
              style={{
                opacity: diagramTarget.isBuilt ? 1 : clamp01((progress - 0.25) / 0.5),
              }}
            >
              <path d="M 35 45 Q 120 12 210 22" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
              <path d="M 210 22 Q 300 28 385 45" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
              <path d="M 35 45 Q 140 82 280 72" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
              <path d="M 280 72 L 385 45" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
            </g>

            {/* Highlighted best path drawn progressively by BACKEND */}
            <path
              d="M 35 45 L 145 45 L 265 45 L 385 45"
              stroke={accent}
              strokeWidth="2"
              fill="none"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - routeDrawProgress}
            />

            {/* Nodes */}
            <circle cx="35" cy="45" r="5" fill="#f4f4f5" style={{ opacity: routeDrawProgress >= 0.02 ? 1 : 0.15 }} />
            <circle cx="145" cy="45" r="4" fill={accent} style={{ opacity: routeDrawProgress >= 0.32 ? 1 : 0.15 }} />
            <circle cx="265" cy="45" r="4" fill={accent} style={{ opacity: routeDrawProgress >= 0.65 ? 1 : 0.15 }} />
            <circle cx="385" cy="45" r="5" fill="#f4f4f5" style={{ opacity: routeDrawProgress >= 0.96 ? 1 : 0.15 }} />
            <circle cx="210" cy="22" r="3" fill="#52525b" style={{ opacity: routeDrawProgress >= 0.35 ? 1 : 0.15 }} />
            <circle cx="280" cy="72" r="3" fill="#52525b" style={{ opacity: routeDrawProgress >= 0.55 ? 1 : 0.15 }} />

            {/* Labels */}
            <text x="35" y="64" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="JetBrains Mono, monospace" style={{ opacity: routeDrawProgress >= 0.05 ? 1 : 0 }}>SRC</text>
            <text x="145" y="34" textAnchor="middle" fill={accent} fontSize="8" fontFamily="JetBrains Mono, monospace" style={{ opacity: routeDrawProgress >= 0.32 ? 1 : 0 }}>HUB A (valid)</text>
            <text x="265" y="34" textAnchor="middle" fill={accent} fontSize="8" fontFamily="JetBrains Mono, monospace" style={{ opacity: routeDrawProgress >= 0.65 ? 1 : 0 }}>HUB B (valid)</text>
            <text x="385" y="64" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="JetBrains Mono, monospace" style={{ opacity: routeDrawProgress >= 0.96 ? 1 : 0 }}>DST</text>
          </svg>
        </div>
      ) : null}
    </div>
  );
}