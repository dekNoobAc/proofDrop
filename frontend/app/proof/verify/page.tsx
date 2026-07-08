"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { VerificationPage } from "@/components/proof/VerificationPage"

export default function VerifyPage() {
  const router = useRouter()
  const [proofId, setProofId] = useState("")
  const [submitted, setSubmitted] = useState<`0x${string}` | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (proofId && proofId.startsWith("0x") && proofId.length === 66) {
      setSubmitted(proofId as `0x${string}`)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Verify a Proof</h1>
              <p className="text-zinc-400 text-sm">
                Enter a proof ID to verify it on-chain. No wallet required for verification.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="card p-6 space-y-4 mb-8">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Proof ID (bytes32)
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={proofId}
                  onChange={(e) => {
                    setProofId(e.target.value)
                    setSubmitted(null)
                  }}
                  className="input font-mono text-sm"
                />
                {proofId && !proofId.startsWith("0x") && (
                  <p className="text-xs text-red-400 mt-1">Must start with 0x</p>
                )}
                {proofId && proofId.startsWith("0x") && proofId.length !== 66 && (
                  <p className="text-xs text-zinc-500 mt-1">
                    {proofId.length}/66 characters
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!proofId || proofId.length !== 66}
                className="btn-primary w-full py-3"
              >
                Verify Proof
              </button>
            </form>

            {submitted && (
              <VerificationPage proofId={submitted} />
            )}

            {/* Example / how it works */}
            {!submitted && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-white mb-3">
                  How ProofGate works
                </h3>
                <div className="space-y-3 text-sm text-zinc-400">
                  <p>
                    1. Token holder receives an encrypted allocation via ProofDrop (payroll,
                    airdrop, or vesting).
                  </p>
                  <p>
                    2. They choose a proof type (minimum, range, source, or exact) and issue
                    a proof via ProofGate.sol on Sepolia.
                  </p>
                  <p>
                    3. The proof is stored onchain as a <code className="font-mono text-xs text-violet-400">bytes32</code> ID.
                    A shareable link is generated.
                  </p>
                  <p>
                    4. Anyone with the link can verify: was the condition true? The exact
                    amount remains confidential.
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
