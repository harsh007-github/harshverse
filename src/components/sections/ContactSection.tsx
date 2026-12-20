import { useState } from "react";
import { Check, Code2, Copy, Github, Linkedin, Mail } from "lucide-react";
import { links } from "../../data/links";
import { profile } from "../../data/profile";
import { AGENT_LIST } from "../../agents/agents.config";
import { contactSequence } from "../../sequences/contact";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

export function ContactSection() {
  const { ref } = useSectionObserver(contactSequence, 0.25);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = links.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="contact-heading"
      className="mx-auto max-w-5xl px-4 pt-20 pb-24 sm:px-6 lg:px-8"
    >
      <div id="contact-heading">
        <SectionHeader
          index="07"
          label="Contact"
          title="Let's Connect"
          agent="reviewer"
        />
      </div>

      <div
        id="contact-card"
        className="border border-white/12 bg-[#0e0e12] p-6 sm:p-8 md:p-10"
      >
        <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          Open to software engineering, AI/backend development, and technical collaboration opportunities. Reach out directly via email or connect on the platforms below.
        </p>

        <div id="contact-links" className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${links.email}`}
            className="inline-flex items-center gap-2 border border-[#3b82f6] bg-[#3b82f6]/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3b82f6]/25"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{links.email}</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
            aria-live="polite"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#22c55e]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy email</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
          <a
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={links.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LeetCode</span>
          </a>
        </div>
      </div>

      {/* Finale agent sign-off & closing signature */}
      <footer className="mt-16 border-t border-white/[0.08] pt-10 text-center">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          {AGENT_LIST.map((agent) => (
            <span
              key={agent.id}
              className="inline-flex items-center gap-1.5 border border-white/10 bg-[#111115] px-2 py-0.5 font-mono text-[10px] text-zinc-400"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: agent.color }}
                aria-hidden="true"
              />
              <span>{agent.name}</span>
              <span className="text-zinc-600">✓</span>
            </span>
          ))}
        </div>

        <p
          id="closing-signature"
          className="text-2xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl"
        >
          {profile.closingLine}
        </p>

        <p className="mt-6 font-mono text-xs text-zinc-500">
          {profile.name} · {profile.location}
        </p>
      </footer>
    </section>
  );
}
