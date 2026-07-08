"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import {
  useSignClaimAuthorization,
  encryptUint64,
} from "@tokenops/sdk/fhe-airdrop/react"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { CSVUploader, type CSVRecipient } from "@/components/shared/CSVUploader"
import { truncateAddress, formatAmount } from "@/lib/utils"

interface SignedClaim {
  recipient: `0x${string}`
  amount: bigint
  encryptedInput: { handle: `0x${string}`; inputProof: `0x${string}` }
  signature: `0x${string}`
  label?: string
}

interface SignRecipientsProps {
  airdropAddress: `0x${string}`
  onSigned?: (claims: SignedClaim[]) => void
}

export function SignRecipients({ airdropAddress, onSigned }: SignRecipientsProps) {
  const { address } = useAccount()
  const zamaSDK = useZamaSDK()
  const signAuth = useSignClaimAuthorization()

  const [recipients, setRecipients] = useState<CSVRecipient[]>([])
  const [signedClaims, setSignedClaims] = useState<SignedClaim[]>([])
  const [progress, setProgress] = useState(0)
  const [isSigning, setIsSigning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignAll = async () => {
    if (!address || recipients.length === 0) return
    setIsSigning(true)
    setError(null)
    const claims: SignedClaim[] = []

    for (let i = 0; i < recipients.length; i++) {
      const r = recipients[i]
      try {
        // Encrypt amount bound to this specific recipient
        const encrypted = await encryptUint64({
          encryptor: zamaSDK.relayer,
          contractAddress: airdropAddress,
          userAddress: r.address,
          value: r.amount,
        })

        // Sign EIP-712 authorization
        const result = await signAuth.mutateAsync({
          airdropAddress,
          recipient: r.address,
          encryptedAmountHandle: encrypted.handle,
        })

        claims.push({
          recipient: r.address,
          amount: r.amount,
          encryptedInput: encrypted,
          signature: result as `0x${string}`,
          label: r.label,
        })
        setProgress(i + 1)
      } catch (err) {
        setError(
          `Failed at recipient ${i + 1} (${truncateAddress(r.address)}): ${err instanceof Error ? err.message : String(err)}`
        )
        break
      }
    }

    setSignedClaims(claims)
    setIsSigning(false)
    if (claims.length === recipients.length) {
      onSigned?.(claims)
    }
  }

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to sign claims.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h3 className="section-title mb-1">Sign Claim Authorizations</h3>
        <p className="section-subtitle mb-4">
          Each recipient gets an EIP-712 signed payload with their encrypted amount.
          Amounts are encrypted bound to each recipient address — only they can claim.
        </p>

        <div className="mb-4">
          <p className="text-xs text-zinc-500 font-mono break-all">
            Airdrop: {airdropAddress}
          </p>
        </div>

        <CSVUploader
          onParsed={setRecipients}
          disabled={isSigning}
        />

        {recipients.length > 0 && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-zinc-300">
              {recipients.length} recipients loaded
            </p>

            {/* Progress bar */}
            {isSigning && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Signing {progress}/{recipients.length}</span>
                  <span>{Math.round((progress / recipients.length) * 100)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${(progress / recipients.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-950/30 border border-red-800/50">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {signedClaims.length === recipients.length && signedClaims.length > 0 ? (
              <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-600/30">
                <p className="text-emerald-400 text-sm font-medium">
                  ✅ All {signedClaims.length} claims signed!
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Deliver each payload to the corresponding recipient.
                </p>
              </div>
            ) : (
              <button
                onClick={handleSignAll}
                disabled={isSigning || recipients.length === 0}
                className="btn-primary"
              >
                {isSigning
                  ? `Signing ${progress}/${recipients.length}...`
                  : `Sign ${recipients.length} Claims`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Signed claims table */}
      {signedClaims.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800">
            <h3 className="text-sm font-semibold text-white">
              Signed Claims ({signedClaims.length})
            </h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-900/40">
              <tr>
                <th className="text-left px-4 py-3 text-zinc-400 font-medium">Recipient</th>
                <th className="text-left px-4 py-3 text-zinc-400 font-medium">Amount</th>
                <th className="text-left px-4 py-3 text-zinc-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {signedClaims.map((c, i) => (
                <tr key={i} className="hover:bg-zinc-800/20">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-mono text-xs text-zinc-300">
                        {truncateAddress(c.recipient)}
                      </span>
                      {c.label && (
                        <span className="text-xs text-zinc-500">{c.label}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    {formatAmount(c.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Signed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
