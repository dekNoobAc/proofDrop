"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

export type ProofTypeKey = "minimum" | "range" | "source" | "exact"

interface ProofOption {
  key: ProofTypeKey
  label: string
  description: string
  example: string
  icon: string
  needsHandle: boolean
  needsVerifier: boolean
  fields: Array<"threshold" | "rangeMin" | "rangeMax" | "source" | "verifier">
}

const PROOF_OPTIONS: ProofOption[] = [
  {
    key: "minimum",
    label: "Minimum Proof",
    description: "Prove you received at least a threshold amount",
    example: '"I received ≥ $5,000 from CompanyX DAO"',
    icon: "📊",
    needsHandle: true,
    needsVerifier: false,
    fields: ["threshold"],
  },
  {
    key: "range",
    label: "Range Proof",
    description: "Prove your amount falls within a confidential range",
    example: '"I received between $10k–$50k"',
    icon: "📈",
    needsHandle: true,
    needsVerifier: false,
    fields: ["rangeMin", "rangeMax"],
  },
  {
    key: "source",
    label: "Source Proof",
    description: "Prove you received tokens from a specific address/DAO",
    example: '"I received tokens from CompanyX DAO"',
    icon: "🏷️",
    needsHandle: false,
    needsVerifier: false,
    fields: ["source"],
  },
  {
    key: "exact",
    label: "Exact Proof",
    description: "Re-encrypt your exact amount to a specific verifier only",
    example: '"Here is my exact salary — only you can see it"',
    icon: "🔐",
    needsHandle: true,
    needsVerifier: true,
    fields: ["verifier"],
  },
]

interface ProofTypeSelectorProps {
  selected: ProofTypeKey | null
  onSelect: (type: ProofTypeKey) => void
}

export function ProofTypeSelector({ selected, onSelect }: ProofTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="section-title">Choose Proof Type</h3>
      <p className="section-subtitle">
        Select how much to reveal. None of these expose your exact amount to the public.
      </p>
      <div className="grid gap-3">
        {PROOF_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onSelect(opt.key)}
            className={cn(
              "p-4 rounded-xl border text-left transition-all",
              selected === opt.key
                ? "border-violet-500 bg-violet-500/10"
                : "border-zinc-700 bg-zinc-900/60 hover:border-zinc-500"
            )}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl mt-0.5">{opt.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p
                    className={cn(
                      "font-semibold text-sm",
                      selected === opt.key ? "text-violet-300" : "text-white"
                    )}
                  >
                    {opt.label}
                  </p>
                  {selected === opt.key && (
                    <span className="text-xs bg-violet-600 px-2 py-0.5 rounded-full text-white">
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mb-1">{opt.description}</p>
                <p className="text-xs text-zinc-500 italic">{opt.example}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export { PROOF_OPTIONS }
