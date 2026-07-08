"use client"

import { useReadContract } from "wagmi"
import { PROOF_GATE_ABI, PROOF_GATE_ADDRESS, type ProofData } from "@/lib/contracts"
import {
  PROOF_TYPE_LABELS,
  DISTRIBUTION_TYPE_LABELS,
  formatDate,
  formatAmount,
  truncateAddress,
  truncateBytes32,
} from "@/lib/utils"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ShareButton } from "./ShareButton"

interface ProofCardProps {
  proofId: `0x${string}`
}

export function ProofCard({ proofId }: ProofCardProps) {
  const { data: proof, isLoading } = useReadContract({
    address: PROOF_GATE_ADDRESS,
    abi: PROOF_GATE_ABI,
    functionName: "getProof",
    args: [proofId],
  }) as { data: ProofData | undefined; isLoading: boolean }

  if (isLoading) {
    return (
      <div className="card p-5 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-1/3 mb-3" />
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
      </div>
    )
  }

  if (!proof) {
    return (
      <div className="card p-5">
        <p className="text-zinc-500 text-sm">Proof not found</p>
      </div>
    )
  }

  const now = BigInt(Math.floor(Date.now() / 1000))
  const isValid = proof.valid && proof.expiresAt > now
  const proofTypeName = PROOF_TYPE_LABELS[proof.proofType] || "Unknown"
  const verifyUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/proof/${proofId}`

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-white">{proofTypeName} Proof</span>
            <StatusBadge status={isValid ? "valid" : "invalid"} />
          </div>
          <p className="font-mono text-xs text-zinc-500">{truncateBytes32(proofId, 8)}</p>
        </div>
        <ShareButton url={verifyUrl} proofId={proofId} />
      </div>

      {/* Proof details */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
          <p className="text-zinc-500 mb-0.5">Type</p>
          <p className="text-zinc-200 font-medium">{proofTypeName}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
          <p className="text-zinc-500 mb-0.5">Expires</p>
          <p className="text-zinc-200 font-medium">{formatDate(proof.expiresAt)}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
          <p className="text-zinc-500 mb-0.5">Holder</p>
          <p className="text-zinc-200 font-medium font-mono">{truncateAddress(proof.holder)}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
          <p className="text-zinc-500 mb-0.5">Issued</p>
          <p className="text-zinc-200 font-medium">{formatDate(proof.issuedAt)}</p>
        </div>
      </div>

      {/* Type-specific data */}
      {proof.proofType === 0 && proof.threshold > 0n && (
        <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-600/30">
          <p className="text-xs text-zinc-400 mb-1">Minimum threshold verified:</p>
          <p className="text-emerald-400 font-semibold">
            ≥ {formatAmount(proof.threshold)}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Exact amount: [CONFIDENTIAL]</p>
        </div>
      )}

      {proof.proofType === 1 && (
        <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-600/30">
          <p className="text-xs text-zinc-400 mb-1">Range verified:</p>
          <p className="text-blue-400 font-semibold">
            {formatAmount(proof.rangeMin)} — {formatAmount(proof.rangeMax)}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Exact amount: [CONFIDENTIAL]</p>
        </div>
      )}

      {proof.proofType === 2 && proof.source !== "0x0000000000000000000000000000000000000000" && (
        <div className="p-3 rounded-xl bg-violet-950/20 border border-violet-600/30">
          <p className="text-xs text-zinc-400 mb-1">Source verified:</p>
          <p className="text-violet-400 font-semibold font-mono text-sm">
            {truncateAddress(proof.source)}
          </p>
        </div>
      )}

      {proof.proofType === 3 && proof.verifier !== "0x0000000000000000000000000000000000000000" && (
        <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-600/30">
          <p className="text-xs text-zinc-400 mb-1">Exact proof — verifier:</p>
          <p className="text-amber-400 font-semibold font-mono text-sm">
            {truncateAddress(proof.verifier)}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">
            Only the verifier can decrypt the exact amount
          </p>
        </div>
      )}

      {/* Shareable link */}
      <div className="pt-2 border-t border-zinc-800">
        <p className="text-xs text-zinc-500">
          Share this link to let anyone verify this proof:
        </p>
        <code className="block text-xs text-violet-400 mt-1 truncate">{verifyUrl}</code>
      </div>
    </div>
  )
}
