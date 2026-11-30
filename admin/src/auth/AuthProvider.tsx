import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onIdTokenChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { api } from '../lib/api'
import type { UserProfile } from '../lib/types'

type AuthState = {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(
    () =>
      onIdTokenChanged(auth, async (u) => {
        setUser(u)
        if (!u) {
          setProfile(null)
          setLoading(false)
          return
        }
        try {
          const { data } = await api.get<UserProfile>('/auth/me')
          setProfile(data)
          // role claim is used by Firestore security rules for the live listeners
          const token = await u.getIdTokenResult()
          if (data.role === 'ADMIN' && token.claims.role !== 'ADMIN') await u.getIdToken(true)
        } catch {
          setProfile(null)
        } finally {
          setLoading(false)
        }
      }),
    [],
  )

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      setLoading(false)
      throw e
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout: () => signOut(auth) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
