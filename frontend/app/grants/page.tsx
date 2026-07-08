"use client"

import { useState } from "react"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { ManagerSetup } from "@/components/grants/ManagerSetup"
import { VestingForm } from "@/components/grants/VestingForm"
import type { Address } from "viem"

type Tab = "manager" | "create"

export default function GrantsPage() {
  const [tab, setTab] = useState<Tab>("manager")
  const [managerAddress, setManagerAddress] = useState<Address | null>(null)

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
                <span>📋</span>
                <span>fhe-vesting · Factory on Sepolia</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Grants</h1>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
                Create confidential vesting schedules for your team. Each grant is
                encrypted — team members see only their own allocation.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              {[
                { key: "manager" as Tab, label: "Manager Setup" },
                { key: "create" as Tab, label: "Create Grants" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-colors
                    ${tab === t.key
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500 hover:text-zinc-300"
                    }
                  `}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "manager" && (
              <ManagerSetup
                onCreated={(addr) => {
                  setManagerAddress(addr)
                  setTab("create")
                }}
              />
            )}

            {tab === "create" && (
              <>
                {!managerAddress && (
                  <div className="card p-6 mb-4">
                    <label className="block text-sm text-zinc-400 mb-1.5">
                      Manager Address
                    </label>
                    <input
                      type="text"
                      placeholder="0x..."
                      className="input font-mono text-xs"
                      onChange={(e) =>
                        setManagerAddress(e.target.value as Address)
                      }
                    />
                  </div>
                )}
                {managerAddress && (
                  <VestingForm managerAddress={managerAddress} />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
