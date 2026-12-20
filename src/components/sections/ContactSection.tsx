import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Github, Linkedin, Mail } from "lucide-react";
import { links } from "../../data/links";
import { profile } from "../../data/profile";
import { AGENT_LIST, type AgentConfig } from "../../agents/agents.config";
import { useAgentEngine } from "../../agents/AgentContext";
import { contactSequence } from "../../sequences/contact";
import { useBuildTarget } from "../../hooks/useBuildTarget";
import { useSectionObserver } from "../../hooks/useSectionObserver";
import { SectionHeader } from "../ui/SectionHeader";

function AgentSignoffPill({ agent }: { agent: AgentConfig }) {
  const { cursorsEnabled } = useAgentEngine();
  const pillTarget = useBuildTarget<HTMLSpanElement>(`signoff-${agent.id}`);

  const isSignedOff =
    agent.id === "reviewer" && cursorsEnabled
      ? pillTarget.isReviewed
      : pillTarget.isBuilt;

  return (
    <span
      ref={pillTarget.ref}
      id={`signoff-${agent.id}`}
      data-build-kind="custom"
      className="inline-flex items-center gap-1.5 border bg-[#111115] px-2 py-0.5 font-mono text-[10px] transition-[border-color,color,opacity] duration-250"
      style={{
        borderColor: isSignedOff
          ? `${agent.color}55`
          : pillTarget.isActive
          ? agent.color
          : "rgba(255,255,255,0.1)",
        color: isSignedOff ? "#e4e4e7" : "#71717a",
        opacity: isSignedOff || pillTarget.isActive ? 1 : 0.65,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full transition-opacity duration-200"
        style={{
          backgroundColor: agent.color,
          opacity: isSignedOff || pillTarget.isActive ? 1 : 0.35,
        }}
        aria-hidden="true"
      />
      <span>{agent.name}</span>
      <span
        className="font-semibold transition-colors duration-200"
        style={{ color: isSignedOff ? agent.color : "#52525b" }}
      >
        {isSignedOff ? "✓" : "·"}
      </span>
    </span>
  );
}

export function ContactSection() {
  const { ref } = useSectionObserver(contactSequence, 0.25);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const cardTarget = useBuildTarget<HTMLDivElement>("contact-card");
  const linksTarget = useBuildTarget<HTMLDivElement>("contact-links");
  const signatureTarget = useBuildTarget<HTMLParagraphElement>("closing-signature");

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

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
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 2000);
  };

  const linkVisible = (stepIndex: number) =>
    linksTarget.isBuilt || linksTarget.subStep >= stepIndex;

  const sigChars = signatureTarget.isBuilt
    ? profile.closingLine.length
    : Math.round(profile.closingLine.length * signatureTarget.progress);
  const visibleSignature = profile.closingLine.slice(0, sigChars);
  const showSignatureCaret =
    signatureTarget.isActive &&
    !signatureTarget.isBuilt &&
    signatureTarget.snapshot.action === "type";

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
        ref={cardTarget.ref}
        id="contact-card"
        data-build-kind="frame"
        className="border border-white/12 bg-[#0e0e12] p-6 sm:p-8 md:p-10"
      >
        <p
          className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base transition-opacity duration-300"
          style={{
            opacity: cardTarget.isBuilt || cardTarget.progress >= 0.25 ? 1 : 0.25,
          }}
        >
          Open to software engineering, AI/backend development, and technical collaboration opportunities. Reach out directly via email or connect on the platforms below.
        </p>

        <div ref={linksTarget.ref} id="contact-links" data-build-kind="custom">
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${links.email}`}
              className="inline-flex items-center gap-2 border border-[#3b82f6] bg-[#3b82f6]/15 px-5 py-2.5 text-sm font-medium text-white transition-[opacity,transform,background-color] duration-250 hover:bg-[#3b82f6]/25"
              style={{
                opacity: linkVisible(1) ? 1 : 0.1,
                transform: linkVisible(1) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{links.email}</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/30 hover:text-white"
              aria-live="polite"
              style={{
                opacity: linkVisible(2) ? 1 : 0.1,
                transform: linkVisible(2) ? "translateY(0)" : "translateY(6px)",
              }}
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
              className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/25 hover:text-white"
              style={{
                opacity: linkVisible(3) ? 1 : 0.1,
                transform: linkVisible(3) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/25 hover:text-white"
              style={{
                opacity: linkVisible(4) ? 1 : 0.1,
                transform: linkVisible(4) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href={links.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-[opacity,transform,border-color,color] duration-250 hover:border-white/25 hover:text-white"
              style={{
                opacity: linkVisible(5) ? 1 : 0.1,
                transform: linkVisible(5) ? "translateY(0)" : "translateY(6px)",
              }}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LeetCode</span>
            </a>
          </div>
        </div>
      </div>

      {/* Finale agent sign-off & closing signature */}
      <footer className="mt-16 border-t border-white/[0.08] pt-10 text-center">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          {AGENT_LIST.map((agent) => (
            <AgentSignoffPill key={agent.id} agent={agent} />
          ))}
        </div>

        <p
          ref={signatureTarget.ref}
          id="closing-signature"
          data-build-kind="custom"
          data-build-stamp="true"
          aria-label={profile.closingLine}
          className="inline-block text-2xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl"
        >
          <span className="relative inline-block">
            <span className="invisible" aria-hidden="true">
              {profile.closingLine}
            </span>
            <span className="absolute inset-0 text-center" aria-hidden="true">
              {visibleSignature}
              {showSignatureCaret ? <span className="build-caret" /> : null}
            </span>
          </span>
        </p>

        <p className="mt-6 font-mono text-xs text-zinc-500">
          {profile.name} · {profile.location}
        </p>
      </footer>
    </section>
  );
}