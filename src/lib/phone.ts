/** Numéro canonique : chiffres seuls, sans l'indicatif 229 (Bénin) quand il est présent. */
export function canonicalPhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.length === 13 && digits.startsWith('229') ? digits.slice(3) : digits
}

export const isValidPhone = (value: string) => value.length >= 8 && value.length <= 15

export function displayPhone(canonical: string): string {
  if (canonical.length !== 10) return canonical
  return `(+229) ${canonical.match(/.{2}/g)?.join(' ')}`
}
