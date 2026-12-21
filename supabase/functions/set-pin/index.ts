import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, hashPin, json } from '../_shared/crypto.ts'

// Réservé aux administrateurs : définit ou remplace le code à 4 chiffres d'un utilisateur.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const url = Deno.env.get('SUPABASE_URL')!
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: auth } = await caller.auth.getUser()
  if (auth.user?.app_metadata?.role !== 'admin') return json({ message: 'Accès refusé.' }, 403)

  const { userId, pin } = await req.json().catch(() => ({}))
  if (!userId || !/^\d{4}$/.test(String(pin ?? ''))) return json({ message: 'Données invalides.' }, 400)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { error } = await admin
    .from('users')
    .update({ code_hash: await hashPin(String(pin)), failed_attempts: 0, blocked_until: null })
    .eq('id', userId)
  if (error) return json({ message: 'Mise à jour impossible.' }, 500)

  const { data: author } = await admin
    .from('users')
    .select('id')
    .eq('auth_user_id', auth.user.id)
    .maybeSingle()
  await admin
    .from('audit_log')
    .insert({ author_id: author?.id, action: 'set_pin', entity_type: 'users', entity_id: userId })
  return json({ ok: true })
})
