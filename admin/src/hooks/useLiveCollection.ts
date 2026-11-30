import { useEffect, useRef, useState } from 'react'
import { collection, limit, onSnapshot, orderBy, query, type DocumentData } from 'firebase/firestore'
import { db } from '../lib/firebase'

/**
 * Real-time Firestore listener. This is what makes a new order "appear automatically"
 * in the admin panel the moment the backend writes it - no refresh, no polling.
 * `newIds` holds documents that arrived after the first load (used to flash the row).
 */
export function useLiveCollection<T extends { id: string }>(name: string, max = 200) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newIds, setNewIds] = useState<Set<string>>(new Set())
  const first = useRef(true)

  useEffect(() => {
    first.current = true
    const q = query(collection(db, name), orderBy('createdAt', 'desc'), limit(max))
    return onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }) as T))
        if (!first.current) {
          const added = snap.docChanges().filter((c) => c.type === 'added').map((c) => c.doc.id)
          if (added.length) {
            setNewIds((prev) => new Set([...prev, ...added]))
            window.dispatchEvent(new CustomEvent('live-added', { detail: { collection: name, ids: added } }))
          }
        }
        first.current = false
        setLoading(false)
        setError(null)
      },
      (err) => {
        setError(err.code === 'permission-denied' ? 'No permission - is this account an ADMIN?' : err.message)
        setLoading(false)
      },
    )
  }, [name, max])

  return { items, loading, error, newIds }
}
