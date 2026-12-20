import { useState } from "react";
import type { PipelineNode } from "../../data/projects";

interface PipelineDiagramProps {
  id: string;
  nodes: PipelineNode[];
  accent: string;
  isInView: boolean;
  showRouteGraph?: boolean;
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

  return (
    <div id={id} className="border border-white/10 bg-[#0d0d11] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          Interactive Pipeline Diagram
        </span>
        <span className="font-mono text-[10px] text-zinc-500">
          Click or focus a node
        </span>
      </div>

      {/* Horizontal scrollable pipeline on small screens */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[600px] items-center">
          {nodes.map((node, idx) => {
            const isSelected = node.id === activeNode?.id;
            return (
              <div key={node.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  onFocus={() => setSelectedId(node.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[68px] w-full flex-col justify-between border px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? "bg-[#15151c] text-white"
                      : "border-white/10 bg-[#111115] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                  style={isSelected ? { borderColor: accent } : undefined}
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
                    />
                    {isInView ? (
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
                    <path d="M19 3L23 6L19 9" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected node detail */}
      {activeNode ? (
        <div className="mt-3 border-t border-white/[0.08] pt-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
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
            <path d="M 35 45 Q 120 12 210 22" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
            <path d="M 210 22 Q 300 28 385 45" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
            <path d="M 35 45 Q 140 82 280 72" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />
            <path d="M 280 72 L 385 45" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" strokeDasharray="3 3" />

            {/* Highlighted best path */}
            <path
              d="M 35 45 L 145 45 L 265 45 L 385 45"
              stroke={accent}
              strokeWidth="2"
              fill="none"
            />

            {/* Nodes */}
            <circle cx="35" cy="45" r="5" fill="#f4f4f5" />
            <circle cx="145" cy="45" r="4" fill={accent} />
            <circle cx="265" cy="45" r="4" fill={accent} />
            <circle cx="385" cy="45" r="5" fill="#f4f4f5" />
            <circle cx="210" cy="22" r="3" fill="#52525b" />
            <circle cx="280" cy="72" r="3" fill="#52525b" />

            {/* Labels */}
            <text x="35" y="64" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="JetBrains Mono, monospace">SRC</text>
            <text x="145" y="34" textAnchor="middle" fill={accent} fontSize="8" fontFamily="JetBrains Mono, monospace">HUB A (valid)</text>
            <text x="265" y="34" textAnchor="middle" fill={accent} fontSize="8" fontFamily="JetBrains Mono, monospace">HUB B (valid)</text>
            <text x="385" y="64" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="JetBrains Mono, monospace">DST</text>
          </svg>
        </div>
      ) : null}
    </div>
  );
}
