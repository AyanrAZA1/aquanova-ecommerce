import clsx from 'clsx'
import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { toast } from 'sonner'
import {
  Boxes, Droplets, LayoutDashboard, LogOut, PackageCheck, Store, Users, Wrench,
} from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { useLiveCollection } from '../hooks/useLiveCollection'
import { inr } from '../lib/format'
import type { DealerApplication, Order, ServiceBooking } from '../lib/types'

function chime() {
  try {
    const ctx = new AudioContext()
    ;[880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.15)
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.15 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.15 + 0.3)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.15)
      osc.stop(ctx.currentTime + i * 0.15 + 0.35)
    })
  } catch {
    /* audio blocked until first click - fine */
  }
}

export default function Layout() {
  const { profile, logout } = useAuth()
  const orders = useLiveCollection<Order>('orders', 50)
  const dealers = useLiveCollection<DealerApplication>('dealerApplications', 100)
  const bookings = useLiveCollection<ServiceBooking>('serviceBookings', 100)

  // Global "new order" alert, wherever the admin is in the panel
  useEffect(() => {
    const onAdded = (e: Event) => {
      const { collection, ids } = (e as CustomEvent<{ collection: string; ids: string[] }>).detail
      if (collection === 'orders') {
        ids.forEach((id) => {
          const o = orders.items.find((x) => x.id === id)
          toast.success(o ? `New ${o.orderType === 'WHOLESALE' ? 'dealer ' : ''}order ${o.orderNumber}` : 'New order received', {
            description: o ? `${o.userName} - ${inr(o.totalAmount)}` : undefined,
          })
        })
        chime()
      }
      if (collection === 'dealerApplications') toast.info('New dealer application received')
      if (collection === 'serviceBookings') toast.info('New service request received')
    }
    window.addEventListener('live-added', onAdded)
    return () => window.removeEventListener('live-added', onAdded)
  }, [orders.items])

  const newOrders = orders.items.filter((o) => o.status === 'PLACED').length
  const pendingDealers = dealers.items.filter((d) => d.status === 'PENDING').length
  const openTickets = bookings.items.filter((b) => b.status === 'REQUESTED').length

  const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/orders', label: 'Orders', icon: PackageCheck, count: newOrders },
    { to: '/dealers', label: 'Dealers', icon: Store, count: pendingDealers },
    { to: '/service', label: 'Service Desk', icon: Wrench, count: openTickets },
    { to: '/products', label: 'Products', icon: Boxes },
    { to: '/customers', label: 'Customers', icon: Users },
  ]

  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 flex-col bg-ink-950 text-slate-300 md:flex">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/20">
            <Droplets className="size-5 text-white" />
          </div>
          <div>
            <p className="font-bold tracking-tight text-white">AquaNova</p>
            <p className="text-[11px] text-slate-400">Admin Console</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon, end, count }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white',
                )
              }
            >
              <Icon className="size-[18px]" />
              <span className="flex-1">{label}</span>
              {!!count && (
                <span className="rounded-full bg-cyan-500 px-2 py-0.5 text-[10px] font-bold text-white">{count}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="m-3 rounded-2xl bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-bold text-white">
              {(profile?.name ?? 'A').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{profile?.name}</p>
              <p className="truncate text-[11px] text-slate-400">{profile?.email}</p>
            </div>
            <button onClick={logout} title="Sign out" className="rounded-lg p-2 hover:bg-white/10">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-6 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 md:hidden">
            <Droplets className="size-5 text-cyan-600" /> <b>AquaNova Admin</b>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 md:flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Live sync with Firestore
          </div>
          <nav className="flex gap-1 md:hidden">
            {nav.map(({ to, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('rounded-lg p-2', isActive ? 'bg-slate-100 text-cyan-700' : 'text-slate-500')}>
                <Icon className="size-4" />
              </NavLink>
            ))}
          </nav>
          <span className="hidden text-xs text-slate-400 md:block">{new Date().toDateString()}</span>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
