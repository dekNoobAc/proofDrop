import Link from "next/link"
import { Header } from "@/components/layout/Header"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-hero-glow pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Built on Zama Protocol · TokenOps SDK · ERC-7984
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Distribute privately.
            <br />
            <span className="text-gradient">Prove selectively.</span>
          </h1>

          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Every DAO salary. Every investor allocation. Every team grant.
            All public onchain — until now. ProofDrop encrypts your distributions
            and lets recipients prove what they received, to anyone, without
            revealing the exact amount.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard" className="btn-primary text-base px-8 py-3">
              Open Dashboard →
            </Link>
            <Link
              href="/proof/verify"
              className="btn-secondary text-base px-8 py-3"
            >
              Verify a Proof
            </Link>
          </div>
        </div>
      </section>

      {/* Three modes */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <h2 className="text-center text-2xl font-bold text-white mb-3">
          Three distribution modes. One proof layer.
        </h2>
        <p className="text-center text-zinc-400 mb-12 max-w-xl mx-auto">
          Every distribution type is encrypted via Zama FHE. Recipients can decrypt
          their own allocation, then prove it to anyone without revealing the exact amount.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              href: "/payroll",
              icon: "💸",
              title: "Payroll",
              subtitle: "fhe-disperse",
              description:
                "Confidential bulk payouts. Upload a CSV, disperse to N recipients in one tx. Each amount batch-encrypted — Investor B can't infer Investor A's payout.",
              sdk: "TokenOps fhe-disperse",
              color: "violet",
            },
            {
              href: "/airdrop",
              icon: "🎯",
              title: "Airdrop",
              subtitle: "fhe-airdrop",
              description:
                "Confidential airdrop campaigns. Admin signs EIP-712 claim payloads per recipient. No merkle tree. Recipients claim and decrypt their allocation privately.",
              sdk: "TokenOps fhe-airdrop",
              color: "blue",
            },
            {
              href: "/grants",
              icon: "📋",
              title: "Grants",
              subtitle: "fhe-vesting",
              description:
                "Confidential vesting schedules. Team members see only their own grant. Cliff + linear + revocable — all encrypted. Claim vested tokens as they unlock.",
              sdk: "TokenOps fhe-vesting",
              color: "emerald",
            },
          ].map((mode) => (
            <Link key={mode.href} href={mode.href} className="card-hover p-6 group">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{mode.icon}</span>
                <div>
                  <h3 className="font-bold text-white">{mode.title}</h3>
                  <p className="text-xs text-zinc-500 font-mono">{mode.subtitle}</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                {mode.description}
              </p>
              <p className="text-xs text-zinc-600">{mode.sdk}</p>
              <div className="mt-4 text-violet-400 text-sm group-hover:text-violet-300 transition-colors">
                Get started →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ProofGate */}
      <section className="border-t border-zinc-800 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">
              ProofGate — Selective Disclosure
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              The core innovation. After receiving tokens, generate cryptographic proofs
              that reveal exactly what you choose to reveal — nothing more.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {[
              {
                type: "Minimum",
                icon: "📊",
                example: "I received ≥ $5,000",
                use: "Loan applications, income verification",
              },
              {
                type: "Range",
                icon: "📈",
                example: "I received $10k–$50k",
                use: "Investor disclosure, compliance",
              },
              {
                type: "Source",
                icon: "🏷️",
                example: "I received from CompanyX DAO",
                use: "Employment verification",
              },
              {
                type: "Exact",
                icon: "🔐",
                example: "Exact amount for one verifier",
                use: "Tax authority, auditor",
              },
            ].map((p) => (
              <div key={p.type} className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span>{p.icon}</span>
                  <span className="font-semibold text-white text-sm">{p.type} Proof</span>
                </div>
                <p className="text-violet-400 text-sm font-medium mb-1">
                  &ldquo;{p.example}&rdquo;
                </p>
                <p className="text-xs text-zinc-500">{p.use}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-4">
            <Link href="/proof/generate" className="btn-primary px-8 py-3">
              Generate a Proof →
            </Link>
            <Link href="/proof/verify" className="btn-secondary px-8 py-3">
              Verify a Proof
            </Link>
          </div>
        </div>
      </section>

      {/* vs Phase */}
      <section className="border-t border-zinc-800 py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-center text-2xl font-bold text-white mb-10">
            ProofDrop vs Phase
          </h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-zinc-900/60">
                <tr>
                  <th className="text-left px-5 py-3 text-zinc-400 font-medium" />
                  <th className="text-left px-5 py-3 text-zinc-400 font-medium">Phase</th>
                  <th className="text-left px-5 py-3 text-violet-400 font-medium">ProofDrop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {[
                  ["Backend", "Supabase (centralized)", "100% onchain"],
                  ["Model", "Pull only", "Push + Pull"],
                  ["Proof layer", "None", "Full selective disclosure"],
                  ["SDK products", "1 (airdrop)", "3 (disperse + airdrop + vesting)"],
                  ["Custom contracts", "Yes (reimplements SDK)", "Minimal (ProofGate only)"],
                ].map(([feature, phase, pd]) => (
                  <tr key={feature} className="hover:bg-zinc-800/20">
                    <td className="px-5 py-3 text-zinc-400 font-medium">{feature}</td>
                    <td className="px-5 py-3 text-zinc-500">{phase}</td>
                    <td className="px-5 py-3 text-emerald-400 font-medium">{pd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-500">
            ProofDrop · Built on Zama Protocol + TokenOps SDK + ERC-7984
          </p>
          <div className="flex gap-4 text-xs text-zinc-600">
            <a
              href="https://docs.tokenops.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-400 transition-colors"
            >
              TokenOps Docs
            </a>
            <a
              href="https://docs.zama.ai/fhevm"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-400 transition-colors"
            >
              Zama FHE
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
