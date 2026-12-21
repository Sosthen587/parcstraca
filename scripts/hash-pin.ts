// Usage : deno run scripts/hash-pin.ts 1234
// Affiche le hash à copier dans users.code_hash (création du premier administrateur).
import { hashPin } from '../supabase/functions/_shared/crypto.ts'

const pin = Deno.args[0]
if (!/^\d{4}$/.test(pin ?? '')) {
  console.error('Donnez un code à 4 chiffres.')
  Deno.exit(1)
}
console.log(await hashPin(pin))
