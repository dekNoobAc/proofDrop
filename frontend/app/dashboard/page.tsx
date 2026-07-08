import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
              <p className="text-zinc-400 text-sm">
                Manage confidential distributions and proofs across all three modes.
              </p>
            </div>

            {/* Three mode cards */}
            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  href: "/payroll",
                  icon: "💸",
                  title: "Payroll",
                  description: "Bulk confidential payouts via fhe-disperse",
                  cta: "New Payroll Run",
                  sdk: "fhe-disperse",
                },
                {
                  href: "/airdrop",
                  icon: "🎯",
                  title: "Airdrop",
                  description: "EIP-712 signed claim campaigns via fhe-airdrop",
                  cta: "New Campaign",
                  sdk: "fhe-airdrop",
                },
                {
                  href: "/grants",
                  icon: "📋",
                  title: "Grants",
                  description: "Confidential vesting schedules via fhe-vesting",
                  cta: "Create Grants",
                  sdk: "fhe-vesting",
                },
              ].map((mode) => (
                <div key={mode.href} className="card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{mode.icon}</span>
                    <div>
                      <h3 className="font-semibold text-white">{mode.title}</h3>
                      <p className="text-xs text-zinc-500 font-mono">{mode.sdk}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 mb-4">{mode.description}</p>
                  <Link href={mode.href} className="btn-primary text-xs w-full text-center block py-2">
                    {mode.cta} →
                  </Link>
                </div>
              ))}
            </div>

            {/* ProofGate */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-1">
                    ProofGate
                  </h2>
                  <p className="text-zinc-400 text-sm">
                    Issue and share selective disclosure proofs for your allocations.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Link
                  href="/proof/generate"
                  className="flex items-center gap-3 p-4 rounded-xl border border-zinc-700 hover:border-violet-500/50 bg-zinc-900/60 hover:bg-zinc-800/60 transition-all group"
                >
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="font-medium text-white text-sm group-hover:text-violet-300 transition-colors">
                      Generate Proof
                    </p>
                    <p className="text-xs text-zinc-500">
                      Min / Range / Source / Exact
                    </p>
                  </div>
                </Link>
                <Link
                  href="/proof/verify"
                  className="flex items-center gap-3 p-4 rounded-xl border border-zinc-700 hover:border-zinc-500 bg-zinc-900/60 hover:bg-zinc-800/60 transition-all group"
                >
                  <span className="text-2xl">🔍</span>
                  <div>
                    <p className="font-medium text-white text-sm">
                      Verify a Proof
                    </p>
                    <p className="text-xs text-zinc-500">Enter a proof ID</p>
                  </div>
                </Link>
                <Link
                  href="/recipient"
                  className="flex items-center gap-3 p-4 rounded-xl border border-zinc-700 hover:border-zinc-500 bg-zinc-900/60 hover:bg-zinc-800/60 transition-all group"
                >
                  <span className="text-2xl">🔐</span>
                  <div>
                    <p className="font-medium text-white text-sm">
                      My Allocations
                    </p>
                    <p className="text-xs text-zinc-500">Decrypt + claim tokens</p>
                  </div>
                </Link>
                <Link
                  href="/faucet"
                  className="flex items-center gap-3 p-4 rounded-xl border border-zinc-700 hover:border-zinc-500 bg-zinc-900/60 hover:bg-zinc-800/60 transition-all group"
                >
                  <span className="text-2xl">🚰</span>
                  <div>
                    <p className="font-medium text-white text-sm">
                      Testnet Faucet
                    </p>
                    <p className="text-xs text-zinc-500">Get CTTT + TTT on Sepolia</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Architecture note */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
              <p className="text-xs text-zinc-500 leading-relaxed">
                <span className="text-zinc-300 font-medium">Zero backend architecture.</span>{" "}
                No Supabase. No database. No API routes storing data. All distribution
                metadata is stored in <span className="font-mono text-violet-400">ProofDropRegistry.sol</span> onchain.
                TokenOps SDK contracts are pre-deployed singletons — ProofDrop only deploys{" "}
                <span className="font-mono text-violet-400">ProofGate.sol</span> and{" "}
                <span className="font-mono text-violet-400">ProofDropRegistry.sol</span>.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
