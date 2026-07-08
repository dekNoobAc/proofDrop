"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import {
  useClaim,
  useGetClaimAmount,
} from "@tokenops/sdk/fhe-airdrop/react"
import { useUserDecrypt, type DecryptResult } from "@zama-fhe/react-sdk"
import { RevealAmount } from "@/components/shared/RevealAmount"
import type { Hex } from "viem"

interface ClaimPortalProps {
  airdropAddress: `0x${string}`
  claimPayload?: {
    encryptedInput: { handle: `0x${string}`; inputProof: `0x${string}` }
    signature: `0x${string}`
  }
}

export function ClaimPortal({ airdropAddress, claimPayload }: ClaimPortalProps) {
  const { address } = useAccount()
  const queryClient = useQueryClient()

  const claim = useClaim({ address: airdropAddress })
  const getClaimAmount = useGetClaimAmount({ address: airdropAddress })
  const [revealHandle, setRevealHandle] = useState<Hex | null>(null)
  const decrypted = useUserDecrypt(
    { handles: revealHandle ? [{ handle: revealHandle, contractAddress: airdropAddress }] : [] },
    { enabled: Boolean(revealHandle), retry: false, staleTime: Infinity },
  )

  const [handle, setHandle] = useState("")
  const [inputProof, setInputProof] = useState("")
  const [signature, setSignature] = useState("")
  const [claimed, setClaimed] = useState(false)

  const payload = claimPayload || (
    handle && inputProof && signature
      ? {
          encryptedInput: {
            handle: handle as `0x${string}`,
            inputProof: inputProof as `0x${string}`,
          },
          signature: signature as `0x${string}`,
        }
      : null
  )

  const handleClaim = () => {
    if (!payload) return
    claim.mutate(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-airdrop"] })
        setClaimed(true)
      },
    })
  }

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to claim your airdrop.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Claim form */}
      {!claimed ? (
        <div className="card p-6">
          <h3 className="section-title mb-1">Claim Your Airdrop</h3>
          <p className="section-subtitle mb-4">
            Enter the claim payload provided by the operator, then claim your
            encrypted allocation.
          </p>

          {!claimPayload && (
            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Encrypted Handle (bytes32)
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="input font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Input Proof (bytes)
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={inputProof}
                  onChange={(e) => setInputProof(e.target.value)}
                  className="input font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Admin Signature (bytes)
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  className="input font-mono text-xs"
                />
              </div>
            </div>
          )}

          {claimPayload && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-950/20 border border-emerald-600/30">
              <p className="text-emerald-400 text-sm font-medium">
                ✅ Claim payload received from operator
              </p>
            </div>
          )}

          {claim.error && (
            <div className="px-4 py-3 rounded-xl bg-red-950/30 border border-red-800/50 mb-4">
              <p className="text-red-400 text-sm">{String(claim.error)}</p>
            </div>
          )}

          <button
            onClick={handleClaim}
            disabled={claim.isPending || !payload}
            className="btn-primary w-full py-3"
          >
            {claim.isPending ? "Claiming..." : "Claim Tokens"}
          </button>
        </div>
      ) : (
        <div className="card p-6 border-emerald-600/30 bg-emerald-950/10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🎉</span>
            <div>
              <h3 className="section-title">Tokens Claimed!</h3>
              <p className="section-subtitle">
                Your confidential allocation has been transferred.
              </p>
            </div>
          </div>

          {/* Reveal amount */}
          {claimed && (
            <RevealAmount
              label="Your airdrop amount is encrypted on-chain"
              onReveal={async () => {
                if (!claimPayload) throw new Error("Claim payload required")
                const result = await getClaimAmount.mutateAsync({
                  encryptedInput: claimPayload.encryptedInput,
                  signature: claimPayload.signature,
                })
                setRevealHandle(result.handle as Hex)
                await new Promise<void>((r) => setTimeout(r, 3000))
                const val = decrypted.data?.[result.handle as Hex]
                if (typeof val === "bigint") return val
                if (typeof val === "number") return BigInt(val)
                return 0n
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}
