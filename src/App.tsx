import { useState } from 'react'
import { AppShell } from '@/app/AppShell'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { LoginScreen } from '@/features/auth/LoginScreen'
import type { Language } from '@/lib/types'

function Router() {
  const { profile, loading } = useAuth()
  const [language, setLanguage] = useState<Language>('français')

  if (loading) return <div className="splash" role="status" aria-label="Chargement" />
  if (!profile) return <LoginScreen language={language} setLanguage={setLanguage} />
  return <AppShell profile={profile} language={profile.language ?? language} setLanguage={setLanguage} />
}

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  )
}
