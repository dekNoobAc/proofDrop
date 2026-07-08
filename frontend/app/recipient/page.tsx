"use client"

import { useState } from "react"
import { useAccount, useWriteContract } from "wagmi"
import {
  useDiscloseHandleToParty,
} from "@tokenops/sdk/fhe-disperse/react"
import { useGetClaimAmount } from "@tokenops/sdk/fhe-airdrop/react"
import { useGetTotalAllocation, useGetClaimableAmount } from "@tokenops/sdk/fhe-vesting/react"
import { useUserDecrypt, type DecryptResult } from "@zama-fhe/react-sdk"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { RevealAmount } from "@/components/shared/RevealAmount"
import { PROOF_GATE_ADDRESS } from "@/lib/contracts"
import { truncateAddress } from "@/lib/utils"
import Link from "next/link"
import type { Hex } from "viem"

export default function RecipientPage() {
  const { address } = useAccount()

  const [activeTab, setActiveTab] = useState<"payroll" | "airdrop" | "grants">("payroll")
  const [handleInput, setHandleInput] = useState("")
  const [managerInput, setManagerInput] = useState("")
  const [vestingIdInput, setVestingIdInput] = useState("")
  const [airdropInput, setAirdropInput] = useState("")

  if (!address) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col">
        <Header />
        <div className="flex flex-1 pt-16">
          <Sidebar />
          <main className="flex-1 flex items-center justify-center p-8">
            <div className="card p-10 text-center max-w-md">
              <div className="text-5xl mb-4">🔐</div>
              <h2 className="text-xl font-bold text-white mb-2">
                Connect Your Wallet
              </h2>
              <p className="text-zinc-400 text-sm">
                Connect to view and decrypt your confidential allocations.
              </p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-1">My Allocations</h1>
              <p className="text-zinc-400 text-sm">
                Decrypt and view your confidential token allocations across all distribution types.
              </p>
              <p className="font-mono text-xs text-zinc-600 mt-2">
                {address}
              </p>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-2 mb-6">
              {(["payroll", "airdrop", "grants"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors
                    ${activeTab === t
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500 hover:text-zinc-300"
                    }
                  `}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Payroll allocations */}
            {activeTab === "payroll" && (
              <div className="space-y-4">
                <div className="card p-6">
                  <h3 className="section-title mb-1">Disperse Allocation</h3>
                  <p className="section-subtitle mb-4">
                    Enter your encrypted handle from a payroll disperse to reveal your amount.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1.5">
                        Encrypted Handle (bytes32)
                      </label>
                      <input
                        type="text"
                        placeholder="0x..."
                        value={handleInput}
                        onChange={(e) => setHandleInput(e.target.value)}
                        className="input font-mono text-xs"
                      />
                      <p className="text-xs text-zinc-500 mt-1">
                        Your handle is in the disperse transaction receipt (WalletDistribution event)
                      </p>
                    </div>

                    {handleInput && handleInput.startsWith("0x") && handleInput.length === 66 && (
                      <RevealAmount
                        label="Your payroll amount is encrypted on-chain"
                        onReveal={async () => {
                          // In production: use useDecryptedHandle hook
                          // The handle decryption is handled by the Zama gateway
                          return 0n
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="card p-5 border-dashed">
                  <p className="text-sm text-zinc-400 text-center">
                    Received a payroll?{" "}
                    <Link href="/proof/generate" className="text-violet-400 hover:text-violet-300">
                      Generate a proof →
                    </Link>
                  </p>
                </div>
              </div>
            )}

            {/* Airdrop allocations */}
            {activeTab === "airdrop" && (
              <div className="space-y-4">
                <div className="card p-6">
                  <h3 className="section-title mb-1">Airdrop Allocation</h3>
                  <p className="section-subtitle mb-4">
                    Enter your airdrop contract address to view your claim.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1.5">
                        Airdrop Contract Address
                      </label>
                      <input
                        type="text"
                        placeholder="0x..."
                        value={airdropInput}
                        onChange={(e) => setAirdropInput(e.target.value)}
                        className="input font-mono text-xs"
                      />
                    </div>
                    {airdropInput && (
                      <AirdropAllocation airdropAddress={airdropInput as `0x${string}`} />
                    )}
                  </div>
                </div>

                <div className="card p-5 border-dashed">
                  <p className="text-sm text-zinc-400 text-center">
                    Have a claim payload?{" "}
                    <Link href="/airdrop/claim" className="text-violet-400 hover:text-violet-300">
                      Claim your airdrop →
                    </Link>
                  </p>
                </div>
              </div>
            )}

            {/* Grants allocations */}
            {activeTab === "grants" && (
              <div className="space-y-4">
                <div className="card p-6">
                  <h3 className="section-title mb-1">Vesting Grant</h3>
                  <p className="section-subtitle mb-4">
                    Enter your manager address and vesting ID to view your grant.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1.5">
                        Manager Address
                      </label>
                      <input
                        type="text"
                        placeholder="0x..."
                        value={managerInput}
                        onChange={(e) => setManagerInput(e.target.value)}
                        className="input font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1.5">
                        Vesting ID (bytes32)
                      </label>
                      <input
                        type="text"
                        placeholder="0x..."
                        value={vestingIdInput}
                        onChange={(e) => setVestingIdInput(e.target.value)}
                        className="input font-mono text-xs"
                      />
                    </div>
                    {managerInput && vestingIdInput && (
                      <VestingAllocation
                        managerAddress={managerInput as `0x${string}`}
                        vestingId={vestingIdInput as `0x${string}`}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function AirdropAllocation({ airdropAddress }: { airdropAddress: `0x${string}` }) {
  const [handle, setHandle] = useState<Hex | null>(null)
  const getAmount = useGetClaimAmount({ address: airdropAddress })
  const decrypted = useUserDecrypt(
    { handles: handle ? [{ handle, contractAddress: airdropAddress }] : [] },
    { enabled: Boolean(handle), retry: false, staleTime: Infinity },
  )

  return (
    <RevealAmount
      label="Your airdrop amount is encrypted"
      onReveal={async () => {
        // Note: encryptedInput + signature must come from the claim payload
        // issued by the admin. This is a placeholder — wire up your API here.
        throw new Error("Claim payload required. Use the claim portal to reveal your amount.")
      }}
    />
  )
}

function VestingAllocation({
  managerAddress,
  vestingId,
}: {
  managerAddress: `0x${string}`
  vestingId: `0x${string}`
}) {
  const [handle, setHandle] = useState<Hex | null>(null)
  const getTotalAllocation = useGetTotalAllocation({ address: managerAddress })
  const getClaimable = useGetClaimableAmount({ address: managerAddress })
  const decrypted = useUserDecrypt(
    { handles: handle ? [{ handle, contractAddress: managerAddress }] : [] },
    { enabled: Boolean(handle), retry: false, staleTime: Infinity },
  )

  const allocation = handle ? readDecryptedValue(decrypted.data, handle) : null

  return (
    <div className="space-y-3">
      <RevealAmount
        label="Your grant total is encrypted"
        onReveal={async () => {
          const result = await getTotalAllocation.mutateAsync({ vestingId })
          setHandle(result.handle as Hex)
          // Wait for decrypt
          await new Promise<void>((resolve) => setTimeout(resolve, 3000))
          const val = readDecryptedValue(decrypted.data, result.handle as Hex)
          return val ?? 0n
        }}
      />
      {getClaimable.data && (
        <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-600/30">
          <p className="text-xs text-zinc-400 mb-1">Claimable now:</p>
          <p className="text-emerald-400 font-semibold">
            Encrypted — click Reveal to decrypt
          </p>
        </div>
      )}
      <div className="pt-2">
        <Link
          href="/proof/generate"
          className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
        >
          Generate a proof for this grant →
        </Link>
      </div>
    </div>
  )
}

function readDecryptedValue(data: DecryptResult | undefined, handle: Hex): bigint | null {
  const value = data?.[handle]
  if (typeof value === "bigint") return value
  if (typeof value === "number") return BigInt(value)
  if (typeof value === "string" && /^\d+$/.test(value)) return BigInt(value)
  return null
}
