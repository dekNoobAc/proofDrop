"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const modes = [
  {
    href: "/payroll",
    label: "Payroll",
    description: "Confidential bulk payouts",
    icon: "💸",
    sdk: "fhe-disperse",
  },
  {
    href: "/airdrop",
    label: "Airdrop",
    description: "Community distributions",
    icon: "🎯",
    sdk: "fhe-airdrop",
  },
  {
    href: "/grants",
    label: "Grants",
    description: "Team token vesting",
    icon: "📋",
    sdk: "fhe-vesting",
  },
]

const tools = [
  { href: "/recipient", label: "My Allocations", icon: "🔐" },
  { href: "/proof/generate", label: "Generate Proof", icon: "✅" },
  { href: "/proof/verify", label: "Verify Proof", icon: "🔍" },
  { href: "/faucet", label: "Testnet Faucet", icon: "🚰" },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 border-r border-zinc-800 bg-zinc-950/60 min-h-screen pt-16">
      <div className="p-4 pt-6 flex flex-col gap-6">
        {/* Distribution Modes */}
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-2 mb-2">
            Distribute
          </p>
          <div className="flex flex-col gap-0.5">
            {modes.map((mode) => (
              <Link
                key={mode.href}
                href={mode.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group",
                  pathname.startsWith(mode.href)
                    ? "bg-violet-600/20 text-violet-300 border border-violet-600/30"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                )}
              >
                <span className="text-base">{mode.icon}</span>
                <div className="min-w-0">
                  <div className="font-medium leading-none mb-0.5">{mode.label}</div>
                  <div className="text-xs text-zinc-500 group-hover:text-zinc-400 truncate">
                    {mode.description}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Tools */}
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-2 mb-2">
            Tools
          </p>
          <div className="flex flex-col gap-0.5">
            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all",
                  pathname.startsWith(tool.href)
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                )}
              >
                <span className="text-base">{tool.icon}</span>
                <span className="font-medium">{tool.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* SDK badge */}
        <div className="mt-auto pt-4 border-t border-zinc-800">
          <div className="px-3 py-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <p className="text-xs text-zinc-500 font-medium mb-1">Powered by</p>
            <div className="flex flex-wrap gap-1">
              {["TokenOps SDK", "Zama FHE", "ERC-7984"].map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
