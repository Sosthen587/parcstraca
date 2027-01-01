import { supabase } from '@/lib/supabase'
import { displayPhone } from '@/lib/phone'
import { fetchFleet, fetchStaff, type Asset } from '@/features/admin/api'

type Value = string | number | Date | null

async function download(
  filename: string,
  sheet: string,
  headers: string[],
  rows: Value[][],
  widths?: number[],
) {
  const { Workbook } = await import('exceljs')
  const workbook = new Workbook()
  const worksheet = workbook.addWorksheet(sheet)
  worksheet.addRow(headers).font = { bold: true }
  rows.forEach((row) => worksheet.addRow(row))
  worksheet.views = [{ state: 'frozen', ySplit: 1 }]
  worksheet.columns.forEach((column, index) => {
    column.width = widths?.[index] ?? 18
  })
  const buffer = await workbook.xlsx.writeBuffer()
  const url = URL.createObjectURL(
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const stamp = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Porto-Novo' }).format(new Date())

const CONDITION_LABEL = {
  operationnel: 'OPÉRATIONNEL',
  en_panne: 'EN PANNE',
  a_vendre: 'A vendre',
  en_panne_a_vendre: 'EN PANNE(A vendre)',
} as const
export const conditionLabel = (value: Asset['condition_status']) => (value ? CONDITION_LABEL[value] : '')

export const FLEET_HEADERS = [
  'N°',
  'IMMATRICULATION',
  'Catégorie',
  'Type',
  'Modele sur carte grise',
  'Modèle',
  'Date de première mise en circulation',
  "Date d'enregistrement",
  'Numéro moteur',
  'Puissance moteur',
  'Marque',
  'Poids à vide',
  'Charge utile',
  'Provenance',
  "Nb D'essieux",
  'Chassis',
  'Pannes',
  'Emplacement',
  'Structure utilisatrice',
  'Kilométrage',
  'Actif',
]

export async function exportFleet(): Promise<void> {
  const { vehicles, trailers } = await fetchFleet()
  const date = (value: string | null) => (value ? new Date(value) : null)
  const line = (asset: Asset, mileage: number | null): Value[] => [
    asset.fleet_no,
    asset.registration,
    asset.category,
    asset.type_label,
    asset.card_model,
    asset.model,
    date(asset.first_registration_date),
    date(asset.registration_date),
    asset.engine_number,
    asset.engine_power,
    asset.make,
    asset.empty_weight_kg,
    asset.payload_kg,
    asset.origin,
    asset.axle_count,
    asset.chassis_number,
    conditionLabel(asset.condition_status),
    asset.location,
    asset.structure,
    mileage,
    asset.active ? 'Oui' : 'Non',
  ]
  await download(`flotte-${stamp()}.xlsx`, 'FLOTTE', FLEET_HEADERS, [
    ...vehicles.map((item) => line(item, item.current_mileage)),
    ...trailers.map((item) => line(item, null)),
  ])
}

export async function exportDrivers(): Promise<void> {
  const staff = (await fetchStaff()).filter((user) => user.role !== 'admin')
  const { data } = await supabase.from('users').select('id, last_name, first_names')
  const names = new Map(
    (data ?? []).map((row) => [
      row.id as string,
      row as { last_name: string | null; first_names: string | null },
    ]),
  )
  await download(
    `conducteurs-${stamp()}.xlsx`,
    'Conducteurs',
    ['N°', 'NOM', 'PRENOMS', 'CONTACT', 'QUALIFICATION', 'RÔLE', 'Véhicule affecté', 'Actif', 'Code défini'],
    staff.map((user) => [
      user.employee_no,
      names.get(user.id)?.last_name ?? user.full_name,
      names.get(user.id)?.first_names ?? '',
      displayPhone(user.phone),
      user.qualification,
      user.role === 'driver' ? 'Chauffeur' : 'Sécurité',
      user.vehicle,
      user.active ? 'Oui' : 'Non',
      user.has_code ? 'Oui' : 'Non',
    ]),
  )
}

const STATUS_LABEL: Record<string, string> = {
  prévue: 'Prévue',
  validée: 'Validée',
  sortie: 'Sortie',
  rentrée: 'Rentrée',
  clôturée: 'Clôturée',
  annulée: 'Annulée',
}

export async function exportMissions(): Promise<void> {
  const { data, error } = await supabase
    .from('mission_board')
    .select(
      'mission_date, driver_name, vehicle_registration, trailer_registration, destination, status, validated_at',
    )
    .order('mission_date', { ascending: false })
  if (error) throw error
  await download(
    `missions-${stamp()}.xlsx`,
    'Missions',
    ['Date', 'Chauffeur', 'Immatriculation', 'Remorque', 'Destination', 'Statut', 'Validée le'],
    (data ?? []).map((row) => [
      new Date(row.mission_date as string),
      row.driver_name,
      row.vehicle_registration,
      row.trailer_registration,
      row.destination,
      STATUS_LABEL[row.status as string] ?? (row.status as string),
      row.validated_at ? new Date(row.validated_at as string) : null,
    ]),
  )
}

export async function downloadTemplate(kind: 'fleet' | 'drivers' | 'missions'): Promise<void> {
  if (kind === 'fleet')
    return download('modele-flotte.xlsx', 'FLOTTE', FLEET_HEADERS.slice(0, 19), [
      [
        1,
        'AB 1234 RB',
        'POIDS LOURDS',
        'SEMI TRACTEUR',
        'KERAX',
        'KERAX 380',
        new Date('2020-01-15'),
        new Date('2020-01-15'),
        null,
        21,
        'RENAULT',
        9000,
        17000,
        'BENIN',
        '6 E',
        'VF634KPA0000000000',
        'OPÉRATIONNEL',
        'Parc Bazounkpa 1',
        'STRACA',
      ],
    ])
  if (kind === 'drivers')
    return download(
      'modele-conducteurs.xlsx',
      'Conducteurs',
      ['N°', 'NOM', 'PRENOMS', 'CONTACT', 'QUALIFICATION'],
      [['001', 'DUPONT', 'Jean Marc', '(+229) 01 97 00 00 00', 'Conducteur poids lourd']],
    )
  return download(
    'modele-missions.xlsx',
    'Missions',
    ['Date', 'Chauffeur', 'Immatriculation', 'Remorque', 'Destination'],
    [[new Date(), '(+229) 01 97 00 00 00', 'AB 1234 RB', 'AX 3074 RB', 'Chantier Tanguiéta']],
    [14, 28, 18, 18, 30],
  )
}

export async function downloadCodesSheet(
  rows: Array<{ name: string; phone: string; pin: string }>,
): Promise<void> {
  await download(
    `codes-chauffeurs-${stamp()}.xlsx`,
    'Codes',
    ['Nom', 'Téléphone', 'Code à 4 chiffres'],
    rows.map((row) => [row.name, displayPhone(row.phone), row.pin]),
    [34, 24, 18],
  )
}
