const encoder = new TextEncoder()
const ITERATIONS = 100_000

const toHex = (buffer: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(buffer instanceof Uint8Array ? buffer.buffer : buffer)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')

const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16))

export async function hashPin(
  pin: string,
  salt = crypto.getRandomValues(new Uint8Array(16)),
): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    key,
    256,
  )
  return `pbkdf2$${ITERATIONS}$${toHex(salt)}$${toHex(bits)}`
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const [, , saltHex] = stored.split('$')
  if (!saltHex) return false
  return (await hashPin(pin, fromHex(saltHex))) === stored
}

export async function derivePassword(secret: string, userId: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(userId)))
}

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
