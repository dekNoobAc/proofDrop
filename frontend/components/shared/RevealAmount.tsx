"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface RevealAmountProps {
  onReveal: () => Promise<bigint>
  symbol?: string
  label?: string
}

export function RevealAmount({
  onReveal,
  symbol = "PDT",
  label = "Your allocation is encrypted",
}: RevealAmountProps) {
  const [state, setState] = useState<"locked" | "loading" | "revealed">("locked")
  const [amount, setAmount] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  const handleReveal = async () => {
    setState("loading")
    setError(null)
    try {
      const raw = await onReveal()
      // ERC-7984 uses 6 decimals
      const value = Number(raw) / 1_000_000
      setAmount(value.toLocaleString("en-US", { maximumFractionDigits: 6 }))
      setState("revealed")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decryption failed")
      setState("locked")
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-8 rounded-2xl border border-zinc-800 bg-zinc-950">
      <AnimatePresence mode="wait">
        {state === "locked" && (
          <motion.div
            key="locked"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="text-6xl">🔒</div>
            <p className="text-zinc-400 text-sm text-center">{label}</p>
            {error && (
              <p className="text-red-400 text-xs text-center bg-red-950/30 border border-red-800/50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
            <button onClick={handleReveal} className="btn-primary">
              Reveal My Amount
            </button>
          </motion.div>
        )}

        {state === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-6xl"
            >
              🔐
            </motion.div>
            <div className="text-center">
              <p className="text-white font-medium">Decrypting via Zama gateway...</p>
              <p className="text-zinc-500 text-xs mt-1">This takes a few seconds</p>
            </div>
          </motion.div>
        )}

        {state === "revealed" && (
          <motion.div
            key="revealed"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="text-6xl">✅</div>
            <div className="text-center">
              <p className="text-5xl font-bold text-white tabular-nums">
                {amount}
              </p>
              <p className="text-zinc-400 text-sm mt-1">{symbol}</p>
            </div>
            <button
              onClick={() => setState("locked")}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Hide
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
