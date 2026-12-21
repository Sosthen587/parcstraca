import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/types'
import { fetchOwnProfile, loginWithPin, logout } from './api'

interface AuthState {
  profile: Profile | null
  loading: boolean
  signIn: (phone: string, pin: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      setProfile(await fetchOwnProfile())
    } catch {
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setProfile(null)
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  const signIn = useCallback(
    async (phone: string, pin: string) => {
      await loginWithPin(phone, pin)
      await refresh()
    },
    [refresh],
  )

  const signOut = useCallback(async () => {
    await logout()
    setProfile(null)
  }, [])

  const value = useMemo(() => ({ profile, loading, signIn, signOut }), [profile, loading, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return context
}
