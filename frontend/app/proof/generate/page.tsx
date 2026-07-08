"use client"

import { useState } from "react"
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { useDiscloseHandleToParty } from "@tokenops/sdk/fhe-disperse/react"
import { useDiscloseToParty } from "@tokenops/sdk/fhe-vesting/react"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { ProofTypeSelector, type ProofTypeKey } from "@/components/proof/ProofTypeSelector"
import { ProofCard } from "@/components/proof/ProofCard"
import {
  PROOF_GATE_ADDRESS,
  PROOF_GATE_ABI,
  PROOF_DROP_REGISTRY_ADDRESS,
  PROOF_DROP_REGISTRY_ABI,
} from "@/lib/contracts"
import { parseAmount } from "@/lib/utils"

type DistributionSource = "disperse" | "vesting" | "airdrop"

export default function GenerateProofPage() {
  const { address } = useAccount()

  // Step state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [source, setSource] = useState<DistributionSource>("disperse")
  const [proofType, setProofType] = useState<ProofTypeKey | null>(null)
  const [proofId, setProofId] = useState<`0x${string}` | null>(null)

  // Form inputs
  const [handle, setHandle] = useState("")
  const [managerAddress, setManagerAddress] = useState("")
  const [vestingId, setVestingId] = useState("")
  const [distributionId, setDistributionId] = useState("")
  const [threshold, setThreshold] = useState("")
  const [rangeMin, setRangeMin] = useState("")
  const [rangeMax, setRangeMax] = useState("")
  const [sourceAddress, setSourceAddress] = useState("")
  const [verifierAddress, setVerifierAddress] = useState("")
  const [expiryDays, setExpiryDays] = useState(90)

  // SDK hooks
  const discloseDisperse = useDiscloseHandleToParty()
  const discloseVesting = useDiscloseToParty({
    address: managerAddress as `0x${string}`,
  })

  // Contract write
  const { writeContract, data: writeTxHash, isPending: isWriting } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: writeTxHash,
  })

  const [aclGranted, setAclGranted] = useState(false)
  const [aclTxHash, setAclTxHash] = useState<string | null>(null)

  if (!address) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col">
        <Header />
        <div className="flex flex-1 pt-16">
          <Sidebar />
          <main className="flex-1 flex items-center justify-center p-8">
            <div className="card p-10 text-center max-w-md">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-bold text-white mb-2">Generate Proof</h2>
              <p className="text-zinc-400 text-sm">Connect your wallet to generate proofs.</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // ── Step 1: Choose source ───────────────────────────────────────────────────
  const renderStep1 = () => (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">
        Step 1: What are you proving?
      </h2>
      <div className="grid gap-3">
        {[
          {
            key: "disperse" as DistributionSource,
            icon: "💸",
            label: "Payroll / Disperse",
            description: "I received tokens via a payroll disperse",
          },
          {
            key: "vesting" as DistributionSource,
            icon: "📋",
            label: "Vesting Grant",
            description: "I have a vesting position",
          },
          {
            key: "airdrop" as DistributionSource,
            icon: "🎯",
            label: "Airdrop",
            description: "I claimed an airdrop",
          },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setSource(s.key)}
            className={`
              p-4 rounded-xl border text-left transition-all
              ${source === s.key
                ? "border-violet-500 bg-violet-500/10 text-violet-300"
                : "border-zinc-700 bg-zinc-900/60 hover:border-zinc-500 text-zinc-300"
              }
            `}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className="font-medium text-sm">{s.label}</p>
                <p className="text-xs opacity-70">{s.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Source-specific inputs */}
      <div className="card p-4 space-y-3">
        {source === "disperse" && (
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">
              Encrypted Handle (bytes32)
            </label>
            <input
              type="text"
              placeholder="0x..."
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="input font-mono text-xs"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Found in the WalletDistribution event of your disperse tx
            </p>
          </div>
        )}

        {source === "vesting" && (
          <>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Manager Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={managerAddress}
                onChange={(e) => setManagerAddress(e.target.value)}
                className="input font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Vesting ID (bytes32)</label>
              <input
                type="text"
                placeholder="0x..."
                value={vestingId}
                onChange={(e) => setVestingId(e.target.value)}
                className="input font-mono text-xs"
              />
            </div>
          </>
        )}

        {source === "airdrop" && (
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Encrypted Handle (bytes32)</label>
            <input
              type="text"
              placeholder="0x..."
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="input font-mono text-xs"
            />
          </div>
        )}

        <div>
          <label className="block text-sm text-zinc-400 mb-1.5">
            Distribution ID (optional — from ProofDropRegistry)
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={distributionId}
            onChange={(e) => setDistributionId(e.target.value)}
            className="input font-mono text-xs"
          />
        </div>
      </div>

      <button
        onClick={() => setStep(2)}
        disabled={
          source === "disperse"
            ? !handle
            : source === "vesting"
            ? !managerAddress || !vestingId
            : !handle
        }
        className="btn-primary w-full py-3"
      >
        Next: Choose Proof Type →
      </button>
    </div>
  )

  // ── Step 2: Choose proof type ───────────────────────────────────────────────
  const renderStep2 = () => (
    <div className="space-y-6">
      <button
        onClick={() => setStep(1)}
        className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        ← Back
      </button>

      <ProofTypeSelector selected={proofType} onSelect={setProofType} />

      {/* Proof-specific parameters */}
      {proofType && (
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Proof Parameters</h3>

          {proofType === "minimum" && (
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">
                Minimum Threshold (tokens)
              </label>
              <input
                type="text"
                placeholder="5000"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="input"
              />
              <p className="text-xs text-zinc-500 mt-1">
                The proof will verify: your amount ≥ {threshold || "?"} PDT
              </p>
            </div>
          )}

          {proofType === "range" && (
            <>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Range Min (tokens)</label>
                <input
                  type="text"
                  placeholder="10000"
                  value={rangeMin}
                  onChange={(e) => setRangeMin(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Range Max (tokens)</label>
                <input
                  type="text"
                  placeholder="50000"
                  value={rangeMax}
                  onChange={(e) => setRangeMax(e.target.value)}
                  className="input"
                />
              </div>
            </>
          )}

          {proofType === "source" && (
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Source Address (the DAO / operator)</label>
              <input
                type="text"
                placeholder="0x..."
                value={sourceAddress}
                onChange={(e) => setSourceAddress(e.target.value)}
                className="input font-mono text-xs"
              />
            </div>
          )}

          {proofType === "exact" && (
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">
                Verifier Address (only they can decrypt your exact amount)
              </label>
              <input
                type="text"
                placeholder="0x..."
                value={verifierAddress}
                onChange={(e) => setVerifierAddress(e.target.value)}
                className="input font-mono text-xs"
              />
            </div>
          )}

          {/* Expiry */}
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">
              Expires in: <span className="text-white">{expiryDays} days</span>
            </label>
            <input
              type="range"
              min={1}
              max={365}
              value={expiryDays}
              onChange={(e) => setExpiryDays(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>
        </div>
      )}

      <button
        onClick={() => setStep(3)}
        disabled={!proofType}
        className="btn-primary w-full py-3"
      >
        Next: Grant ProofGate Access →
      </button>
    </div>
  )

  // ── Step 3: Grant ACL to ProofGate ──────────────────────────────────────────
  const renderStep3 = () => (
    <div className="space-y-4">
      <button
        onClick={() => setStep(2)}
        className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        ← Back
      </button>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-white mb-2">
          Step 3: Grant ProofGate Access
        </h2>
        <p className="text-zinc-400 text-sm mb-4">
          Before ProofGate can verify your encrypted amount, it needs ACL access to
          your ciphertext handle. This is done via the SDK's disclose functionality.
        </p>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 mb-5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-zinc-500">ProofGate address</span>
            <span className="text-violet-400 font-mono">{PROOF_GATE_ADDRESS.slice(0, 10)}...</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Proof type</span>
            <span className="text-zinc-300 capitalize">{proofType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Source</span>
            <span className="text-zinc-300 capitalize">{source}</span>
          </div>
        </div>

        {aclGranted ? (
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-600/30 mb-4">
            <p className="text-emerald-400 text-sm font-medium">
              ✅ ACL granted — ProofGate can now verify your encrypted amount
            </p>
            {aclTxHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${aclTxHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-zinc-500 hover:text-zinc-300 mt-1 block"
              >
                View tx ↗
              </a>
            )}
          </div>
        ) : proofType === "source" ? (
          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-600/30 mb-4">
            <p className="text-blue-400 text-sm">
              ℹ Source proofs don't need ACL — no FHE operation required.
            </p>
          </div>
        ) : null}

        <div className="flex gap-3">
          {!aclGranted && proofType !== "source" && (
            <button
              onClick={() => {
                if (source === "disperse" && handle) {
                  discloseDisperse.mutate(
                    { handle: handle as `0x${string}`, party: PROOF_GATE_ADDRESS },
                    {
                      onSuccess: (data: any) => {
                        setAclGranted(true)
                        setAclTxHash(data?.hash || "")
                      },
                    }
                  )
                } else if (source === "vesting" && vestingId) {
                  discloseVesting.mutate(
                    { vestingId: vestingId as `0x${string}`, party: PROOF_GATE_ADDRESS, disclosureType: 0 },
                    {
                      onSuccess: (data: any) => {
                        setAclGranted(true)
                        setAclTxHash(data?.hash || "")
                      },
                    }
                  )
                } else {
                  // Airdrop: grant via disperse disclose (same handle mechanism)
                  discloseDisperse.mutate(
                    { handle: handle as `0x${string}`, party: PROOF_GATE_ADDRESS },
                    {
                      onSuccess: (data: any) => {
                        setAclGranted(true)
                        setAclTxHash(data?.hash || "")
                      },
                    }
                  )
                }
              }}
              disabled={discloseDisperse.isPending || discloseVesting.isPending}
              className="btn-secondary"
            >
              {discloseDisperse.isPending || discloseVesting.isPending
                ? "Granting ACL..."
                : "Grant ProofGate ACL"}
            </button>
          )}

          <button
            onClick={() => setStep(4)}
            disabled={!aclGranted && proofType !== "source"}
            className="btn-primary"
          >
            Issue Proof →
          </button>
        </div>
      </div>
    </div>
  )

  // ── Step 4: Issue proof ─────────────────────────────────────────────────────
  const renderStep4 = () => (
    <div className="space-y-4">
      <button
        onClick={() => setStep(3)}
        className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        ← Back
      </button>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-white mb-2">
          Step 4: Issue Proof On-Chain
        </h2>
        <p className="text-zinc-400 text-sm mb-5">
          Submit a transaction to issue your proof. ProofGate will verify the FHE
          condition and store the proof permanently on Sepolia.
        </p>

        {proofId ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-600/30">
              <p className="text-emerald-400 font-semibold mb-1">🎉 Proof Issued!</p>
              <p className="font-mono text-xs text-zinc-300 break-all">{proofId}</p>
            </div>
            <ProofCard proofId={proofId} />
          </div>
        ) : (
          <>
            {isConfirmed && !proofId && (
              <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-600/30 mb-4">
                <p className="text-blue-400 text-sm font-medium">
                  ⏳ Request submitted — waiting for the Zama oracle to decrypt and finalise your proof.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  The oracle delivers the result in a separate transaction (usually ~30s on Sepolia).
                  Your proof will appear under "My Allocations" once confirmed.
                </p>
              </div>
            )}

            {(isWriting || isConfirming) && (
              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-700 mb-4">
                <p className="text-zinc-400 text-sm">
                  {isWriting ? "⏳ Waiting for signature..." : "⏳ Confirming on-chain..."}
                </p>
              </div>
            )}

            <button
              onClick={() => {
                const distId = distributionId || ("0x" + "0".padStart(64, "0")) as `0x${string}`

                if (proofType === "minimum" && threshold) {
                  const thresholdRaw = parseAmount(threshold)
                  writeContract({
                    address: PROOF_GATE_ADDRESS,
                    abi: PROOF_GATE_ABI,
                    functionName: "requestMinimumProof",
                    args: [
                      handle as `0x${string}`,
                      thresholdRaw,
                      distId as `0x${string}`,
                      BigInt(expiryDays),
                    ],
                  })
                } else if (proofType === "range" && rangeMin && rangeMax) {
                  writeContract({
                    address: PROOF_GATE_ADDRESS,
                    abi: PROOF_GATE_ABI,
                    functionName: "requestRangeProof",
                    args: [
                      handle as `0x${string}`,
                      parseAmount(rangeMin),
                      parseAmount(rangeMax),
                      distId as `0x${string}`,
                      BigInt(expiryDays),
                    ],
                  })
                } else if (proofType === "source" && sourceAddress) {
                  writeContract({
                    address: PROOF_GATE_ADDRESS,
                    abi: PROOF_GATE_ABI,
                    functionName: "issueSourceProof",
                    args: [
                      sourceAddress as `0x${string}`,
                      distId as `0x${string}`,
                      BigInt(expiryDays),
                    ],
                  })
                } else if (proofType === "exact" && verifierAddress) {
                  writeContract({
                    address: PROOF_GATE_ADDRESS,
                    abi: PROOF_GATE_ABI,
                    functionName: "issueExactProof",
                    args: [
                      handle as `0x${string}`,
                      verifierAddress as `0x${string}`,
                      distId as `0x${string}`,
                      BigInt(expiryDays),
                    ],
                  })
                }
              }}
              disabled={isWriting || isConfirming}
              className="btn-primary w-full py-3"
            >
              {isWriting
                ? "Sign Transaction..."
                : isConfirming
                ? "Confirming..."
                : (proofType === "minimum" || proofType === "range")
                ? "Request Proof (oracle verifies)"
                : "Issue Proof On-Chain"}
            </button>
          </>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-1">Generate Proof</h1>
              <p className="text-zinc-400 text-sm">
                Issue a selective disclosure proof for your token allocation.
                Prove what you received without revealing the exact amount.
              </p>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-8">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`
                      w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                      ${s <= step
                        ? "bg-violet-600 text-white"
                        : "bg-zinc-800 text-zinc-500"
                      }
                    `}
                  >
                    {s < step ? "✓" : s}
                  </div>
                  {s < 4 && <div className="w-8 h-px bg-zinc-700" />}
                </div>
              ))}
              <div className="ml-2 text-xs text-zinc-500">
                {["Choose Source", "Proof Type", "Grant ACL", "Issue"][step - 1]}
              </div>
            </div>

            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {step === 4 && renderStep4()}
          </div>
        </main>
      </div>
    </div>
  )
}
