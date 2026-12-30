const KNOWN: Array<[string, string]> = [
  ['missions_one_active_per_driver', 'Ce chauffeur a déjà une mission en cours.'],
  ['missions_one_active_per_vehicle', 'Ce véhicule a déjà une mission en cours.'],
  ['missions_one_active_per_trailer', 'Cette remorque a déjà une mission en cours.'],
  ['users_phone_key', 'Ce numéro de téléphone existe déjà.'],
  ['users_phone_digits_only', 'Le numéro doit contenir 8 à 15 chiffres, sans espaces.'],
  ['vehicles_registration_key', 'Cette immatriculation existe déjà.'],
  ['trailers_registration_key', 'Cette immatriculation existe déjà.'],
  ['assignments_one_open', 'Cette affectation est en conflit avec une affectation en cours.'],
]

export function friendlyError(error: unknown): string {
  const text =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error
        ? JSON.stringify(error)
        : String(error)
  return (
    KNOWN.find(([key]) => text.includes(key))?.[1] ?? 'Action impossible. Vérifiez les champs et réessayez.'
  )
}

export function isWeakPin(pin: string): boolean {
  return /^(\d)\1{3}$/.test(pin) || ['1234', '4321', '0123', '3210'].includes(pin)
}

export const normalizePhone = (value: string) => value.replace(/\D/g, '')
