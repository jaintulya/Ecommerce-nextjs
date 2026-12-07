"use client";

import { useState } from "react";

interface ProductAccordionProps {
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export default function ProductAccordion({
  title,
  badge,
  defaultOpen = false,
  children,
}: ProductAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden shadow-xs transition-all">
      {/* Interactive Client Component Header Toggle (Requirement 7) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 flex items-center justify-between text-left hover:bg-zinc-50 transition cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-zinc-950">{title}</span>
          {badge && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
              {badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 font-mono">
            {isOpen ? "Collapse" : "Expand"}
          </span>
          <span
            className={`text-xs text-zinc-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            ▼
          </span>
        </div>
      </button>

      {/* Server-Rendered Content Slot passed through `children` */}
      {isOpen && (
        <div className="p-5 pt-0 border-t border-zinc-100 bg-zinc-50/50">
          <div className="pt-4 text-xs text-zinc-700 leading-relaxed">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
