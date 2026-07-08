"use client"

import { useState } from "react"
import { useAccount, useChainId, usePublicClient, useWalletClient } from "wagmi"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  useDisperse,
} from "@tokenops/sdk/fhe-disperse/react"
import { erc7984OperatorAbi, setOperator } from "@tokenops/sdk/fhe"
import { getFheDisperseSingletonAddress } from "@tokenops/sdk"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { CSVUploader, type CSVRecipient } from "@/components/shared/CSVUploader"
import { EncryptionLoader } from "@/components/shared/EncryptionLoader"
import { truncateAddress, formatAmount } from "@/lib/utils"
import { CONFIDENTIAL_TOKEN_ADDRESS } from "@/lib/contracts"
import type { Address } from "viem"

interface PayrollFormProps {
  token?: Address
  onSuccess?: (txHash: string) => void
}

type Step = "upload" | "dispersing" | "done"

export function PayrollForm({ token, onSuccess }: PayrollFormProps) {
  const { address } = useAccount()
  const chainId = useChainId()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()
  const zamaSDK = useZamaSDK()

  const tokenAddress = token || CONFIDENTIAL_TOKEN_ADDRESS
  const disperseSingleton = getFheDisperseSingletonAddress(chainId) as Address

  // ── SDK hooks ───────────────────────────────────────────────────────────────
  const disperse = useDisperse({ encryptor: () => zamaSDK.relayer })

  // Check if disperse singleton is already set as operator
  const { data: isDirectApproved, refetch: refetchApproval } = useQuery({
    queryKey: ["disperse-operator", address, tokenAddress, chainId],
    enabled: Boolean(address) && Boolean(tokenAddress) && Boolean(publicClient),
    queryFn: () =>
      publicClient!.readContract({
        address: tokenAddress,
        abi: erc7984OperatorAbi,
        functionName: "isOperator",
        args: [address!, disperseSingleton],
      }),
  })

  // ── Local state ──────────────────────────────────────────────────────────────
  const [recipients, setRecipients] = useState<CSVRecipient[]>([])
  const [step, setStep] = useState<Step>("upload")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [runName, setRunName] = useState("")
  const [approvalPending, setApprovalPending] = useState(false)
  const [approvalError, setApprovalError] = useState<string | null>(null)

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to create a payroll run.</p>
      </div>
    )
  }

  const totalAmount = recipients.reduce((sum, r) => sum + r.amount, 0n)

  // ── Approve direct operator (setOperator on ERC-7984 token) ──────────────────
  const handleApproveOperator = async () => {
    if (!address || !publicClient || !walletClient) return
    setApprovalPending(true)
    setApprovalError(null)
    try {
      await setOperator({
        publicClient,
        walletClient,
        token: tokenAddress,
        spender: disperseSingleton,
        account: address,
      })
      await refetchApproval()
      queryClient.invalidateQueries({ queryKey: ["disperse-operator"] })
    } catch (err) {
      setApprovalError(String(err))
    } finally {
      setApprovalPending(false)
    }
  }

  // ── Step 4: Disperse ─────────────────────────────────────────────────────────
  const handleDisperse = () => {
    setStep("dispersing")
    disperse.mutate(
      {
        token: tokenAddress,
        mode: "direct",
        recipients: recipients.map((r) => r.address),
        amounts: recipients.map((r) => r.amount),
        account: address,
      },
      {
        onSuccess: (data: any) => {
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-disperse"] })
          setTxHash(data.hash || data.transactionHash || "")
          setStep("done")
          onSuccess?.(data.hash || data.transactionHash)
        },
        onError: () => {
          setStep("upload")
        },
      }
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Step 1: Approve Disperse Operator */}
      {!isDirectApproved && (
        <div className="card p-6">
          <h3 className="section-title mb-1">Step 1: Approve Disperse</h3>
          <p className="section-subtitle mb-4">
            One-time setup — authorizes the Disperse singleton as an ERC-7984 operator on your token.
          </p>
          <button
            onClick={handleApproveOperator}
            disabled={approvalPending}
            className="btn-primary"
          >
            {approvalPending ? "Approving..." : "Approve Disperse Operator"}
          </button>
          {approvalError && (
            <p className="text-red-400 text-sm mt-2 break-all">{approvalError}</p>
          )}
        </div>
      )}

      {/* Step 2: Upload CSV + Send */}
      {isDirectApproved && step !== "done" && step !== "dispersing" && (
        <div className="card p-6">
          <h3 className="section-title mb-1">Upload Recipients</h3>
          <p className="section-subtitle mb-4">
            CSV with <code className="font-mono text-xs">address, amount</code> columns.
            Amounts in token units (e.g. 1 = 1 CTTT). Amounts are encrypted via Zama FHE.
          </p>

          <div className="mb-4">
            <label className="block text-sm text-zinc-400 mb-1.5">Payroll Run Name</label>
            <input
              type="text"
              placeholder="Q3 2026 Contractor Payroll"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              className="input"
            />
          </div>

          <CSVUploader
            onParsed={(parsed) => setRecipients(parsed)}
            disabled={disperse.isPending}
          />

          {recipients.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-300 font-medium">{recipients.length} recipients</p>
                <p className="text-sm text-zinc-400">
                  Total: <span className="text-white font-medium">{formatAmount(totalAmount)}</span>
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-900/60">
                    <tr>
                      <th className="text-left px-4 py-2.5 text-zinc-400 font-medium">Address</th>
                      <th className="text-left px-4 py-2.5 text-zinc-400 font-medium">Amount</th>
                      {recipients[0]?.label && (
                        <th className="text-left px-4 py-2.5 text-zinc-400 font-medium">Label</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {recipients.slice(0, 5).map((r, i) => (
                      <tr key={i} className="hover:bg-zinc-800/30">
                        <td className="px-4 py-2.5 font-mono text-xs text-zinc-300">{truncateAddress(r.address)}</td>
                        <td className="px-4 py-2.5 text-zinc-300">{formatAmount(r.amount)}</td>
                        {r.label && <td className="px-4 py-2.5 text-zinc-400 text-xs">{r.label}</td>}
                      </tr>
                    ))}
                    {recipients.length > 5 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-2 text-xs text-zinc-500 text-center">
                          +{recipients.length - 5} more recipients
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-3 pt-2 flex-col">
                <button
                  onClick={handleDisperse}
                  disabled={disperse.isPending || recipients.length === 0}
                  className="btn-primary"
                >
                  {disperse.isPending ? "Encrypting & Sending..." : `Send Payroll (${recipients.length} recipients)`}
                </button>
                {disperse.error && (
                  <p className="text-red-400 text-xs mt-1 break-all">{String(disperse.error)}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dispersing state */}
      {step === "dispersing" && (
        <div className="card">
          <EncryptionLoader message={`Encrypting ${recipients.length} amounts via Zama FHE...`} />
        </div>
      )}

      {/* Done */}
      {step === "done" && txHash && (
        <div className="card p-6 border-emerald-600/30 bg-emerald-950/10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">✅</span>
            <div>
              <h3 className="section-title">Payroll Sent!</h3>
              <p className="section-subtitle">{recipients.length} recipients paid confidentially in one tx</p>
            </div>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs"
          >
            View on Etherscan ↗
          </a>
        </div>
      )}
    </div>
  )
}
