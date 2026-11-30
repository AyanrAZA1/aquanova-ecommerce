import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Users } from 'lucide-react'
import { Badge, Card, Empty, ErrorBox, PageHeader, Spinner, Tabs } from '../components/ui'
import { api, errorMessage } from '../lib/api'
import { ago } from '../lib/format'
import type { UserProfile } from '../lib/types'

type Filter = '' | 'CUSTOMER' | 'DEALER' | 'ADMIN'

export default function CustomersPage() {
  const [role, setRole] = useState<Filter>('')
  const { data, isLoading, error } = useQuery({
    queryKey: ['users', role],
    queryFn: async () => (await api.get<UserProfile[]>('/admin/users', { params: { role: role || undefined } })).data,
  })
  return (
    <div>
      <PageHeader title="Customers" subtitle="Everyone registered in the app" />
      <div className="mb-4">
        <Tabs<Filter> value={role} onChange={setRole} options={[
          { value: '', label: 'All' }, { value: 'CUSTOMER', label: 'Customers' }, { value: 'DEALER', label: 'Dealers' }, { value: 'ADMIN', label: 'Admins' },
        ]} />
      </div>
      <Card className="overflow-hidden">
        {error ? <ErrorBox message={errorMessage(error)} /> : isLoading ? <Spinner /> : !data?.length ? (
          <Empty icon={<Users />} title="No users yet" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((u) => (
                <tr key={u.uid}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan-100 to-blue-100 text-sm font-bold text-blue-700">{(u.name ?? '?').slice(0, 1).toUpperCase()}</div>
                      <div><p className="font-semibold">{u.name}</p>{u.businessName && <p className="text-xs text-fuchsia-600">{u.businessName}</p>}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600"><p>{u.email}</p><p className="text-xs text-slate-400">{u.phone}</p></td>
                  <td className="px-5 py-3"><Badge value={u.role} /></td>
                  <td className="px-5 py-3 text-slate-500">{ago(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
