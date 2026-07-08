"use client"

import { useCallback, useState } from "react"
import Papa from "papaparse"

export interface CSVRecipient {
  address: `0x${string}`
  amount: bigint
  /** Optional label/name column */
  label?: string
}

interface CSVUploaderProps {
  onParsed: (recipients: CSVRecipient[]) => void
  disabled?: boolean
}

export function CSVUploader({ onParsed, disabled }: CSVUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const parseFile = useCallback(
    (file: File) => {
      setError(null)
      setFileName(file.name)

      Papa.parse<Record<string, string>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const rows = results.data
          const recipients: CSVRecipient[] = []
          const errors: string[] = []

          for (let i = 0; i < rows.length; i++) {
            const row = rows[i]
            // Accept columns: address/wallet/recipient + amount/tokens/value
            const addr =
              row["address"] || row["wallet"] || row["recipient"] || row["Address"] || row["Wallet"]
            const amountStr =
              row["amount"] || row["tokens"] || row["value"] || row["Amount"] || row["Tokens"] || row["Value"]
            const label = row["label"] || row["name"] || row["Label"] || row["Name"] || ""

            if (!addr || !amountStr) {
              errors.push(`Row ${i + 2}: missing address or amount`)
              continue
            }

            if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
              errors.push(`Row ${i + 2}: invalid address "${addr}"`)
              continue
            }

            const amountNum = parseFloat(amountStr.replace(/,/g, ""))
            if (isNaN(amountNum) || amountNum <= 0) {
              errors.push(`Row ${i + 2}: invalid amount "${amountStr}"`)
              continue
            }

            // Convert to raw units (6 decimals for ERC-7984)
            const rawAmount = BigInt(Math.round(amountNum * 1_000_000))

            recipients.push({
              address: addr as `0x${string}`,
              amount: rawAmount,
              label: label || undefined,
            })
          }

          if (errors.length > 0) {
            setError(errors.slice(0, 3).join("\n") + (errors.length > 3 ? `\n...and ${errors.length - 3} more` : ""))
          }

          if (recipients.length > 0) {
            onParsed(recipients)
          }
        },
        error: (err) => {
          setError(`Parse error: ${err.message}`)
        },
      })
    },
    [onParsed]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file && (file.name.endsWith(".csv") || file.type === "text/csv")) {
        parseFile(file)
      } else {
        setError("Please upload a .csv file")
      }
    },
    [parseFile]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) parseFile(file)
    },
    [parseFile]
  )

  return (
    <div className="space-y-3">
      <label
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all
          ${isDragging
            ? "border-violet-500 bg-violet-500/10"
            : "border-zinc-700 hover:border-zinc-500 bg-zinc-900/50"
          }
          ${disabled ? "opacity-50 pointer-events-none" : ""}
        `}
      >
        <input
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleChange}
          disabled={disabled}
        />
        <div className="text-3xl">{fileName ? "📄" : "📁"}</div>
        <div className="text-center">
          {fileName ? (
            <>
              <p className="text-sm text-white font-medium">{fileName}</p>
              <p className="text-xs text-zinc-500 mt-0.5">Click to replace</p>
            </>
          ) : (
            <>
              <p className="text-sm text-zinc-300">
                Drop CSV here or <span className="text-violet-400">browse</span>
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                Columns: <code className="font-mono">address, amount</code> (optional: label)
              </p>
            </>
          )}
        </div>
      </label>

      {/* CSV format example */}
      <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800">
        <p className="text-xs text-zinc-500 font-mono">
          address,amount,label<br />
          0xABC...123,500,Alice<br />
          0xDEF...456,1200,Bob
        </p>
      </div>

      {error && (
        <div className="px-3 py-2 rounded-lg bg-red-950/30 border border-red-800/50">
          <p className="text-xs text-red-400 font-mono whitespace-pre-line">{error}</p>
        </div>
      )}
    </div>
  )
}
