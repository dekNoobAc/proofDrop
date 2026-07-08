import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"

export default async function PayrollDetailPage({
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
            <div className="mb-6">
              <p className="text-xs text-zinc-500 font-mono mb-1">{id}</p>
              <h1 className="text-2xl font-bold text-white">Payroll Run</h1>
            </div>
            <div className="card p-8 text-center">
              <p className="text-zinc-400 text-sm">
                Payroll run details are stored onchain in ProofDropRegistry.
              </p>
              <p className="text-xs text-zinc-500 mt-2 font-mono break-all">
                Distribution ID: {id}
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
