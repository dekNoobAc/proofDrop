"use client"

import { motion } from "framer-motion"

interface EncryptionLoaderProps {
  message?: string
}

export function EncryptionLoader({
  message = "Encrypting via Zama FHE...",
}: EncryptionLoaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4 p-8"
    >
      {/* Animated lock */}
      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 rounded-full border-2 border-violet-500/30 border-t-violet-500"
        />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">
          🔐
        </div>
      </div>

      {/* Message */}
      <div className="text-center">
        <p className="text-white font-medium">{message}</p>
        <p className="text-zinc-500 text-sm mt-1">
          Plaintext never leaves your browser
        </p>
      </div>

      {/* Animated dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
            className="w-1.5 h-1.5 rounded-full bg-violet-500"
          />
        ))}
      </div>
    </motion.div>
  )
}
