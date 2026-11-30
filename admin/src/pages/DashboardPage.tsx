import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { AlertTriangle, ArrowUpRight, DatabaseZap, IndianRupee, PackageCheck, Store, Users, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, Button, Card, PageHeader, Spinner } from '../components/ui'
import { useLiveCollection } from '../hooks/useLiveCollection'
import { api, errorMessage } from '../lib/api'
import { ago, inr } from '../lib/format'
import type { Analytics, Order } from '../lib/types'

function Stat({ icon, label, value, hint, accent }: { icon: ReactNode; label: string; value: ReactNode; hint?: string; accent: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <div className={`grid size-11 place-items-center rounded-2xl ${accent}`}>{icon}</div>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const qc = useQueryClient()
  const orders = useLiveCollection<Order>('orders', 8)
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', orders.items.length, orders.items[0]?.id, orders.items[0]?.status],
    queryFn: async () => (await api.get<Analytics>('/admin/analytics')).data,
  })
  const seed = useMutation({
    mutationFn: async () => (await api.post('/admin/seed', null, { params: { overwrite: false } })).data,
    onSuccess: (r: { productsWritten: number; productsSkipped: number }) => {
      toast.success(`Catalog seeded: ${r.productsWritten} added, ${r.productsSkipped} already present`)
      qc.invalidateQueries()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Live overview of the AquaNova store"
        actions={
          data?.totalProducts === 0 && (
            <Button onClick={() => seed.mutate()} loading={seed.isPending}>
              <DatabaseZap className="size-4" /> Seed 60-product catalog
            </Button>
          )
        }
      />
      {isLoading || !data ? (
        <Spinner />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon={<IndianRupee className="size-5 text-emerald-600" />} accent="bg-emerald-50" label="Revenue" value={inr(data.totalRevenue)}
              hint={`Retail ${inr(data.retailRevenue)} · Wholesale ${inr(data.wholesaleRevenue)}`} />
            <Stat icon={<PackageCheck className="size-5 text-blue-600" />} accent="bg-blue-50" label="Orders" value={data.totalOrders}
              hint={`${data.todayOrders} today`} />
            <Stat icon={<Store className="size-5 text-fuchsia-600" />} accent="bg-fuchsia-50" label="Dealers" value={data.dealers}
              hint={`${data.pendingDealerApplications} applications pending`} />
            <Stat icon={<Wrench className="size-5 text-amber-600" />} accent="bg-amber-50" label="Open tickets" value={data.openServiceTickets}
              hint={`${data.customers} customers`} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <Card className="p-5 xl:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Revenue - last 7 days</p>
                  <p className="text-xs text-slate-400">Placed orders, excluding cancelled</p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.revenueLast7Days} margin={{ left: 0, right: 8, top: 8 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip formatter={(v) => inr(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#0891b2" strokeWidth={2.5} fill="url(#rev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <p className="mb-4 font-semibold text-slate-900">Orders by status</p>
              <div className="space-y-3">
                {Object.entries(data.ordersByStatus).length === 0 && <p className="text-sm text-slate-400">No orders yet.</p>}
                {Object.entries(data.ordersByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <Badge value={status} />
                    <span className="text-sm font-semibold text-slate-700">{count}</span>
                  </div>
                ))}
              </div>
              {data.lowStockProducts > 0 && (
                <Link to="/products" className="mt-5 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                  <AlertTriangle className="size-4" /> {data.lowStockProducts} products are low on stock
                </Link>
              )}
            </Card>
          </div>
        </>
      )}

      <Card className="mt-6">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <p className="font-semibold text-slate-900">Latest orders</p>
            <p className="text-xs text-slate-400">Updates in real time from Firestore</p>
          </div>
          <Link to="/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
            View all <ArrowUpRight className="size-4" />
          </Link>
        </div>
        {orders.loading ? (
          <Spinner />
        ) : orders.items.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-sm text-slate-400">
            <Users className="mb-2 size-6" /> Waiting for the first order from the app...
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {orders.items.map((o) => (
              <li key={o.id} className={`flex items-center gap-4 px-5 py-3 ${orders.newIds.has(o.id) ? 'row-new' : ''}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {o.orderNumber} <span className="font-normal text-slate-400">· {o.userName}</span>
                  </p>
                  <p className="text-xs text-slate-400">{o.totalQuantity} items · {ago(o.createdAt)}</p>
                </div>
                <Badge value={o.orderType} />
                <Badge value={o.status} />
                <span className="w-24 text-right text-sm font-semibold">{inr(o.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
