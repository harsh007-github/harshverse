import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Copy, RotateCcw, Search, X } from "lucide-react";
import { links } from "../../data/links";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onReplayHero: () => void;
}

export function CommandPalette({ open, onClose, onReplayHero }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const focusTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const jump = (id: string) => {
      onClose();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };
    const copyEmail = async () => {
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
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setCopied(false);
        onClose();
      }, 700);
    };

    return [
      { id: "hero", label: "Hero", group: "Navigate", hint: "#hero", action: () => jump("hero") },
      { id: "about", label: "About", group: "Navigate", hint: "#about", action: () => jump("about") },
      { id: "education", label: "Education", group: "Navigate", hint: "#education", action: () => jump("education") },
      { id: "skills", label: "Technical Skills", group: "Navigate", hint: "#skills", action: () => jump("skills") },
      { id: "projects", label: "Projects", group: "Navigate", hint: "#projects", action: () => jump("projects") },
      { id: "achievements", label: "Competitive Programming", group: "Navigate", hint: "#achievements", action: () => jump("achievements") },
      { id: "leadership", label: "Leadership & Sports", group: "Navigate", hint: "#leadership", action: () => jump("leadership") },
      { id: "contact", label: "Contact", group: "Navigate", hint: "#contact", action: () => jump("contact") },
      {
        id: "copy-email",
        label: copied ? "Email copied!" : `Copy email (${links.email})`,
        group: "Actions",
        hint: "Clipboard",
        action: () => void copyEmail(),
      },
      {
        id: "replay-hero",
        label: "Replay hero agent build",
        group: "Actions",
        hint: "Animation",
        action: () => {
          onClose();
          onReplayHero();
        },
      },
    ];
  }, [copied, onClose, onReplayHero]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        inputRef.current?.focus();
      }, 20);
    } else if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
      setCopied(false);
    }

    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
      } else if (e.key === "Enter") {
        e.preventDefault();
        filtered[activeIndex]?.action();
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'input, button, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg border border-white/15 bg-[#111115] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
          <Search className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to section or run an action..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            aria-label="Search commands"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-100"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-72 overflow-y-auto py-1.5" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-xs text-zinc-500 font-mono">
              No matching commands
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={item.action}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors ${
                      isSelected ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.id === "copy-email" ? (
                        copied ? (
                          <Check className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                        )
                      ) : item.id === "replay-hero" ? (
                        <RotateCcw className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    {item.hint ? (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        {item.hint}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-white/10 px-3 py-1.5 font-mono text-[10px] text-zinc-500">
          <span>↑↓ navigate · enter select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}