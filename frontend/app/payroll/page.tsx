import { Header } from "@/components/layout/Header"
import { Sidebar } from "@/components/layout/Sidebar"
import { PayrollForm } from "@/components/payroll/PayrollForm"

export default function PayrollPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
                <span>💸</span>
                <span>fhe-disperse · Singleton on Sepolia</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Payroll</h1>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
                Send confidential bulk payouts to multiple recipients in one transaction.
                Each amount is individually encrypted via Zama FHE — recipients only see
                their own allocation.
              </p>
            </div>

            <PayrollForm />
          </div>
        </main>
      </div>
    </div>
  )
}
