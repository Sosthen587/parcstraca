import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Mission } from '@/lib/types'
import { fetchMissions } from './api'

export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      setMissions(await fetchMissions())
      setError(null)
    } catch {
      setError('Impossible de charger les missions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
    const channel = supabase
      .channel('missions-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'missions' }, () => void reload())
      .subscribe()
    const onOnline = () => void reload()
    window.addEventListener('online', onOnline)
    return () => {
      window.removeEventListener('online', onOnline)
      void supabase.removeChannel(channel)
    }
  }, [reload])

  return { missions, loading, error, reload }
}
