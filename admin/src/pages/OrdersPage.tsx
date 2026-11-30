import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CreditCard, MapPin, PackageCheck, Phone, Search } from 'lucide-react'
import { Badge, Button, Card, Drawer, Empty, ErrorBox, Input, PageHeader, Spinner, Tabs, Textarea, Thumb } from '../components/ui'
import { useLiveCollection } from '../hooks/useLiveCollection'
import { api, errorMessage } from '../lib/api'
import { ago, dateTime, inr, pretty } from '../lib/format'
import type { Order } from '../lib/types'

const NEXT: Record<string, string[]> = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  PAYMENT_PENDING: ['CANCELLED'],
}

type Filter = 'ALL' | 'ACTIVE' | 'DELIVERED' | 'CANCELLED' | 'WHOLESALE'

export default function OrdersPage() {
  const { items, loading, error, newIds } = useLiveCollection<Order>('orders', 300)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const selected = items.find((o) => o.id === selectedId) ?? null

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((o) => {
      if (filter === 'ACTIVE' && ['DELIVERED', 'CANCELLED', 'PAYMENT_FAILED'].includes(o.status)) return false
      if (filter === 'DELIVERED' && o.status !== 'DELIVERED') return false
      if (filter === 'CANCELLED' && o.status !== 'CANCELLED') return false
      if (filter === 'WHOLESALE' && o.orderType !== 'WHOLESALE') return false
      if (!q) return true
      return [o.orderNumber, o.userName, o.userEmail, o.userPhone, o.businessName].some((v) => v?.toLowerCase().includes(q))
    })
  }, [items, filter, search])

  const updateStatus = async (status: string) => {
    if (!selected) return
    setBusy(status)
    try {
      await api.put(`/admin/orders/${selected.id}/status`, { status, note: note || undefined })
      toast.success(`Order ${selected.orderNumber} → ${pretty(status)}`)
      setNote('')
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Customer & dealer orders - new orders appear here automatically"
        actions={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Search order, name, phone" value={search} onChange={(e) => setSearch(e.target.value)} className="w-72 pl-9" />
          </div>
        }
      />
      <div className="mb-4">
        <Tabs<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: 'All', count: items.length },
            { value: 'ACTIVE', label: 'Active' },
            { value: 'WHOLESALE', label: 'Wholesale' },
            { value: 'DELIVERED', label: 'Delivered' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
      </div>

      <Card className="overflow-hidden">
        {error ? (
          <ErrorBox message={error} />
        ) : loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <Empty icon={<PackageCheck />} title="No orders here" text="Place an order from the mobile app - it will show up instantly." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((o) => (
                  <tr key={o.id} onClick={() => setSelectedId(o.id)}
                    className={`cursor-pointer transition hover:bg-slate-50 ${newIds.has(o.id) ? 'row-new' : ''}`}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{o.orderNumber}</p>
                      <p className="text-xs text-slate-400">{ago(o.createdAt)} · {o.totalQuantity} items</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-700">{o.businessName || o.userName}</p>
                      <p className="text-xs text-slate-400">{o.address?.city}</p>
                    </td>
                    <td className="px-5 py-3.5"><Badge value={o.orderType} /></td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-slate-600">{o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'}</p>
                      <Badge value={o.paymentStatus} className="mt-1" />
                    </td>
                    <td className="px-5 py-3.5"><Badge value={o.status} /></td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900">{inr(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={
          selected && (
            <div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold">{selected.orderNumber}</p>
                <Badge value={selected.status} />
              </div>
              <p className="text-xs text-slate-400">{dateTime(selected.createdAt)}</p>
            </div>
          )
        }
        footer={
          selected && (NEXT[selected.status]?.length ? (
            <div className="space-y-3">
              <Textarea placeholder="Note for the customer (optional)" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
              <div className="flex flex-wrap gap-2">
                {NEXT[selected.status].map((s) => (
                  <Button key={s} variant={s === 'CANCELLED' ? 'danger' : 'primary'} loading={busy === s} onClick={() => updateStatus(s)}>
                    Mark {pretty(s)}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">This order is {pretty(selected.status).toLowerCase()} - no further actions.</p>
          ))
        }
      >
        {selected && (
          <div className="space-y-6">
            <section className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-400">Customer</p>
                <p className="mt-1 font-semibold">{selected.userName}</p>
                {selected.businessName && <p className="text-xs text-fuchsia-600">{selected.businessName}</p>}
                <p className="text-xs text-slate-500">{selected.userEmail}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Phone className="size-3" /> {selected.userPhone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-400">Payment</p>
                <p className="mt-1 flex items-center gap-1 font-semibold"><CreditCard className="size-4" /> {selected.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'}</p>
                <Badge value={selected.paymentStatus} className="mt-1" />
                {selected.razorpayPaymentId && <p className="mt-1 truncate text-[11px] text-slate-400">{selected.razorpayPaymentId}</p>}
              </div>
            </section>

            <section className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400"><MapPin className="size-3" /> Delivery address</p>
              <p className="mt-1 text-sm font-medium">{selected.address?.fullName} · {selected.address?.phone}</p>
              <p className="text-sm text-slate-600">
                {[selected.address?.line1, selected.address?.line2, selected.address?.landmark, selected.address?.city, selected.address?.state, selected.address?.pincode].filter(Boolean).join(', ')}
              </p>
              {selected.address?.latitude && (
                <a className="mt-1 inline-block text-xs font-semibold text-cyan-700" target="_blank" rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${selected.address.latitude}&mlon=${selected.address.longitude}#map=17/${selected.address.latitude}/${selected.address.longitude}`}>
                  Open on map ↗
                </a>
              )}
            </section>

            <section>
              <p className="mb-2 text-sm font-semibold">Items</p>
              <ul className="space-y-2">
                {selected.items.map((it) => (
                  <li key={it.productId} className="flex items-center gap-3 rounded-xl p-2 ring-1 ring-slate-100">
                    <Thumb src={it.imageUrl} alt={it.name} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{it.name}</p>
                      <p className="text-xs text-slate-400">{inr(it.unitPrice)} × {it.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold">{inr(it.lineTotal)}</p>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between text-slate-500"><dt>Subtotal</dt><dd>{inr(selected.subtotal)}</dd></div>
                <div className="flex justify-between text-slate-500"><dt>Delivery</dt><dd>{selected.deliveryFee ? inr(selected.deliveryFee) : 'Free'}</dd></div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold"><dt>Total</dt><dd>{inr(selected.totalAmount)}</dd></div>
              </dl>
              {selected.notes && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Note: {selected.notes}</p>}
            </section>

            <section>
              <p className="mb-3 text-sm font-semibold">Timeline</p>
              <ol className="relative ml-2 space-y-4 border-l border-slate-200 pl-5">
                {[...(selected.statusHistory ?? [])].reverse().map((ev, i) => (
                  <li key={i} className="relative">
                    <span className={`absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-white ${i === 0 ? 'bg-cyan-500' : 'bg-slate-300'}`} />
                    <p className="text-sm font-semibold">{pretty(ev.status)}</p>
                    {ev.note && <p className="text-xs text-slate-500">{ev.note}</p>}
                    <p className="text-[11px] text-slate-400">{dateTime(ev.at)}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </Drawer>
    </div>
  )
}
