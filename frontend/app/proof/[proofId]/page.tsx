import { Header } from "@/components/layout/Header"
import { VerificationPage } from "@/components/proof/VerificationPage"

export default async function ProofVerifyPage({
  params,
}: {
  params: Promise<{ proofId: string }>
}) {
  const { proofId } = await params
  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-lg mx-auto mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs mb-4">
            <span>🔍</span>
            ProofGate Verification · Sepolia
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Proof Verification</h1>
          <p className="text-zinc-400 text-sm">
            This proof was issued via ProofGate — a ZK-enforced selective disclosure
            contract on Zama Protocol. No offchain trust required.
          </p>
        </div>

        <VerificationPage proofId={proofId as `0x${string}`} />

        <div className="mt-8 text-center">
          <p className="text-xs text-zinc-600">
            ProofDrop · Built on Zama Protocol + TokenOps SDK + ERC-7984
          </p>
        </div>
      </main>
    </div>
  )
}
