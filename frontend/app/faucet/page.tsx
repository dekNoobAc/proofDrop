"use client"

import { useState, useEffect } from "react"
import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import {
  useMintUnderlying,
  useMintConfidential,
} from "@tokenops/sdk/testnet-faucet/react"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"

export default function FaucetPage() {
  const { address } = useAccount()
  const queryClient = useQueryClient()
  const zamaSDK = useZamaSDK()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const mintTTT = useMintUnderlying()
  const mintCTTT = useMintConfidential()

  const handleMintTTT = () => {
    mintTTT.mutate(
      { amount: 10_000n * 10n ** 18n }, // 10,000 TTT (18 decimals)
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "testnet-faucet"] })
        },
      }
    )
  }

  const handleMintCTTT = () => {
    mintCTTT.mutate(
      { amount: 10_000n * 1_000_000n }, // 10,000 CTTT (6 decimals)
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "testnet-faucet"] })
        },
      }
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
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
                <span>🚰</span>
                <span>Sepolia only — throws on mainnet</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Testnet Faucet</h1>
              <p className="text-zinc-400 text-sm">
                Get test tokens on Sepolia. TTT is a plain ERC-20 (18 decimals).
                CTTT is a confidential ERC-7984 token (6 decimals) — used in ProofDrop demos.
              </p>
            </div>

            {!mounted || !address ? (
              <div className="card p-8 text-center">
                <p className="text-zinc-400">Connect your wallet to use the faucet.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6 items-stretch">
                {/* TTT — plain ERC-20 */}
                <div className="card p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-secondary border border-secondary flex items-center justify-center">
                      <span className="text-sm font-bold text-white">TTT</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Test Token (TTT)</h3>
                      <p className="text-xs text-zinc-500">Plain ERC-20 · 18 decimals</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 mb-4 text-xs text-zinc-400 space-y-1 flex-1">
                    <div className="flex justify-between">
                      <span>Amount per mint</span>
                      <span className="text-white">10,000 TTT</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Standard</span>
                      <span className="text-white">ERC-20</span>
                    </div>
                  </div>

                  {mintTTT.error && (
                    <p className="text-red-400 text-xs mb-3">
                      {String(mintTTT.error)}
                    </p>
                  )}
                  {mintTTT.isSuccess && (
                    <p className="text-emerald-400 text-xs mb-3">
                      ✅ 10,000 TTT minted!
                    </p>
                  )}

                  <button
                    onClick={handleMintTTT}
                    disabled={mintTTT.isPending}
                    className="btn-secondary w-full mt-auto"
                  >
                    {mintTTT.isPending ? "Minting..." : "Get TTT"}
                  </button>
                </div>

                {/* CTTT — ERC-7984 confidential */}
                <div className="card p-6 border-violet-800/30 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                      <span className="text-xs font-bold text-violet-400">CTTT</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Confidential Token (CTTT)</h3>
                      <p className="text-xs text-zinc-500">ERC-7984 · 6 decimals</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 mb-4 text-xs text-zinc-400 space-y-1 flex-1">
                    <div className="flex justify-between">
                      <span>Amount per mint</span>
                      <span className="text-white">10,000 CTTT</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Standard</span>
                      <span className="text-violet-400">ERC-7984</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Encryption</span>
                      <span className="text-violet-400">Zama FHE</span>
                    </div>
                  </div>

                  {mintCTTT.error && (
                    <p className="text-red-400 text-xs mb-3">
                      {String(mintCTTT.error)}
                    </p>
                  )}
                  {mintCTTT.isSuccess && (
                    <p className="text-emerald-400 text-xs mb-3">
                      ✅ 10,000 CTTT minted!
                    </p>
                  )}

                  <button
                    onClick={handleMintCTTT}
                    disabled={mintCTTT.isPending}
                    className="btn-primary w-full mt-auto"
                  >
                    {mintCTTT.isPending ? "Encrypting & Minting..." : "Get CTTT"}
                  </button>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="mt-8 card p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Notes</h3>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li>
                  <span className="text-zinc-300 font-medium">CTTT</span> is the token used
                  in all ProofDrop demos. It's an ERC-7984 confidential token — balances and
                  transfers are encrypted via Zama FHE.
                </li>
                <li>
                  <span className="text-zinc-300 font-medium">6 decimals:</span> 1 CTTT = 1,000,000
                  raw units. The ProofDrop UI shows amounts in human-readable form.
                </li>
                <li>
                  This faucet is <span className="text-zinc-300 font-medium">Sepolia only</span>.
                  Calling it on mainnet throws <code className="font-mono text-red-400">UnsupportedChainError</code>.
                </li>
                <li>
                  You also need Sepolia ETH for gas. Get it from the{" "}
                  <a
                    href="https://cloud.google.com/application/web3/faucet/ethereum/sepolia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Google Cloud faucet ↗
                  </a>
                  {" "}or{" "}
                  <a
                    href="https://www.alchemy.com/faucets/ethereum-sepolia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Alchemy faucet ↗
                  </a>
                  .
                </li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
