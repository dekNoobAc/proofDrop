import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format a raw ERC-7984 amount (6 decimals) to a human-readable string */
export function formatAmount(raw: bigint, decimals = 6, symbol = "CTTT"): string {
  const whole = raw / BigInt(10 ** decimals)
  const frac = raw % BigInt(10 ** decimals)
  const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "")
  const formatted = fracStr ? `${whole}.${fracStr}` : whole.toString()
  return symbol ? `${Number(formatted).toLocaleString()} ${symbol}` : Number(formatted).toLocaleString()
}

/** Parse a human-readable amount string to raw bigint (6 decimals) */
export function parseAmount(value: string, decimals = 6): bigint {
  const [whole, frac = ""] = value.replace(/,/g, "").split(".")
  const fracPadded = frac.slice(0, decimals).padEnd(decimals, "0")
  return BigInt(whole || "0") * BigInt(10 ** decimals) + BigInt(fracPadded)
}

/** Truncate an address for display */
export function truncateAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`
}

/** Truncate a bytes32 for display */
export function truncateBytes32(hash: string, chars = 6): string {
  return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`
}

/** Convert bytes32 / bigint to a hex string padded to 32 bytes */
export function toBytes32(value: string | bigint): `0x${string}` {
  if (typeof value === "bigint") {
    return `0x${value.toString(16).padStart(64, "0")}` as `0x${string}`
  }
  return value as `0x${string}`
}

/** Format unix timestamp to locale date string */
export function formatDate(timestamp: number | bigint): string {
  const ts = typeof timestamp === "bigint" ? Number(timestamp) : timestamp
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

/** Format seconds duration to readable string */
export function formatDuration(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const months = Math.floor(days / 30)
  const years = Math.floor(months / 12)
  if (years > 0) return `${years} year${years > 1 ? "s" : ""}`
  if (months > 0) return `${months} month${months > 1 ? "s" : ""}`
  if (days > 0) return `${days} day${days > 1 ? "s" : ""}`
  return `${seconds}s`
}

/** Proof type label */
export const PROOF_TYPE_LABELS: Record<number, string> = {
  0: "Minimum",
  1: "Range",
  2: "Source",
  3: "Exact",
}

/** Distribution type label */
export const DISTRIBUTION_TYPE_LABELS: Record<number, string> = {
  0: "Payroll",
  1: "Airdrop",
  2: "Grants",
}

/** Distribution type enum value */
export const DISTRIBUTION_TYPE: Record<string, number> = {
  DISPERSE: 0,
  AIRDROP: 1,
  VESTING: 2,
}

/** 1 token in raw units (6 decimals) */
export const ONE_TOKEN = 1_000_000n

/** Copy text to clipboard */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Sleep (for demo flows) */
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
