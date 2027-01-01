import { fetchFleet, fetchStaff } from '@/features/admin/api'
import { applyDrivers, applyFleet, applyMissions } from './apply'
import { parseDrivers } from './drivers'
import { parseFleet } from './fleet'
import type { Prepared } from './ImportModal'
import { parseMissions } from './missions'
import type { Row, RowIssue } from './sheet'
import { supabase } from '@/lib/supabase'

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`

export async function prepareFleet(rows: Row[]): Promise<Prepared> {
  const parsed = parseFleet(rows)
  const existing = await fetchFleet()
  const known = new Set(
    [...existing.vehicles, ...existing.trailers].map((item) => item.registration.toUpperCase()),
  )
  const updates = parsed.assets.filter((asset) => known.has(asset.registration)).length
  const trailers = parsed.assets.filter((asset) => asset.kind === 'trailer').length
  return {
    count: parsed.assets.length,
    issues: parsed.issues,
    summary: [
      `${plural(parsed.assets.length - trailers, 'véhicule')} et ${plural(trailers, 'remorque')} prêts à importer`,
      `${plural(parsed.assets.length - updates, 'nouveau')}, ${plural(updates, 'mise')} à jour (les informations du fichier remplacent celles de l’appli)`,
      'Les kilométrages et l’état actif/désactivé déjà saisis ne sont pas modifiés',
    ],
    run: () => applyFleet(parsed.assets),
  }
}

export async function prepareDrivers(rows: Row[]): Promise<Prepared> {
  const parsed = parseDrivers(rows)
  const { data, error } = await supabase.from('users').select('employee_no, phone, full_name')
  if (error) throw error
  const byPhone = new Map(
    (data ?? []).map((user) => [
      user.phone as string,
      user as { employee_no: string | null; full_name: string },
    ]),
  )
  const known = new Set((data ?? []).map((user) => user.employee_no).filter(Boolean))
  const issues: RowIssue[] = [...parsed.issues]
  const drivers = parsed.drivers.filter((driver) => {
    const owner = byPhone.get(driver.phone)
    if (owner && owner.employee_no !== driver.employee_no) {
      issues.push({
        line: driver.line,
        message: `${driver.full_name} : ce numéro est déjà utilisé par un autre compte (${owner.full_name}).`,
      })
      return false
    }
    return true
  })
  const updates = drivers.filter((driver) => known.has(driver.employee_no)).length
  return {
    count: drivers.length,
    issues: issues.sort((a, b) => a.line - b.line),
    summary: [
      `${plural(drivers.length - updates, 'nouveau chauffeur')}, ${plural(updates, 'mise')} à jour`,
      'Les nouveaux comptes n’ont pas encore de code : utilisez « Générer les codes » ensuite',
    ],
    run: () => applyDrivers(drivers),
  }
}

export async function prepareMissions(rows: Row[]): Promise<Prepared> {
  const [staff, fleet] = await Promise.all([fetchStaff(), fetchFleet()])
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Porto-Novo' }).format(new Date())
  const parsed = parseMissions(rows, {
    today,
    drivers: staff
      .filter((user) => user.role === 'driver' && user.active)
      .map((user) => ({
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        employee_no: user.employee_no,
        vehicleId: user.vehicleId,
      })),
    vehicles: fleet.vehicles.filter((item) => item.active),
    trailers: fleet.trailers.filter((item) => item.active),
  })
  return {
    count: parsed.missions.length,
    issues: parsed.issues,
    summary: [
      `${plural(parsed.missions.length, 'mission')} prête${parsed.missions.length > 1 ? 's' : ''} à créer (statut « prévue »)`,
      'Un chauffeur, un véhicule ou une remorque qui a déjà une mission en cours sera refusé',
    ],
    run: () => applyMissions(parsed.missions),
  }
}
