"use client"

import { useState } from "react"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { ClaimPortal } from "@/components/airdrop/ClaimPortal"

export default function ClaimPage() {
  const [airdropAddress, setAirdropAddress] = useState("")

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Claim Airdrop</h1>
              <p className="text-zinc-400 text-sm">
                Enter the airdrop contract address and your claim payload from the operator.
              </p>
            </div>

            {!airdropAddress && (
              <div className="card p-6 mb-4">
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Airdrop Contract Address
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  className="input font-mono text-xs"
                  onChange={(e) => setAirdropAddress(e.target.value)}
                />
              </div>
            )}

            {airdropAddress && (
              <ClaimPortal airdropAddress={airdropAddress as `0x${string}`} />
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
