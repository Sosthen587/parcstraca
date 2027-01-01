import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, derivePassword, json, verifyPin } from '../_shared/crypto.ts'

const MAX_ATTEMPTS = 5
const LOCK_MINUTES = 15
const GENERIC = { message: 'Numéro ou code incorrect.' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const { phone, pin } = await req.json().catch(() => ({}))
  const digits = String(phone ?? '').replace(/\D/g, '')
  const normalized = digits.length === 13 && digits.startsWith('229') ? digits.slice(3) : digits
  if (normalized.length < 8 || !/^\d{4}$/.test(String(pin ?? ''))) return json(GENERIC, 400)

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(url, serviceKey)

  const { data: user } = await admin
    .from('users')
    .select('id, auth_user_id, role, code_hash, active, failed_attempts, blocked_until')
    .eq('phone', normalized)
    .maybeSingle()

  if (!user || !user.active || !user.code_hash) return json(GENERIC, 401)

  if (user.blocked_until && new Date(user.blocked_until) > new Date()) {
    return json({ message: 'Compte bloqué. Contactez l’administration.' }, 423)
  }

  if (!(await verifyPin(String(pin), user.code_hash))) {
    const attempts = user.failed_attempts + 1
    const lock = attempts >= MAX_ATTEMPTS
    await admin
      .from('users')
      .update({
        failed_attempts: lock ? 0 : attempts,
        blocked_until: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null,
      })
      .eq('id', user.id)
    return json(GENERIC, 401)
  }

  await admin.from('users').update({ failed_attempts: 0, blocked_until: null }).eq('id', user.id)

  const password = await derivePassword(serviceKey, user.id)
  if (user.auth_user_id) {
    await admin.auth.admin.updateUserById(user.auth_user_id, { password, app_metadata: { role: user.role } })
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email: `${user.id}@parc-control.invalid`,
      password,
      email_confirm: true,
      app_metadata: { role: user.role },
    })
    if (error || !data.user) return json({ message: 'Connexion impossible.' }, 500)
    await admin.from('users').update({ auth_user_id: data.user.id }).eq('id', user.id)
    user.auth_user_id = data.user.id
  }

  const authClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!)
  const { data: login, error: loginError } = await authClient.auth.signInWithPassword({
    email: `${user.id}@parc-control.invalid`,
    password,
  })
  if (loginError || !login.session) return json({ message: 'Connexion impossible.' }, 500)

  return json({ session: login.session })
})
