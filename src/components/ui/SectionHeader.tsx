import { AGENTS, type AgentId } from "../../agents/agents.config";

interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  agent: AgentId;
  description?: string;
}

export function SectionHeader({ index, label, title, agent, description }: SectionHeaderProps) {
  const agentCfg = AGENTS[agent];
  return (
    <div className="mb-10 flex flex-col gap-3 border-b border-white/[0.08] pb-6 md:mb-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 font-mono text-xs tracking-wider text-zinc-400">
          <span className="text-zinc-500">{index}</span>
          <span className="h-px w-5 bg-white/20" aria-hidden="true" />
          <span className="uppercase">{label}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 border border-white/10 bg-[#111115] px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-300">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: agentCfg.color }}
            aria-hidden="true"
          />
          <span>{agentCfg.name}</span>
        </div>
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl md:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
