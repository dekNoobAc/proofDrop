"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { WalletConnect } from "@/components/shared/WalletConnect"
import { cn } from "@/lib/utils"

export function Header() {
  const pathname = usePathname()

  const isLanding = pathname === "/"

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 border-b border-zinc-800/60 backdrop-blur-md",
        isLanding ? "bg-zinc-950/60" : "bg-zinc-950/90"
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-7 w-7 rounded-lg bg-violet-600 flex items-center justify-center group-hover:bg-violet-500 transition-colors">
            <span className="text-white text-xs font-bold">PD</span>
          </div>
          <span className="font-bold text-white text-base tracking-tight">
            ProofDrop
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/payroll">Payroll</NavLink>
          <NavLink href="/airdrop">Airdrop</NavLink>
          <NavLink href="/grants">Grants</NavLink>
          <NavLink href="/recipient">My Allocations</NavLink>
        </nav>

        {/* Right: wallet + faucet */}
        <div className="flex items-center gap-3">
          <Link
            href="/faucet"
            className="hidden sm:block text-xs text-zinc-400 hover:text-violet-400 transition-colors font-medium px-3 py-1.5 rounded-lg hover:bg-zinc-800"
          >
            Faucet
          </Link>
          <WalletConnect />
        </div>
      </div>
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = pathname.startsWith(href) && href !== "/"

  return (
    <Link
      href={href}
      className={cn(
        "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
        isActive
          ? "text-white bg-zinc-800"
          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
      )}
    >
      {children}
    </Link>
  )
}
