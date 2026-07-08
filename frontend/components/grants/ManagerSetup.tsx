"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useQueryClient } from "@tanstack/react-query"
import {
  useCreateManagerAndGetAddress,
} from "@tokenops/sdk/fhe-vesting/react"
import { CONFIDENTIAL_TOKEN_ADDRESS } from "@/lib/contracts"
import { keccak256, toHex, type Address } from "viem"

interface ManagerSetupProps {
  token?: Address
  onCreated?: (managerAddress: Address) => void
}

export function ManagerSetup({ token, onCreated }: ManagerSetupProps) {
  const { address } = useAccount()
  const queryClient = useQueryClient()

  const tokenAddress = token || CONFIDENTIAL_TOKEN_ADDRESS

  const createManager = useCreateManagerAndGetAddress()

  const [createdManager, setCreatedManager] = useState<Address | null>(null)

  const handleCreate = () => {
    createManager.mutate(
      {
        token: tokenAddress,
        userSalt: keccak256(toHex(`${tokenAddress}:${address}:${Date.now()}`)),
      },
      {
        onSuccess: (data: any) => {
          const managerAddr = (data?.manager ?? data?.managerAddress) as Address
          setCreatedManager(managerAddr)
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-vesting"] })
          onCreated?.(managerAddr)
        },
      }
    )
  }

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to create a grants manager.</p>
      </div>
    )
  }

  if (createdManager) {
    return (
      <div className="card p-6 border-emerald-600/30 bg-emerald-950/10">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">✅</span>
          <div>
            <h3 className="section-title">Grants Manager Deployed!</h3>
            <p className="section-subtitle">Your vesting manager clone is live on Sepolia</p>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-zinc-300 break-all">
          {createdManager}
        </div>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <h3 className="section-title mb-1">Deploy Grants Manager</h3>
      <p className="section-subtitle mb-6">
        The vesting factory deploys a dedicated manager clone for your organization.
        One manager per token, supports unlimited vesting positions.
      </p>

      <div className="space-y-4">
        {/* Token */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Token</label>
          <p className="font-mono text-xs text-zinc-400 px-3 py-2.5 rounded-xl border border-zinc-700 bg-zinc-900">
            {tokenAddress}
          </p>
        </div>



        {createManager.error && (
          <div className="px-4 py-3 rounded-xl bg-red-950/30 border border-red-800/50">
            <p className="text-red-400 text-sm">{String(createManager.error)}</p>
          </div>
        )}

        <button
          onClick={handleCreate}
          disabled={createManager.isPending}
          className="btn-primary w-full py-3"
        >
          {createManager.isPending ? "Deploying Manager..." : "Create Grants Manager"}
        </button>
      </div>
    </div>
  )
}
