import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { Droplets, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { Button, Input } from '../components/ui'
import { firebaseConfigured } from '../lib/firebase'

export default function LoginPage() {
  const { user, profile, loading, login, logout } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user && profile?.role === 'ADMIN') return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      const code = (err as { code?: string }).code ?? ''
      setError(code.includes('invalid') || code.includes('wrong') || code.includes('not-found')
        ? 'Incorrect email or password'
        : 'Could not sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const notAdmin = user && !loading && profile && profile.role !== 'ADMIN'

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <div className="absolute -left-24 -top-24 size-96 rounded-full bg-cyan-500/30 blur-3xl" />
        <div className="absolute -bottom-32 right-0 size-[28rem] rounded-full bg-blue-600/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600">
              <Droplets className="size-6" />
            </div>
            <span className="text-lg font-bold">AquaNova</span>
          </div>
          <div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
              Orders, dealers & service —<br />all in one live console.
            </h1>
            <p className="mt-4 max-w-md text-slate-300">
              Every order placed in the AquaNova app appears here instantly, straight from Firestore.
            </p>
          </div>
          <p className="text-xs text-slate-500">© AquaNova Water Solutions</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
              <ShieldCheck className="size-3.5" /> Admin access only
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">Use your AquaNova admin account.</p>
          </div>
          {!firebaseConfigured && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200">
              Firebase keys are missing. Copy <code>.env.example</code> to <code>.env.local</code> and fill them in.
            </p>
          )}
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {notAdmin && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
              This account is not an admin.{' '}
              <button type="button" onClick={logout} className="font-semibold underline">Sign out</button>
            </div>
          )}
          <Button type="submit" className="w-full" loading={busy || (loading && !!user)}>Sign in</Button>
        </form>
      </div>
    </div>
  )
}
