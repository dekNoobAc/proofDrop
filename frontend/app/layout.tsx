import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ProofDrop — Distribute Privately. Prove Selectively.",
  description:
    "Confidential token distribution and selective disclosure protocol built on Zama Protocol using the TokenOps SDK and ERC-7984.",
  openGraph: {
    title: "ProofDrop",
    description: "Distribute privately. Prove selectively.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-white antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
