import { useCallback, useEffect, useState } from 'react'
import {
  Lock,
  LogOut,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  UserX,
  Users,
  Copy,
  Check,
  KeyRound,
} from 'lucide-react'

interface AdminUser {
  id: string
  email: string
  created_at: number | string
  paused: number
}

interface OrbRequest {
  id: string
  email: string
  orb_code: string
  verified: number
  created_at: number
}

const ADMIN_PASSWORD_KEY = 'aiorb_admin_pass'

export default function App() {
  const [password, setPassword] = useState<string>(
    () => sessionStorage.getItem(ADMIN_PASSWORD_KEY) || ''
  )
  const [inputPass, setInputPass] = useState('')
  const [authError, setAuthError] = useState('')
  const [users, setUsers] = useState<AdminUser[]>([])
  const [requests, setRequests] = useState<OrbRequest[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const fetchUsers = useCallback(async (pass: string) => {
    if (!pass) return
    setLoading(true)
    try {
      const [usersRes, reqRes] = await Promise.all([
        fetch('/api/admin/users', { headers: { 'x-admin-password': pass } }),
        fetch('/api/admin/requests', { headers: { 'x-admin-password': pass } }),
      ])
      if (usersRes.status === 401) {
        sessionStorage.removeItem(ADMIN_PASSWORD_KEY)
        setPassword('')
        setAuthError('Invalid admin password')
        return
      }
      const usersData = await usersRes.json()
      const reqData = await reqRes.json()
      setUsers(usersData.users ?? [])
      setRequests(reqData.requests ?? [])
      setAuthError('')
    } catch {
      setAuthError('Cannot reach backend server')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!password) return
    fetchUsers(password)
    const interval = setInterval(() => fetchUsers(password), 5000)
    return () => clearInterval(interval)
  }, [password, fetchUsers])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (inputPass !== 'drk@644799') {
      setAuthError('Wrong password! Access denied.')
      return
    }
    sessionStorage.setItem(ADMIN_PASSWORD_KEY, inputPass)
    setPassword(inputPass)
    setAuthError('')
  }

  const handlePauseToggle = async (id: string) => {
    setBusyId(id)
    try {
      await fetch(`/api/admin/users/${id}/pause`, {
        method: 'POST',
        headers: { 'x-admin-password': password },
      })
      await fetchUsers(password)
    } finally {
      setBusyId(null)
    }
  }

  const handleKick = async (id: string, email: string) => {
    if (!window.confirm(`Kick & remove user "${email}"?`)) return
    setBusyId(id)
    try {
      await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password },
      })
      await fetchUsers(password)
    } finally {
      setBusyId(null)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_PASSWORD_KEY)
    setPassword('')
    setInputPass('')
    setUsers([])
  }

  if (!password) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border-2 border-[#29232B] bg-white p-6 shadow-[0_6px_0_#29232B]"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#29232B] bg-[#F45191] text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-[#29232B]">
                AIOrb Admin
              </h1>
              <p className="text-xs text-[#716D71]">
                Enter admin password to continue
              </p>
            </div>
          </div>

          <input
            type="password"
            value={inputPass}
            onChange={(e) => setInputPass(e.target.value)}
            placeholder="Admin password..."
            autoFocus
            className="w-full rounded-xl border-2 border-[#29232B] bg-[#FFF8F3] px-4 py-2.5 text-sm font-semibold text-[#29232B] focus:outline-none"
          />

          {authError && (
            <p className="mt-2 text-xs font-bold text-[#fb7185]">{authError}</p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded-xl border-2 border-[#29232B] bg-[#F45191] py-2.5 text-sm font-black text-white shadow-[0_3px_0_#29232B] transition-transform hover:-translate-y-0.5"
          >
            Unlock Admin Panel
          </button>
        </form>
      </div>
    )
  }

  const activeCount = users.filter((u) => !u.paused).length
  const pausedCount = users.filter((u) => u.paused).length

  return (
    <div className="mx-auto min-h-screen max-w-5xl p-4 sm:p-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#29232B] bg-white p-4 shadow-[0_4px_0_#29232B]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#29232B] bg-[#22d3ee] text-[#29232B]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-[#29232B]">
              AIOrb Live Admin Panel
            </h1>
            <p className="text-xs text-[#716D71]">
              Auto-refreshing every 5s · Manage, Pause &amp; Kick users
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchUsers(password)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#29232B] bg-[#FFE2EA] px-3.5 py-2 text-xs font-extrabold text-[#29232B] hover:bg-[#F45191] hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#29232B] bg-[#29232B] px-3.5 py-2 text-xs font-extrabold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border-2 border-[#29232B] bg-white p-4 shadow-[0_3px_0_#29232B]">
          <p className="text-xs font-bold uppercase text-[#716D71]">Total Users</p>
          <p className="mt-1 text-2xl font-black text-[#29232B]">{users.length}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#29232B] bg-[#a3e635]/30 p-4 shadow-[0_3px_0_#29232B]">
          <p className="text-xs font-bold uppercase text-[#29232B]">Active</p>
          <p className="mt-1 text-2xl font-black text-[#29232B]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#29232B] bg-[#FFBF42]/30 p-4 shadow-[0_3px_0_#29232B]">
          <p className="text-xs font-bold uppercase text-[#29232B]">Paused</p>
          <p className="mt-1 text-2xl font-black text-[#29232B]">{pausedCount}</p>
        </div>
      </div>

      {/* Pending Orb-Code Requests */}
      <div className="mt-5 overflow-hidden rounded-3xl border-2 border-[#29232B] bg-white shadow-[0_4px_0_#29232B]">
        <div className="flex items-center gap-2 border-b-2 border-[#F3D6D9] bg-[#FFE2EA] px-5 py-3.5">
          <KeyRound className="h-4 w-4 text-[#F45191]" />
          <h2 className="text-sm font-black text-[#29232B]">
            Pending Orb-Code Requests ({requests.length})
          </h2>
        </div>

        {requests.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#716D71]">
            No Orb-Code requests yet.
          </div>
        ) : (
          <div className="divide-y divide-[#F3D6D9]">
            {requests.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#29232B]">
                      {r.email}
                    </span>
                    <span
                      className={`rounded-full border border-[#29232B] px-2 py-0.5 text-[10px] font-black uppercase ${
                        r.verified
                          ? 'bg-[#a3e635] text-[#29232B]'
                          : 'bg-[#FFBF42] text-[#29232B]'
                      }`}
                    >
                      {r.verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <code className="rounded-lg border border-[#29232B] bg-[#FFF8F3] px-2.5 py-1 font-mono text-xs font-black text-[#F45191]">
                    {r.orb_code}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(r.orb_code)
                      setCopiedCode(r.id)
                      setTimeout(() => setCopiedCode(null), 1500)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-[#29232B] bg-[#22d3ee] px-3 py-1 text-xs font-extrabold text-[#29232B]"
                  >
                    {copiedCode === r.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="mt-5 overflow-hidden rounded-3xl border-2 border-[#29232B] bg-white shadow-[0_4px_0_#29232B]">
        <div className="flex items-center gap-2 border-b-2 border-[#F3D6D9] bg-[#FFF8F3] px-5 py-3.5">
          <Users className="h-4 w-4 text-[#F45191]" />
          <h2 className="text-sm font-black text-[#29232B]">
            Registered &amp; Live Users
          </h2>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#716D71]">
            No users found yet.
          </div>
        ) : (
          <div className="divide-y divide-[#F3D6D9]">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#29232B]">
                      {u.email}
                    </span>
                    <span
                      className={`rounded-full border border-[#29232B] px-2 py-0.5 text-[10px] font-black uppercase ${
                        u.paused
                          ? 'bg-[#FFBF42] text-[#29232B]'
                          : 'bg-[#a3e635] text-[#29232B]'
                      }`}
                    >
                      {u.paused ? 'Paused' : 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-[#716D71]">ID: {u.id}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => handlePauseToggle(u.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-[#29232B] px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      u.paused
                        ? 'bg-[#a3e635] text-[#29232B]'
                        : 'bg-[#FFBF42] text-[#29232B]'
                    }`}
                  >
                    {u.paused ? (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => handleKick(u.id, u.email)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#29232B] bg-[#fb7185] px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-105"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Kick
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
