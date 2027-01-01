import { canonicalPhone } from '@/lib/phone'
import { clean, pick, toIsoDate, toRecords, type Row, type RowIssue } from './sheet'

export interface MissionLookups {
  drivers: Array<{
    id: string
    full_name: string
    phone: string
    employee_no: string | null
    vehicleId: string | null
  }>
  vehicles: Array<{ id: string; registration: string }>
  trailers: Array<{ id: string; registration: string }>
  today: string
}

export interface MissionImport {
  line: number
  driver_id: string
  vehicle_id: string
  trailer_id: string | null
  destination: string
  mission_date: string
  label: string
}

const norm = (value: string) => value.toUpperCase().replace(/\s+/g, ' ').trim()

export function parseMissions(
  rows: Row[],
  lookups: MissionLookups,
): { missions: MissionImport[]; issues: RowIssue[] } {
  const missions: MissionImport[] = []
  const issues: RowIssue[] = []
  const vehicles = new Map(lookups.vehicles.map((item) => [norm(item.registration), item.id]))
  const trailers = new Map(lookups.trailers.map((item) => [norm(item.registration), item.id]))

  for (const { line, cells } of toRecords(rows)) {
    const driverText = clean(pick(cells, 'chauffeur', 'conducteur', 'telephone', 'contact', 'matricule', 'n'))
    const destination = clean(pick(cells, 'destination'))
    const dateCell = pick(cells, 'date', 'datemission')
    const date = dateCell ? toIsoDate(dateCell) : lookups.today

    if (!driverText) {
      issues.push({ line, message: 'Chauffeur manquant (téléphone, N° ou nom).' })
      continue
    }
    const phone = canonicalPhone(driverText)
    const driver = lookups.drivers.find(
      (item) =>
        (phone.length >= 8 && item.phone === phone) ||
        item.employee_no === driverText ||
        norm(item.full_name) === norm(driverText),
    )
    if (!driver) {
      issues.push({ line, message: `Chauffeur introuvable : « ${driverText} ».` })
      continue
    }
    if (!destination) {
      issues.push({ line, message: `${driver.full_name} : destination manquante.` })
      continue
    }
    if (!date) {
      issues.push({ line, message: `${driver.full_name} : date illisible.` })
      continue
    }
    const plate = clean(pick(cells, 'immatriculation', 'vehicule', 'camion'))
    const vehicleId = plate ? vehicles.get(norm(plate)) : driver.vehicleId
    if (!vehicleId) {
      issues.push({
        line,
        message: plate
          ? `${driver.full_name} : véhicule « ${plate} » introuvable.`
          : `${driver.full_name} : pas d’immatriculation ni de véhicule affecté.`,
      })
      continue
    }
    const trailerText = clean(pick(cells, 'remorque'))
    const trailerId = trailerText ? trailers.get(norm(trailerText)) : null
    if (trailerText && !trailerId) {
      issues.push({ line, message: `${driver.full_name} : remorque « ${trailerText} » introuvable.` })
      continue
    }
    missions.push({
      line,
      driver_id: driver.id,
      vehicle_id: vehicleId,
      trailer_id: trailerId ?? null,
      destination,
      mission_date: date,
      label: `${driver.full_name} → ${destination}`,
    })
  }
  return { missions, issues }
}
