import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"

export default async function AirdropDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold text-white mb-4">Airdrop Campaign</h1>
            <div className="card p-8 text-center">
              <p className="text-zinc-400 text-sm mb-2">Campaign Address:</p>
              <p className="font-mono text-zinc-300 text-xs break-all">{id}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
