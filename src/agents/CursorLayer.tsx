import { useEffect, useRef } from "react";
import { AGENT_LIST, type AgentConfig } from "./agents.config";
import { useAgentEngine } from "./AgentContext";

function AgentCursorItem({ config }: { config: AgentConfig }) {
  const { controller } = useAgentEngine();
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    controller.registerCursorDOM(config.id, rootRef.current, labelRef.current, statusRef.current);
    return () => {
      controller.registerCursorDOM(config.id, null, null, null);
    };
  }, [controller, config.id]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-40 will-change-transform transition-opacity duration-300"
      style={{ opacity: 0 }}
    >
      {/* Offset by SVG tip coordinate (2.5, 2) so translate3d(x, y, 0) puts the arrow tip dead-on target points */}
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        className="-ml-[2.5px] -mt-[2px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
      >
        <path
          d="M2.5 2L15 7.2L9.2 9.4L7 15.2L2.5 2Z"
          fill={config.color}
          stroke="#0a0a0c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      <div
        ref={labelRef}
        className="ml-3 -mt-1 flex items-center gap-1.5 border border-white/15 bg-[#111115]/95 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-zinc-200 backdrop-blur-sm whitespace-nowrap transition-transform duration-150"
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: config.color }}
        />
        <span>{config.name}</span>
        <span ref={statusRef} className="text-[8px] text-zinc-400" />
      </div>
    </div>
  );
}

export function CursorLayer() {
  const { cursorsEnabled } = useAgentEngine();
  if (!cursorsEnabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {AGENT_LIST.map((agent) => (
        <AgentCursorItem key={agent.id} config={agent} />
      ))}
    </div>
  );
}