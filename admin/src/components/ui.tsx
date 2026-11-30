import clsx from 'clsx'
import { Loader2, X } from 'lucide-react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { pretty } from '../lib/format'

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md'
  loading?: boolean
}) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none',
        size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm',
        {
          primary: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm shadow-blue-500/30 hover:brightness-110',
          secondary: 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
          ghost: 'text-slate-600 hover:bg-slate-100',
          danger: 'bg-rose-600 text-white hover:bg-rose-700',
          success: 'bg-emerald-600 text-white hover:bg-emerald-700',
        }[variant],
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx('rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-sm', className)}>{children}</div>
}

export function Input({ label, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-semibold text-slate-500">{label}</span>}
      <input
        {...props}
        className={clsx(
          'h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10',
          className,
        )}
      />
    </label>
  )
}

export function Textarea({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-semibold text-slate-500">{label}</span>}
      <textarea
        {...props}
        className="min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
      />
    </label>
  )
}

export function Select({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-semibold text-slate-500">{label}</span>}
      <select
        {...props}
        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
      >
        {children}
      </select>
    </label>
  )
}

const tone: Record<string, string> = {
  PLACED: 'bg-blue-50 text-blue-700 ring-blue-200',
  CONFIRMED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  PACKED: 'bg-violet-50 text-violet-700 ring-violet-200',
  SHIPPED: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  OUT_FOR_DELIVERY: 'bg-sky-50 text-sky-700 ring-sky-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-200',
  PAYMENT_FAILED: 'bg-rose-50 text-rose-700 ring-rose-200',
  FAILED: 'bg-rose-50 text-rose-700 ring-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  PAYMENT_PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  COD_PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  REFUND_PENDING: 'bg-orange-50 text-orange-700 ring-orange-200',
  REQUESTED: 'bg-amber-50 text-amber-700 ring-amber-200',
  ASSIGNED: 'bg-blue-50 text-blue-700 ring-blue-200',
  IN_PROGRESS: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  WHOLESALE: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200',
  RETAIL: 'bg-slate-50 text-slate-600 ring-slate-200',
  DEALER: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200',
  ADMIN: 'bg-slate-900 text-white ring-slate-900',
  CUSTOMER: 'bg-slate-50 text-slate-600 ring-slate-200',
}

export function Badge({ value, className }: { value?: string | null; className?: string }) {
  if (!value) return null
  return (
    <span
      className={clsx(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
        tone[value] ?? 'bg-slate-50 text-slate-600 ring-slate-200',
        className,
      )}
    >
      {pretty(value)}
    </span>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
      <Loader2 className="size-5 animate-spin" /> {label ?? 'Loading...'}
    </div>
  )
}

export function Empty({ icon, title, text }: { icon: ReactNode; title: string; text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-3 grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">{icon}</div>
      <p className="font-semibold text-slate-700">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-400">{text}</p>}
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  return <div className="m-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-200">{message}</div>
}

export function Drawer({ open, onClose, title, children, footer }: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fade-in absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="drawer relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="min-w-0">{title}</div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">{footer}</footer>}
      </aside>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Tabs<T extends string>({ value, onChange, options }: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; count?: number }[]
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
            value === o.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="ml-1.5 text-slate-400">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Thumb({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  return src ? (
    <img src={src} alt={alt} className={clsx('rounded-xl bg-slate-100 object-cover', className ?? 'size-10')} loading="lazy" />
  ) : (
    <div className={clsx('grid place-items-center rounded-xl bg-gradient-to-br from-cyan-50 to-blue-100 text-[10px] font-bold text-blue-500', className ?? 'size-10')}>
      {alt.slice(0, 2).toUpperCase()}
    </div>
  )
}
