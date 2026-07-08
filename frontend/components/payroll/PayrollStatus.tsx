"use client"

import { useAccount } from "wagmi"
import { useDiscloseHandleToParty } from "@tokenops/sdk/fhe-disperse/react"
import { truncateAddress } from "@/lib/utils"
import { PROOF_GATE_ADDRESS } from "@/lib/contracts"

interface RecipientRow {
  address: `0x${string}`
  handle?: `0x${string}`
  label?: string
}

interface PayrollStatusProps {
  recipients: RecipientRow[]
  txHash?: string
}

export function PayrollStatus({ recipients, txHash }: PayrollStatusProps) {
  const { address } = useAccount()
  const disclose = useDiscloseHandleToParty()

  const handleDisclose = (handle: `0x${string}`) => {
    disclose.mutate({ handle, party: PROOF_GATE_ADDRESS })
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">
          Recipients ({recipients.length})
        </h3>
        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-500 hover:text-violet-400 transition-colors"
          >
            {truncateAddress(txHash, 6)} ↗
          </a>
        )}
      </div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-900/40">
          <tr>
            <th className="text-left px-4 py-3 text-zinc-400 font-medium">Recipient</th>
            <th className="text-left px-4 py-3 text-zinc-400 font-medium">Amount</th>
            <th className="text-left px-4 py-3 text-zinc-400 font-medium">Proof</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {recipients.map((r, i) => (
            <tr key={i} className="hover:bg-zinc-800/20">
              <td className="px-4 py-3">
                <div className="flex flex-col">
                  <span className="font-mono text-xs text-zinc-300">
                    {truncateAddress(r.address)}
                  </span>
                  {r.label && (
                    <span className="text-xs text-zinc-500">{r.label}</span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400 font-mono">
                  🔒 encrypted
                </span>
              </td>
              <td className="px-4 py-3">
                {r.handle ? (
                  <button
                    onClick={() => handleDisclose(r.handle!)}
                    disabled={disclose.isPending}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors disabled:opacity-50"
                  >
                    Grant ProofGate ACL
                  </button>
                ) : (
                  <span className="text-xs text-zinc-600">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
