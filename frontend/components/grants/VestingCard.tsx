"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import {
  useClaim,
  useGetTotalAllocation,
  useGetClaimableAmount,
  useManagerFeeInfo,
  useDiscloseToParty,
} from "@tokenops/sdk/fhe-vesting/react"
import { useUserDecrypt, type DecryptResult } from "@zama-fhe/react-sdk"
import { RevealAmount } from "@/components/shared/RevealAmount"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatDate, formatAmount, truncateBytes32 } from "@/lib/utils"
import { PROOF_GATE_ADDRESS } from "@/lib/contracts"
import type { Hex } from "viem"

interface VestingCardProps {
  managerAddress: `0x${string}`
  vestingId: `0x${string}`
  startTimestamp: number
  endTimestamp: number
  cliffSeconds: number
  isRevocable: boolean
  recipientLabel?: string
}

export function VestingCard({
  managerAddress,
  vestingId,
  startTimestamp,
  endTimestamp,
  cliffSeconds,
  isRevocable,
  recipientLabel,
}: VestingCardProps) {
  const { address } = useAccount()
  const queryClient = useQueryClient()

  const { data: feeInfo } = useManagerFeeInfo({ address: managerAddress })
  const getTotalAllocation = useGetTotalAllocation({ address: managerAddress })
  const getClaimable = useGetClaimableAmount({ address: managerAddress })
  const claim = useClaim({ address: managerAddress })
  const disclose = useDiscloseToParty({ address: managerAddress })
  const [revealHandle, setRevealHandle] = useState<Hex | null>(null)
  const decrypted = useUserDecrypt(
    { handles: revealHandle ? [{ handle: revealHandle, contractAddress: managerAddress }] : [] },
    { enabled: Boolean(revealHandle), retry: false, staleTime: Infinity },
  )

  const [showReveal, setShowReveal] = useState(false)
  const [disclosedToProofGate, setDisclosedToProofGate] = useState(false)

  const now = Date.now() / 1000
  const hasStarted = now > startTimestamp
  const cliffEnd = startTimestamp + cliffSeconds
  const pastCliff = now > cliffEnd
  const isExpired = now > endTimestamp

  const getStatus = () => {
    if (isExpired) return "expired"
    if (!hasStarted) return "pending"
    return "active"
  }

  const handleClaim = () => {
    const feeTyped = feeInfo as any
    const claimArgs = feeTyped?.feeType === 0
      ? { vestingId, feeType: 0 as const, value: (feeTyped.fee ?? 0n) as bigint }
      : { vestingId, feeType: 1 as const }
    claim.mutate(
      claimArgs,
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-vesting"] })
        },
      }
    )
  }

  const handleDiscloseToProofGate = () => {
    disclose.mutate(
      { vestingId, party: PROOF_GATE_ADDRESS, disclosureType: 0 as const },
      {
        onSuccess: () => {
          setDisclosedToProofGate(true)
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-vesting"] })
        },
      }
    )
  }

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          {recipientLabel && (
            <p className="text-sm font-medium text-white mb-0.5">{recipientLabel}</p>
          )}
          <p className="font-mono text-xs text-zinc-500">{truncateBytes32(vestingId)}</p>
        </div>
        <StatusBadge status={getStatus()} />
      </div>

      {/* Timeline */}
      <div className="space-y-1.5 text-xs text-zinc-400">
        <div className="flex justify-between">
          <span>Start</span>
          <span className="text-zinc-300">{formatDate(startTimestamp)}</span>
        </div>
        {cliffSeconds > 0 && (
          <div className="flex justify-between">
            <span>Cliff</span>
            <span className={pastCliff ? "text-emerald-400" : "text-zinc-300"}>
              {formatDate(cliffEnd)} {pastCliff ? "✓" : ""}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span>End</span>
          <span className="text-zinc-300">{formatDate(endTimestamp)}</span>
        </div>
      </div>

      {/* Vesting progress bar */}
      {hasStarted && (
        <div>
          <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-violet-500 transition-all"
              style={{
                width: `${Math.min(
                  100,
                  ((now - startTimestamp) / (endTimestamp - startTimestamp)) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {Math.round(
              ((now - startTimestamp) / (endTimestamp - startTimestamp)) * 100
            )}% elapsed
          </p>
        </div>
      )}

      {/* Allocation reveal */}
      {!showReveal ? (
        <button
          onClick={() => setShowReveal(true)}
          className="w-full py-2.5 rounded-xl border border-zinc-700 text-xs text-zinc-400 hover:text-white hover:border-zinc-500 transition-all"
        >
          🔒 Reveal My Allocation
        </button>
      ) : (
        <RevealAmount
          label="Your grant amount is encrypted"
          onReveal={async () => {
            const result = await getTotalAllocation.mutateAsync({ vestingId })
            setRevealHandle(result.handle as Hex)
            await new Promise<void>((r) => setTimeout(r, 3000))
            const val = decrypted.data?.[result.handle as Hex]
            if (typeof val === "bigint") return val
            if (typeof val === "number") return BigInt(val)
            return 0n
          }}
        />
      )}

      {/* Claimable amount */}
      <div className="flex items-center justify-between py-2 border-t border-zinc-800">
        <div>
          <p className="text-xs text-zinc-400">Claim vested tokens</p>
        </div>
        <button
          onClick={handleClaim}
          disabled={claim.isPending}
          className="btn-primary text-xs py-2 px-4"
        >
          {claim.isPending ? "Claiming..." : "Claim"}
        </button>
      </div>

      {/* ProofGate disclosure */}
      <div className="pt-2 border-t border-zinc-800">
        {disclosedToProofGate ? (
          <p className="text-xs text-emerald-400">
            ✅ ProofGate has ACL access — you can now generate proofs
          </p>
        ) : (
          <button
            onClick={handleDiscloseToProofGate}
            disabled={disclose.isPending}
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors disabled:opacity-50"
          >
            {disclose.isPending ? "Granting ACL..." : "Enable Proof Generation →"}
          </button>
        )}
      </div>

      {isRevocable && (
        <p className="text-xs text-amber-500/70">⚠ This grant is revocable by the operator</p>
      )}
    </div>
  )
}
