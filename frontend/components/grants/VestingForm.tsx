"use client"

import { useState } from "react"
import { useAccount, useChainId, usePublicClient, useWalletClient } from "wagmi"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  useCreateVesting,
  useManagerFeeInfo,
  FeeType,
} from "@tokenops/sdk/fhe-vesting/react"
import { erc7984OperatorAbi, setOperator } from "@tokenops/sdk/fhe"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { CONFIDENTIAL_TOKEN_ADDRESS } from "@/lib/contracts"
import { CSVUploader, type CSVRecipient } from "@/components/shared/CSVUploader"
import { truncateAddress, formatAmount } from "@/lib/utils"
import { EncryptionLoader } from "@/components/shared/EncryptionLoader"
import type { Address } from "viem"

interface VestingFormProps {
  managerAddress: `0x${string}`
  onSuccess?: () => void
}

type SchedulePreset = "standard" | "cliff" | "immediate"

const PRESETS: Record<SchedulePreset, {
  label: string
  description: string
  durationMonths: number
  cliffMonths: number
  initialUnlockBps: number
  cliffAmountBps: number
}> = {
  standard: {
    label: "4-year, 1-year cliff",
    description: "Industry standard: 25% after cliff, monthly vesting",
    durationMonths: 48,
    cliffMonths: 12,
    initialUnlockBps: 0,
    cliffAmountBps: 2500,
  },
  cliff: {
    label: "2-year, 6-month cliff",
    description: "Shorter schedule for contractors",
    durationMonths: 24,
    cliffMonths: 6,
    initialUnlockBps: 0,
    cliffAmountBps: 2500,
  },
  immediate: {
    label: "1-year, no cliff",
    description: "Immediate linear vesting",
    durationMonths: 12,
    cliffMonths: 0,
    initialUnlockBps: 0,
    cliffAmountBps: 0,
  },
}

export function VestingForm({ managerAddress, onSuccess }: VestingFormProps) {
  const { address } = useAccount()
  const chainId = useChainId()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()
  const zamaSDK = useZamaSDK()

  const tokenAddress = CONFIDENTIAL_TOKEN_ADDRESS as Address

  const { data: isOperatorApproved, refetch: refetchApproval } = useQuery({
    queryKey: ["vesting-operator", address, tokenAddress, managerAddress, chainId],
    enabled: Boolean(address) && Boolean(publicClient),
    queryFn: () =>
      publicClient!.readContract({
        address: tokenAddress,
        abi: erc7984OperatorAbi,
        functionName: "isOperator",
        args: [address!, managerAddress],
      }),
  })

  const [approvalPending, setApprovalPending] = useState(false)
  const [approvalError, setApprovalError] = useState<string | null>(null)

  const handleApprove = async () => {
    if (!address || !publicClient || !walletClient) return
    setApprovalPending(true)
    setApprovalError(null)
    try {
      await setOperator({ publicClient, walletClient, token: tokenAddress, spender: managerAddress, account: address })
      await refetchApproval()
    } catch (err) {
      setApprovalError(String(err))
    } finally {
      setApprovalPending(false)
    }
  }

  const { data: feeInfo } = useManagerFeeInfo({ address: managerAddress })
  const createVesting = useCreateVesting({
    address: managerAddress,
    encryptor: () => zamaSDK.relayer,
  })

  const [recipients, setRecipients] = useState<CSVRecipient[]>([])
  const [preset, setPreset] = useState<SchedulePreset>("standard")
  const [isRevocable, setIsRevocable] = useState(false)
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  )
  const [done, setDone] = useState(false)
  const [createdIndexes, setCreatedIndexes] = useState<Set<number>>(new Set())
  const [pendingIndex, setPendingIndex] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<number, string>>({})

  const selectedPreset = PRESETS[preset]

  const handleCreateOne = (index: number) => {
    const r = recipients[index]
    if (!r) return
    const startTs = Math.floor(new Date(startDate).getTime() / 1000)
    const endTs = startTs + selectedPreset.durationMonths * 30 * 86400
    const cliffSecs = selectedPreset.cliffMonths * 30 * 86400
    setPendingIndex(index)
    setErrors((prev) => { const next = { ...prev }; delete next[index]; return next })
    createVesting.mutate(
      {
        params: {
          recipient: r.address,
          startTimestamp: startTs,
          endTimestamp: endTs,
          cliffSeconds: cliffSecs,
          releaseIntervalSecs: 86400,
          timelockSeconds: 0,
          initialUnlockBps: selectedPreset.initialUnlockBps,
          cliffAmountBps: selectedPreset.cliffAmountBps,
          isRevocable,
        },
        amount: r.amount,
      },
      {
        onSuccess: () => {
          setCreatedIndexes((prev) => {
            const next = new Set([...prev, index])
            if (next.size === recipients.length) {
              queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-vesting"] })
              setDone(true)
              onSuccess?.()
            }
            return next
          })
          setPendingIndex(null)
        },
        onError: (err) => {
          setErrors((prev) => ({ ...prev, [index]: String(err) }))
          setPendingIndex(null)
        },
      }
    )
  }

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to create grants.</p>
      </div>
    )
  }

  if (createVesting.isPending && pendingIndex !== null) {
    return (
      <div className="card">
        <EncryptionLoader
          message={`Encrypting grant ${pendingIndex + 1} of ${recipients.length} via Zama FHE...`}
        />
      </div>
    )
  }

  if (done) {
    return (
      <div className="card p-6 border-emerald-600/30 bg-emerald-950/10">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">✅</span>
          <div>
            <h3 className="section-title">Grants Created!</h3>
            <p className="section-subtitle">
              {recipients.length} confidential vesting positions deployed
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <h3 className="section-title mb-1">Create Vesting Grants</h3>
      <p className="section-subtitle mb-6">
        Batch-create confidential vesting positions. Amounts are encrypted — team members
        cannot see each other's grant sizes.
      </p>

      <div className="space-y-6">
        {/* Vesting schedule presets */}
        <div>
          <label className="block text-sm text-zinc-400 mb-2">Vesting Schedule</label>
          <div className="grid gap-3">
            {(Object.entries(PRESETS) as [SchedulePreset, typeof PRESETS[SchedulePreset]][]).map(
              ([key, p]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`
                    p-3 rounded-xl border text-left transition-all
                    ${preset === key
                      ? "border-violet-500 bg-violet-500/10 text-violet-300"
                      : "border-zinc-700 bg-zinc-900/60 text-zinc-400 hover:border-zinc-600"
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{p.label}</p>
                    {preset === key && (
                      <span className="text-xs bg-violet-600 px-2 py-0.5 rounded-full text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs opacity-70 mt-0.5">{p.description}</p>
                </button>
              )
            )}
          </div>
        </div>

        {/* Start date */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Vesting Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input"
          />
        </div>

        {/* Revocable toggle */}
        <div className="flex items-center justify-between py-2 border-t border-zinc-800">
          <div>
            <p className="text-sm text-zinc-300 font-medium">Revocable</p>
            <p className="text-xs text-zinc-500">Operator can revoke unvested tokens</p>
          </div>
          <button
            type="button"
            onClick={() => setIsRevocable(!isRevocable)}
            className={`
              relative w-10 h-5 rounded-full transition-colors
              ${isRevocable ? "bg-violet-600" : "bg-zinc-700"}
            `}
          >
            <span
              className={`
                absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform
                ${isRevocable ? "translate-x-5" : "translate-x-0"}
              `}
            />
          </button>
        </div>

        {/* Recipients CSV */}
        <div>
          <label className="block text-sm text-zinc-400 mb-2">Grant Recipients</label>
          <CSVUploader
            onParsed={setRecipients}
            disabled={createVesting.isPending}
          />
        </div>

        {/* Operator approval */}
        {!isOperatorApproved && (
          <div className="p-4 rounded-xl border border-amber-700/40 bg-amber-950/20 space-y-2">
            <p className="text-sm text-amber-300 font-medium">Approve Manager as Operator</p>
            <p className="text-xs text-zinc-400">Required before creating grants (ERC-7984).</p>
            {approvalError && <p className="text-xs text-red-400 break-all">{approvalError}</p>}
            <button onClick={handleApprove} disabled={approvalPending} className="btn-primary w-full py-2 text-sm">
              {approvalPending ? "Approving..." : "Approve"}
            </button>
          </div>
        )}

        {/* Per-recipient buttons */}
        {recipients.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-zinc-500 px-1">
              <span>{createdIndexes.size} / {recipients.length} created</span>
              <span>{formatAmount(recipients.reduce((s, r) => s + r.amount, 0n))} total</span>
            </div>
            {recipients.map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-zinc-900/40">
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-zinc-300 truncate">{r.address}</p>
                  <p className="text-xs text-zinc-500">{formatAmount(r.amount)}{r.label ? ` · ${r.label}` : ""}</p>
                  {errors[i] && <p className="text-xs text-red-400 mt-0.5 break-all">{errors[i]}</p>}
                </div>
                {createdIndexes.has(i) ? (
                  <span className="text-emerald-400 text-xs font-medium shrink-0">✓ Done</span>
                ) : (
                  <button
                    onClick={() => handleCreateOne(i)}
                    disabled={createVesting.isPending || !isOperatorApproved}
                    className="btn-primary text-xs px-3 py-1.5 shrink-0"
                  >
                    {pendingIndex === i ? "Encrypting..." : errors[i] ? "Retry" : "Create"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
