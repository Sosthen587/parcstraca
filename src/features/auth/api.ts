import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/types'

export class LoginError extends Error {}

export async function loginWithPin(phone: string, pin: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke('pin-login', { body: { phone, pin } })
  if (error || !data?.session) {
    throw new LoginError(data?.message ?? 'Numéro ou code incorrect.')
  }
  const { error: sessionError } = await supabase.auth.setSession({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  })
  if (sessionError) throw new LoginError('Connexion impossible. Réessayez.')
}

export async function fetchOwnProfile(): Promise<Profile | null> {
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null
  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, phone, role, language')
    .eq('auth_user_id', auth.user.id)
    .maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export function logout(): Promise<unknown> {
  return supabase.auth.signOut()
}
