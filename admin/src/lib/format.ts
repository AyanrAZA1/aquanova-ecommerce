import { format, formatDistanceToNow } from 'date-fns'

export const inr = (n?: number | null) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n ?? 0)

/** Accepts a Firestore Timestamp, ISO string or Date */
export function toDate(value: unknown): Date | null {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value === 'string') return new Date(value)
  if (typeof value === 'object' && value !== null && 'toDate' in value) return (value as { toDate: () => Date }).toDate()
  if (typeof value === 'object' && value !== null && 'seconds' in value) return new Date((value as { seconds: number }).seconds * 1000)
  return null
}

export const dateTime = (v: unknown) => {
  const d = toDate(v)
  return d ? format(d, 'dd MMM yyyy, hh:mm a') : '-'
}
export const ago = (v: unknown) => {
  const d = toDate(v)
  return d ? formatDistanceToNow(d, { addSuffix: true }) : '-'
}
export const pretty = (s?: string | null) =>
  (s ?? '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
