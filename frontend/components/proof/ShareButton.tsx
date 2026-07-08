"use client"

import { useState } from "react"
import { copyToClipboard, truncateBytes32 } from "@/lib/utils"

interface ShareButtonProps {
  url: string
  proofId: `0x${string}`
}

export function ShareButton({ url, proofId }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(url)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-violet-400 transition-colors px-3 py-1.5 rounded-lg border border-zinc-700 hover:border-violet-500/50"
    >
      {copied ? (
        <>
          <span>✓</span>
          <span>Copied!</span>
        </>
      ) : (
        <>
          <span>🔗</span>
          <span>Share Proof</span>
        </>
      )}
    </button>
  )
}
