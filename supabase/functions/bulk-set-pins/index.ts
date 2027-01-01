import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, hashPin, json } from '../_shared/crypto.ts'

const WEAK = new Set(['0123', '1234', '2345', '3210', '4321', '9876'])

function randomPin(): string {
  for (;;) {
    const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0')
    if (!/^(\d)\1{3}$/.test(pin) && !WEAK.has(pin)) return pin
  }
}

// Réservé aux administrateurs : génère un code aléatoire pour chaque utilisateur demandé
// et le renvoie UNE SEULE FOIS. Seul le hash est conservé.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const url = Deno.env.get('SUPABASE_URL')!
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: auth } = await caller.auth.getUser()
  if (auth.user?.app_metadata?.role !== 'admin') return json({ message: 'Accès refusé.' }, 403)

  const { userIds } = await req.json().catch(() => ({}))
  if (!Array.isArray(userIds) || userIds.length === 0 || userIds.length > 500) return json({ message: 'Liste invalide.' }, 400)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: targets } = await admin.from('users').select('id, role').in('id', userIds)
  const allowed = (targets ?? []).filter((user) => user.role !== 'admin')

  const codes: Array<{ id: string; pin: string }> = []
  for (const user of allowed) {
    const pin = randomPin()
    const { error } = await admin
      .from('users')
      .update({ code_hash: await hashPin(pin), failed_attempts: 0, blocked_until: null })
      .eq('id', user.id)
    if (!error) codes.push({ id: user.id, pin })
  }

  const { data: author } = await admin.from('users').select('id').eq('auth_user_id', auth.user.id).maybeSingle()
  await admin.from('audit_log').insert({
    author_id: author?.id,
    action: 'bulk_set_pins',
    entity_type: 'users',
    new_value: { count: codes.length },
  })
  return json({ codes })
})
