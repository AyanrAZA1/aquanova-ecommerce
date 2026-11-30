import { useState } from 'react'
import { toast } from 'sonner'
import { Building2, Check, MapPin, Phone, Store, X } from 'lucide-react'
import { Badge, Button, Card, Empty, ErrorBox, PageHeader, Spinner, Tabs, Textarea } from '../components/ui'
import { useLiveCollection } from '../hooks/useLiveCollection'
import { api, errorMessage } from '../lib/api'
import { ago } from '../lib/format'
import type { DealerApplication } from '../lib/types'

type Filter = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'

export default function DealersPage() {
  const { items, loading, error, newIds } = useLiveCollection<DealerApplication>('dealerApplications', 200)
  const [filter, setFilter] = useState<Filter>('PENDING')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const list = items.filter((a) => filter === 'ALL' || a.status === filter)
  const count = (s: Filter) => items.filter((a) => s === 'ALL' || a.status === s).length

  const decide = async (a: DealerApplication, action: 'approve' | 'reject') => {
    setBusy(a.id + action)
    try {
      await api.put(`/admin/dealer-applications/${a.id}/${action}`, { note: notes[a.id] || undefined })
      toast.success(action === 'approve' ? `${a.businessName} is now a dealer` : `Application from ${a.businessName} rejected`)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <PageHeader title="Dealers" subtitle="Approve businesses to unlock wholesale prices in the app" />
      <div className="mb-4">
        <Tabs<Filter>
          value={filter}
          onChange={setFilter}
          options={(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as Filter[]).map((v) => ({ value: v, label: v === 'ALL' ? 'All' : v[0] + v.slice(1).toLowerCase(), count: count(v) }))}
        />
      </div>
      {error ? (
        <ErrorBox message={error} />
      ) : loading ? (
        <Spinner />
      ) : list.length === 0 ? (
        <Card><Empty icon={<Store />} title="No applications" text="Dealer applications submitted from the app appear here." /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((a) => (
            <Card key={a.id} className={`p-5 ${newIds.has(a.id) ? 'row-new' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-11 place-items-center rounded-2xl bg-fuchsia-50 text-fuchsia-600">
                    <Building2 className="size-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{a.businessName}</p>
                    <p className="text-xs text-slate-500">{a.name} · {a.email}</p>
                  </div>
                </div>
                <Badge value={a.status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-[11px] font-semibold uppercase text-slate-400">Phone</dt><dd className="flex items-center gap-1"><Phone className="size-3" />{a.phone}</dd></div>
                <div><dt className="text-[11px] font-semibold uppercase text-slate-400">GSTIN</dt><dd>{a.gstNumber || '—'}</dd></div>
                <div><dt className="text-[11px] font-semibold uppercase text-slate-400">City</dt><dd className="flex items-center gap-1"><MapPin className="size-3" />{a.city}</dd></div>
                <div><dt className="text-[11px] font-semibold uppercase text-slate-400">In business</dt><dd>{a.yearsInBusiness || '—'}</dd></div>
                <div className="col-span-2"><dt className="text-[11px] font-semibold uppercase text-slate-400">Address</dt><dd className="text-slate-600">{a.businessAddress}</dd></div>
                {a.message && <div className="col-span-2 rounded-xl bg-slate-50 p-3 text-slate-600">“{a.message}”</div>}
              </dl>
              <p className="mt-3 text-xs text-slate-400">Applied {ago(a.createdAt)}</p>
              {a.status === 'PENDING' ? (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <Textarea placeholder="Note (optional, sent to the applicant)" rows={2} value={notes[a.id] ?? ''}
                    onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                  <div className="flex gap-2">
                    <Button variant="success" loading={busy === a.id + 'approve'} onClick={() => decide(a, 'approve')}><Check className="size-4" /> Approve</Button>
                    <Button variant="secondary" loading={busy === a.id + 'reject'} onClick={() => decide(a, 'reject')}><X className="size-4" /> Reject</Button>
                  </div>
                </div>
              ) : a.adminNote ? (
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">Admin note: {a.adminNote}</p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
