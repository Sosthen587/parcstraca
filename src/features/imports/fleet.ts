import { clean, pick, toIsoDate, toNumber, toRecords, type Cell, type Row, type RowIssue } from './sheet'

export type VehicleType = 'tracteur' | 'porteur' | 'leger' | 'bus' | 'engin' | 'installation'
export type Condition = 'operationnel' | 'en_panne' | 'a_vendre' | 'en_panne_a_vendre'

export interface FleetAsset {
  line: number
  kind: 'vehicle' | 'trailer'
  registration: string
  vehicle_type: VehicleType | null
  fields: {
    fleet_no: number | null
    category: string | null
    type_label: string | null
    card_model: string | null
    model: string | null
    make: string | null
    first_registration_date: string | null
    registration_date: string | null
    engine_number: string | null
    engine_power: number | null
    empty_weight_kg: number | null
    payload_kg: number | null
    origin: string | null
    axle_count: number | null
    chassis_number: string | null
    condition_status: Condition | null
    location: string | null
    structure: string | null
    source: Record<string, string>
  }
}

export interface FleetParse {
  assets: FleetAsset[]
  issues: RowIssue[]
}

export function classify(
  category: string,
  typeLabel: string,
): { kind: 'vehicle' | 'trailer'; vehicleType: VehicleType | null } {
  const cat = category.toUpperCase()
  const type = typeLabel.toUpperCase()
  if (type.includes('REMORQUE')) return { kind: 'trailer', vehicleType: null }
  if (type.includes('BUS')) return { kind: 'vehicle', vehicleType: 'bus' }
  if (cat.includes('ENGINS')) return { kind: 'vehicle', vehicleType: 'engin' }
  if (cat.includes('INSTALLATION')) return { kind: 'vehicle', vehicleType: 'installation' }
  if (cat.includes('LEGER')) return { kind: 'vehicle', vehicleType: 'leger' }
  if (type.includes('TRACTEUR')) return { kind: 'vehicle', vehicleType: 'tracteur' }
  return { kind: 'vehicle', vehicleType: 'porteur' }
}

export function parseCondition(raw: string): Condition | null {
  const text = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
  if (!text) return null
  const broken = text.includes('PANNE')
  const forSale = text.includes('VENDRE')
  if (broken && forSale) return 'en_panne_a_vendre'
  if (broken) return 'en_panne'
  if (forSale) return 'a_vendre'
  return text.includes('OPERATIONNEL') ? 'operationnel' : null
}

const text = (value: Cell | undefined) => clean(value) || null

export function parseFleet(rows: Row[]): FleetParse {
  const assets: FleetAsset[] = []
  const issues: RowIssue[] = []
  const seen = new Map<string, number>()

  for (const { line, cells, original } of toRecords(rows)) {
    const registration = clean(pick(cells, 'immatriculation')).toUpperCase()
    if (!registration) {
      issues.push({ line, message: 'Immatriculation manquante.' })
      continue
    }
    if (seen.has(registration)) {
      issues.push({
        line,
        message: `Doublon dans le fichier : ${registration} (déjà ligne ${seen.get(registration)}).`,
      })
      continue
    }
    seen.set(registration, line)

    const category = clean(pick(cells, 'categorie'))
    const typeLabel = clean(pick(cells, 'type'))
    const { kind, vehicleType } = classify(category, typeLabel)
    const dates = [pick(cells, 'datedepremieremiseencirculation'), pick(cells, 'datedenregistrement')]
    dates.forEach((value, index) => {
      if (clean(value) && !toIsoDate(value))
        issues.push({
          line,
          message: `${index === 0 ? 'Date de mise en circulation' : 'Date d’enregistrement'} illisible : date ignorée.`,
        })
    })

    assets.push({
      line,
      kind,
      registration,
      vehicle_type: vehicleType,
      fields: {
        fleet_no: toNumber(pick(cells, 'n', 'no')),
        category: category || null,
        type_label: typeLabel || null,
        card_model: text(pick(cells, 'modelesurcartegrise')),
        model: text(pick(cells, 'modele')),
        make: text(pick(cells, 'marque')),
        first_registration_date: toIsoDate(dates[0]),
        registration_date: toIsoDate(dates[1]),
        engine_number: text(pick(cells, 'numeromoteur')),
        engine_power: toNumber(pick(cells, 'puissancemoteur')),
        empty_weight_kg: toNumber(pick(cells, 'poidsavide')),
        payload_kg: toNumber(pick(cells, 'chargeutile')),
        origin: text(pick(cells, 'provenance')),
        axle_count: toNumber(clean(pick(cells, 'nbdessieux')).replace(/\D/g, '')),
        chassis_number: text(pick(cells, 'chassis')),
        condition_status: parseCondition(clean(pick(cells, 'pannes', 'etat'))),
        location: text(pick(cells, 'emplacement')),
        structure: text(pick(cells, 'structureutilisatrice')),
        source: original,
      },
    })
  }
  return { assets, issues }
}
