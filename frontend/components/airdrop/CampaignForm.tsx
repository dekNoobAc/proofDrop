"use client"

import { useState } from "react"
import { useAccount, useChainId, usePublicClient, useWalletClient } from "wagmi"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  useCreateAndFundConfidentialAirdropAndGetAddress,
} from "@tokenops/sdk/fhe-airdrop/react"
import { erc7984OperatorAbi, setOperator } from "@tokenops/sdk/fhe"
import { useZamaSDK } from "@zama-fhe/react-sdk"
import { CONFIDENTIAL_TOKEN_ADDRESS, AIRDROP_FACTORY } from "@/lib/contracts"
import { parseAmount, formatAmount } from "@/lib/utils"
import { keccak256, toHex, type Address } from "viem"

interface CampaignFormProps {
  token?: Address
  onCreated?: (airdropAddress: Address) => void
}

export function CampaignForm({ token, onCreated }: CampaignFormProps) {
  const { address } = useAccount()
  const chainId = useChainId()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()
  const zamaSDK = useZamaSDK()

  const tokenAddress = token || CONFIDENTIAL_TOKEN_ADDRESS
  const factoryAddress = AIRDROP_FACTORY as Address

  const createAirdrop = useCreateAndFundConfidentialAirdropAndGetAddress({
    encryptor: () => zamaSDK.relayer,
  })

  // Check if factory is already approved as ERC-7984 operator
  const { data: isFactoryApproved, refetch: refetchApproval } = useQuery({
    queryKey: ["airdrop-factory-operator", address, tokenAddress, factoryAddress, chainId],
    enabled: Boolean(address) && Boolean(publicClient),
    queryFn: () =>
      publicClient!.readContract({
        address: tokenAddress as Address,
        abi: erc7984OperatorAbi,
        functionName: "isOperator",
        args: [address!, factoryAddress],
      }),
  })

  const [campaignName, setCampaignName] = useState("")
  const [totalAmountStr, setTotalAmountStr] = useState("")
  const [claimWindowDays, setClaimWindowDays] = useState(30)
  const [createdAddress, setCreatedAddress] = useState<Address | null>(null)
  const [approvalPending, setApprovalPending] = useState(false)
  const [approvalError, setApprovalError] = useState<string | null>(null)

  const totalAmount = totalAmountStr ? parseAmount(totalAmountStr) : 0n

  const handleApproveFactory = async () => {
    if (!address || !publicClient || !walletClient) return
    setApprovalPending(true)
    setApprovalError(null)
    try {
      await setOperator({
        publicClient,
        walletClient,
        token: tokenAddress as Address,
        spender: factoryAddress,
        account: address,
      })
      await refetchApproval()
      queryClient.invalidateQueries({ queryKey: ["airdrop-factory-operator"] })
    } catch (err) {
      setApprovalError(String(err))
    } finally {
      setApprovalPending(false)
    }
  }

  const handleCreate = () => {
    if (!address || !totalAmount || totalAmount === 0n) return

    const now = Math.floor(Date.now() / 1000)
    const claimWindowEnd = now + claimWindowDays * 86400
    const userSalt = keccak256(toHex(`${campaignName}:${address}:${Date.now()}`))

    createAirdrop.mutate(
      {
        params: {
          token: tokenAddress as Address,
          startTimestamp: now,
          endTimestamp: claimWindowEnd,
          canExtendClaimWindow: true,
          admin: address,
        },
        userSalt,
        amount: totalAmount,
      },
      {
        onSuccess: (data: any) => {
          const addr = data?.airdrop as Address
          setCreatedAddress(addr)
          queryClient.invalidateQueries({ queryKey: ["tokenops-sdk", "fhe-airdrop"] })
          onCreated?.(addr)
        },
      }
    )
  }

  if (!address) {
    return (
      <div className="card p-8 text-center">
        <p className="text-zinc-400">Connect your wallet to launch an airdrop.</p>
      </div>
    )
  }

  if (createdAddress) {
    return (
      <div className="card p-6 border-emerald-600/30 bg-emerald-950/10">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">🎯</span>
          <div>
            <h3 className="section-title">Airdrop Campaign Created!</h3>
            <p className="section-subtitle">
              Campaign deployed and funded on Sepolia
            </p>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-zinc-300 break-all mb-4">
          {createdAddress}
        </div>
        <p className="text-sm text-zinc-400">
          Next: sign encrypted claim authorizations for each recipient.
        </p>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <h3 className="section-title mb-1">Create Airdrop Campaign</h3>
      <p className="section-subtitle mb-6">
        Deploy a new confidential airdrop campaign. Recipients claim via EIP-712 signed
        payloads — no merkle tree, no offchain database.
      </p>

      <div className="space-y-4">
        {/* Campaign name */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Campaign Name</label>
          <input
            type="text"
            placeholder="Genesis Investor Airdrop"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            className="input"
          />
        </div>

        {/* Total amount */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Total Amount (tokens)</label>
          <div className="relative">
            <input
              type="text"
              placeholder="10000"
              value={totalAmountStr}
              onChange={(e) => setTotalAmountStr(e.target.value)}
              className="input pr-16"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">
              CTTT
            </span>
          </div>
          {totalAmount > 0n && (
            <p className="text-xs text-zinc-500 mt-1">
              Raw: {totalAmount.toString()} (6 decimals)
            </p>
          )}
        </div>

        {/* Claim window */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">
            Claim Window: <span className="text-white">{claimWindowDays} days</span>
          </label>
          <input
            type="range"
            min={1}
            max={365}
            value={claimWindowDays}
            onChange={(e) => setClaimWindowDays(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-xs text-zinc-500 mt-1">
            <span>1 day</span>
            <span>1 year</span>
          </div>
        </div>

        {/* Token address */}
        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">Token Address</label>
          <p className="font-mono text-xs text-zinc-400 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800">
            {tokenAddress}
          </p>
        </div>

        {createAirdrop.error && (
          <div className="px-4 py-3 rounded-xl bg-red-950/30 border border-red-800/50">
            <p className="text-red-400 text-sm">{String(createAirdrop.error)}</p>
          </div>
        )}

        {/* Step 1: approve factory as operator */}
        {!isFactoryApproved ? (
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-700 space-y-3">
            <p className="text-sm text-zinc-300 font-medium">Step 1: Approve Airdrop Factory</p>
            <p className="text-xs text-zinc-500">
              One-time setup — authorizes the factory as ERC-7984 operator so it can pull your CTTT to fund the campaign.
            </p>
            <button
              onClick={handleApproveFactory}
              disabled={approvalPending}
              className="btn-primary"
            >
              {approvalPending ? "Approving..." : "Approve Factory Operator"}
            </button>
            {approvalError && <p className="text-red-400 text-xs break-all">{approvalError}</p>}
          </div>
        ) : (
          <button
            onClick={handleCreate}
            disabled={createAirdrop.isPending || !campaignName || totalAmount === 0n}
            className="btn-primary w-full py-3"
          >
            {createAirdrop.isPending ? "Deploying Campaign..." : "Launch Airdrop"}
          </button>
        )}
      </div>
    </div>
  )
}
