import { useState } from 'react'
import { toast } from 'sonner'
import { CalendarClock, MapPin, Phone, Wrench } from 'lucide-react'
import { Badge, Button, Card, Drawer, Empty, ErrorBox, Input, PageHeader, Select, Spinner, Tabs, Textarea } from '../components/ui'
import { useLiveCollection } from '../hooks/useLiveCollection'
import { api, errorMessage } from '../lib/api'
import { ago, pretty } from '../lib/format'
import type { ServiceBooking } from '../lib/types'

type Filter = 'OPEN' | 'COMPLETED' | 'CANCELLED' | 'ALL'
const OPEN = ['REQUESTED', 'ASSIGNED', 'IN_PROGRESS']

export default function ServiceDeskPage() {
  const { items, loading, error, newIds } = useLiveCollection<ServiceBooking>('serviceBookings', 300)
  const [filter, setFilter] = useState<Filter>('OPEN')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState({ status: '', technicianName: '', technicianPhone: '', adminNote: '' })
  const [saving, setSaving] = useState(false)
  const selected = items.find((b) => b.id === selectedId) ?? null
  const list = items.filter((b) =>
    filter === 'ALL' ? true : filter === 'OPEN' ? OPEN.includes(b.status) : b.status === filter)

  const open = (b: ServiceBooking) => {
    setSelectedId(b.id)
    setForm({
      status: b.status === 'REQUESTED' ? 'ASSIGNED' : b.status,
      technicianName: b.technicianName ?? '',
      technicianPhone: b.technicianPhone ?? '',
      adminNote: b.adminNote ?? '',
    })
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await api.put(`/admin/service-bookings/${selected.id}`, form)
      toast.success(`Ticket ${selected.ticketNumber} updated`)
      setSelectedId(null)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Service Desk" subtitle="Installation, repair, filter change & AMC requests" />
      <div className="mb-4">
        <Tabs<Filter> value={filter} onChange={setFilter} options={[
          { value: 'OPEN', label: 'Open', count: items.filter((b) => OPEN.includes(b.status)).length },
          { value: 'COMPLETED', label: 'Completed' },
          { value: 'CANCELLED', label: 'Cancelled' },
          { value: 'ALL', label: 'All', count: items.length },
        ]} />
      </div>
      <Card className="overflow-hidden">
        {error ? <ErrorBox message={error} /> : loading ? <Spinner /> : list.length === 0 ? (
          <Empty icon={<Wrench />} title="No tickets" text="Service requests booked from the app show up here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((b) => (
              <li key={b.id} onClick={() => open(b)} className={`flex cursor-pointer flex-wrap items-center gap-4 px-5 py-4 hover:bg-slate-50 ${newIds.has(b.id) ? 'row-new' : ''}`}>
                <div className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-600"><Wrench className="size-5" /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{pretty(b.serviceType)} · <span className="font-normal text-slate-500">{b.productName}</span></p>
                  <p className="text-xs text-slate-400">{b.ticketNumber} · {b.userName} · {b.address?.city} · {ago(b.createdAt)}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500"><CalendarClock className="size-4" />{b.preferredDate} · {b.timeSlot}</div>
                {b.technicianName && <span className="text-xs text-slate-500">👷 {b.technicianName}</span>}
                <Badge value={b.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected && <div className="flex items-center gap-2"><p className="text-lg font-bold">{selected.ticketNumber}</p><Badge value={selected.status} /></div>}
        footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setSelectedId(null)}>Close</Button><Button loading={saving} onClick={save}>Save & notify customer</Button></div>}
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-semibold">{pretty(selected.serviceType)} — {selected.productName}</p>
              {selected.issueDescription && <p className="mt-1 text-slate-600">{selected.issueDescription}</p>}
              <p className="mt-3 flex items-center gap-1 text-slate-600"><CalendarClock className="size-4" /> {selected.preferredDate}, {selected.timeSlot}</p>
              <p className="mt-1 flex items-center gap-1 text-slate-600"><Phone className="size-4" /> {selected.userName} · {selected.phone}</p>
              <p className="mt-1 flex items-start gap-1 text-slate-600"><MapPin className="mt-0.5 size-4 shrink-0" />
                {[selected.address?.line1, selected.address?.line2, selected.address?.city, selected.address?.pincode].filter(Boolean).join(', ')}</p>
            </div>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {['REQUESTED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Technician name" value={form.technicianName} onChange={(e) => setForm({ ...form, technicianName: e.target.value })} />
              <Input label="Technician phone" value={form.technicianPhone} onChange={(e) => setForm({ ...form, technicianPhone: e.target.value })} />
            </div>
            <Textarea label="Note to customer" value={form.adminNote} onChange={(e) => setForm({ ...form, adminNote: e.target.value })} />
          </div>
        )}
      </Drawer>
    </div>
  )
}
