"use client"

import { useState } from "react"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { CampaignForm } from "@/components/airdrop/CampaignForm"
import { SignRecipients } from "@/components/airdrop/SignRecipients"
import type { Address } from "viem"

type Tab = "create" | "sign"

export default function AirdropPage() {
  const [tab, setTab] = useState<Tab>("create")
  const [airdropAddress, setAirdropAddress] = useState<Address | null>(null)

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
                <span>🎯</span>
                <span>fhe-airdrop · Factory on Sepolia</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Airdrop</h1>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
                Create confidential airdrop campaigns. Recipients claim via EIP-712
                signed payloads — no merkle tree, no offchain database, 100% onchain.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              {(["create", "sign"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize
                    ${tab === t
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500 hover:text-zinc-300"
                    }
                  `}
                >
                  {t === "create" ? "Create Campaign" : "Sign Claims"}
                </button>
              ))}
            </div>

            {tab === "create" && (
              <CampaignForm
                onCreated={(addr) => {
                  setAirdropAddress(addr)
                  setTab("sign")
                }}
              />
            )}

            {tab === "sign" && (
              <>
                {!airdropAddress && (
                  <div className="card p-6 mb-4">
                    <label className="block text-sm text-zinc-400 mb-1.5">
                      Airdrop Contract Address
                    </label>
                    <input
                      type="text"
                      placeholder="0x..."
                      className="input font-mono text-xs"
                      onChange={(e) =>
                        setAirdropAddress(e.target.value as Address)
                      }
                    />
                  </div>
                )}
                {airdropAddress && (
                  <SignRecipients airdropAddress={airdropAddress} />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
