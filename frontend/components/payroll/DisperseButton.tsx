"use client"

import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import { useDisperse } from "@tokenops/sdk/fhe-disperse/react"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { EncryptionLoader } from "@/components/shared/EncryptionLoader"
import { formatAmount } from "@/lib/utils"

interface DisperseButtonProps {
  token: `0x${string}`
  recipients: `0x${string}`[]
  amounts: bigint[]
  disabled?: boolean
  onSuccess?: (txHash: string) => void
}

export function DisperseButton({
  token,
  recipients,
  amounts,
  disabled,
  onSuccess,
}: DisperseButtonProps) {
  const { address } = useAccount()
  const queryClient = useQueryClient()
  const zamaSDK = useZamaSDK()
  const disperse = useDisperse({ encryptor: () => zamaSDK.relayer })

  const totalAmount = amounts.reduce((sum, a) => sum + a, 0n)

  const handleClick = () => {
    disperse.mutate(
      { token, mode: "wallet", recipients, amounts },
      {
        onSuccess: (data: any) => {
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-disperse"] })
          onSuccess?.(data?.hash || data?.transactionHash || "")
        },
      }
    )
  }

  if (disperse.isPending) {
    return (
      <div className="card">
        <EncryptionLoader message={`Encrypting ${recipients.length} amounts...`} />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {disperse.error && (
        <div className="px-4 py-3 rounded-xl bg-red-950/30 border border-red-800/50">
          <p className="text-red-400 text-sm">{String(disperse.error)}</p>
        </div>
      )}
      <button
        onClick={handleClick}
        disabled={disabled || disperse.isPending || !address || recipients.length === 0}
        className="btn-primary w-full py-3"
      >
        Send Payroll — {formatAmount(totalAmount)} to {recipients.length} recipients
      </button>
      <p className="text-xs text-zinc-500 text-center">
        All amounts are batch-encrypted via Zama FHE before submission
      </p>
    </div>
  )
}
