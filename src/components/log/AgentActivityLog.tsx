import { useState } from "react";
import { ChevronDown, ChevronUp, Terminal } from "lucide-react";
import { AGENTS } from "../../agents/agents.config";
import { useAgentTelemetry } from "../../agents/AgentContext";

export function AgentActivityLog() {
  const { logs, activeSection, activeCount } = useAgentTelemetry();
  const [open, setOpen] = useState(false);

  return (
    <aside
      aria-label="Agent activity log"
      className="fixed bottom-4 right-4 z-40 hidden w-72 border border-white/12 bg-[#0e0e12]/90 backdrop-blur-md md:block"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2 font-mono text-[11px] text-zinc-300 transition-colors hover:text-white"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[#3b82f6]" aria-hidden="true" />
          <span className="uppercase tracking-wider">{activeSection}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-zinc-400">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                activeCount > 0 ? "bg-[#22c55e] animate-pulse" : "bg-zinc-500"
              }`}
              aria-hidden="true"
            />
            {activeCount > 0 ? `${activeCount} active` : "agents: 5 idle"}
          </span>
          {open ? (
            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          )}
        </span>
      </button>

      {open ? (
        <div className="max-h-44 overflow-y-auto border-t border-white/10 p-2 font-mono text-[10px] leading-relaxed">
          {logs.length === 0 ? (
            <div className="text-zinc-500">Waiting for workspace events...</div>
          ) : (
            logs.slice(-8).map((entry) => {
              const cfg = AGENTS[entry.agent];
              return (
                <div key={entry.id} className="flex gap-1.5 py-0.5">
                  <span className="shrink-0 text-zinc-600">{entry.timestamp}</span>
                  <span className="shrink-0 font-medium" style={{ color: cfg.color }}>
                    [{cfg.name}]
                  </span>
                  <span className="truncate text-zinc-300">{entry.message}</span>
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </aside>
  );
}