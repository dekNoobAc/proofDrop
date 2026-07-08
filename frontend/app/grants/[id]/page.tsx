import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { VestingCard } from "@/components/grants/VestingCard"

export default async function GrantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  // Example static props for demo
  const now = Math.floor(Date.now() / 1000)
  const startTs = now - 6 * 30 * 86400 // 6 months ago
  const endTs = startTs + 48 * 30 * 86400 // 4 year total

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white mb-1">
                Vesting Position
              </h1>
              <p className="font-mono text-xs text-zinc-500 break-all">{id}</p>
            </div>

            <div className="card p-8 text-center">
              <p className="text-zinc-400 text-sm">
                Connect your wallet to view and claim this vesting position.
              </p>
              <p className="text-xs text-zinc-600 mt-2 font-mono break-all">
                Vesting ID: {id}
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
