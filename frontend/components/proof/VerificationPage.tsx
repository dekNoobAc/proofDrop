"use client"

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { PROOF_GATE_ABI, PROOF_GATE_ADDRESS, type ProofData } from "@/lib/contracts"
import {
  PROOF_TYPE_LABELS,
  formatDate,
  formatAmount,
  truncateAddress,
  truncateBytes32,
} from "@/lib/utils"
import { StatusBadge } from "@/components/shared/StatusBadge"

interface VerificationPageProps {
  proofId: `0x${string}`
}

export function VerificationPage({ proofId }: VerificationPageProps) {
  const { data: proof, isLoading } = useReadContract({
    address: PROOF_GATE_ADDRESS,
    abi: PROOF_GATE_ABI,
    functionName: "getProof",
    args: [proofId],
  }) as { data: ProofData | undefined; isLoading: boolean }

  const { writeContract, data: verifyHash, isPending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: verifyHash })

  const handleVerifyOnChain = () => {
    writeContract({
      address: PROOF_GATE_ADDRESS,
      abi: PROOF_GATE_ABI,
      functionName: "verifyProof",
      args: [proofId],
    })
  }

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 animate-pulse space-y-4">
          <div className="h-5 bg-zinc-800 rounded w-1/3" />
          <div className="h-4 bg-zinc-800 rounded w-2/3" />
          <div className="h-20 bg-zinc-800 rounded" />
        </div>
      </div>
    )
  }

  if (!proof || proof.issuedAt === 0n) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 text-center">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-white mb-2">Proof Not Found</h2>
          <p className="text-zinc-400 text-sm">
            No proof exists for this ID. It may have been created on a different network.
          </p>
          <code className="block text-xs text-zinc-500 mt-3 break-all">{proofId}</code>
        </div>
      </div>
    )
  }

  const now = BigInt(Math.floor(Date.now() / 1000))
  const isValid = proof.valid && proof.expiresAt > now
  const proofTypeName = PROOF_TYPE_LABELS[proof.proofType] || "Unknown"

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Status banner */}
      <div
        className={`
          card p-6 text-center border-2
          ${isValid
            ? "border-emerald-500/40 bg-emerald-950/10"
            : "border-red-500/40 bg-red-950/10"
          }
        `}
      >
        <div className="text-5xl mb-3">
          {isValid ? "✅" : "❌"}
        </div>
        <h2 className="text-2xl font-bold text-white mb-1">
          {isValid ? "Valid Proof" : "Invalid Proof"}
        </h2>
        <p className={`text-sm ${isValid ? "text-emerald-400" : "text-red-400"}`}>
          {isValid
            ? `Verified on Sepolia · Expires ${formatDate(proof.expiresAt)}`
            : proof.expiresAt <= now
            ? "This proof has expired"
            : "This proof has been revoked"
          }
        </p>
      </div>

      {/* Proof details */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{proofTypeName} Proof</h3>
          <StatusBadge status={isValid ? "valid" : "invalid"} />
        </div>

        {/* What the proof states */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          {proof.proofType === 0 && (
            <>
              <p className="text-xs text-zinc-400 mb-1.5">Statement verified:</p>
              <p className="text-lg font-bold text-emerald-400">
                Received ≥ {formatAmount(proof.threshold)}
              </p>
              <p className="text-xs text-zinc-500 mt-1">Exact amount: [CONFIDENTIAL]</p>
            </>
          )}
          {proof.proofType === 1 && (
            <>
              <p className="text-xs text-zinc-400 mb-1.5">Statement verified:</p>
              <p className="text-lg font-bold text-blue-400">
                Received {formatAmount(proof.rangeMin)} — {formatAmount(proof.rangeMax)}
              </p>
              <p className="text-xs text-zinc-500 mt-1">Exact amount: [CONFIDENTIAL]</p>
            </>
          )}
          {proof.proofType === 2 && (
            <>
              <p className="text-xs text-zinc-400 mb-1.5">Statement verified:</p>
              <p className="text-base font-bold text-violet-400">
                Received tokens from:
              </p>
              <p className="font-mono text-sm text-white mt-1">{proof.source}</p>
            </>
          )}
          {proof.proofType === 3 && (
            <>
              <p className="text-xs text-zinc-400 mb-1.5">Statement verified:</p>
              <p className="text-base font-bold text-amber-400">
                Exact amount granted to verifier
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Verifier: {truncateAddress(proof.verifier)}
              </p>
            </>
          )}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-zinc-500 mb-0.5">Holder</p>
            <p className="text-zinc-300 font-mono">{truncateAddress(proof.holder)}</p>
          </div>
          <div>
            <p className="text-zinc-500 mb-0.5">Issued</p>
            <p className="text-zinc-300">{formatDate(proof.issuedAt)}</p>
          </div>
          <div>
            <p className="text-zinc-500 mb-0.5">Proof ID</p>
            <p className="text-zinc-300 font-mono">{truncateBytes32(proofId, 8)}</p>
          </div>
          <div>
            <p className="text-zinc-500 mb-0.5">Chain</p>
            <p className="text-zinc-300">Sepolia (11155111)</p>
          </div>
        </div>
      </div>

      {/* On-chain verify button */}
      <div className="card p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Verify on-chain</p>
          <p className="text-xs text-zinc-500">Send a transaction to record verification</p>
        </div>
        <button
          onClick={handleVerifyOnChain}
          disabled={isPending || isConfirming}
          className="btn-secondary text-xs"
        >
          {isPending || isConfirming ? "Verifying..." : "Verify On-Chain"}
        </button>
      </div>

      {/* Etherscan link */}
      <div className="text-center">
        <a
          href={`https://sepolia.etherscan.io/address/${PROOF_GATE_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          View ProofGate contract on Etherscan ↗
        </a>
      </div>
    </div>
  )
}
