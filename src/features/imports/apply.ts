import { supabase } from '@/lib/supabase'
import { friendlyError } from '@/lib/errors'
import { createMission } from '@/features/admin/api'
import type { DriverImport } from './drivers'
import type { FleetAsset } from './fleet'
import type { MissionImport } from './missions'
import type { RowIssue } from './sheet'

export interface RunResult {
  done: number
  failures: RowIssue[]
}

const CHUNK = 100
const chunks = <T>(items: T[]): T[][] =>
  Array.from({ length: Math.ceil(items.length / CHUNK) }, (_, index) =>
    items.slice(index * CHUNK, (index + 1) * CHUNK),
  )

export async function applyFleet(assets: FleetAsset[]): Promise<RunResult> {
  const failures: RowIssue[] = []
  let done = 0
  const vehicles = assets.filter((asset) => asset.kind === 'vehicle')
  const trailers = assets.filter((asset) => asset.kind === 'trailer')

  for (const group of chunks(vehicles)) {
    const rows = group.map((asset) => ({
      registration: asset.registration,
      vehicle_type: asset.vehicle_type,
      ...asset.fields,
    }))
    const { error } = await supabase.from('vehicles').upsert(rows, { onConflict: 'registration' })
    if (error)
      failures.push({
        line: group[0].line,
        message: `Lot de ${group.length} véhicules refusé à partir de la ligne ${group[0].line} (${friendlyError(error)}).`,
      })
    else done += group.length
  }
  for (const group of chunks(trailers)) {
    const rows = group.map((asset) => ({
      registration: asset.registration,
      trailer_type: asset.fields.type_label ?? 'remorque',
      ...asset.fields,
    }))
    const { error } = await supabase.from('trailers').upsert(rows, { onConflict: 'registration' })
    if (error)
      failures.push({
        line: group[0].line,
        message: `Lot de ${group.length} remorques refusé à partir de la ligne ${group[0].line} (${friendlyError(error)}).`,
      })
    else done += group.length
  }
  return { done, failures }
}

export async function applyDrivers(drivers: DriverImport[]): Promise<RunResult> {
  const failures: RowIssue[] = []
  let done = 0
  for (const group of chunks(drivers)) {
    const rows = group.map(({ line: _line, ...driver }) => ({ ...driver, role: 'driver' as const }))
    const { error } = await supabase.from('users').upsert(rows, { onConflict: 'employee_no' })
    if (error)
      failures.push({
        line: group[0].line,
        message: `Lot de ${group.length} chauffeurs refusé à partir de la ligne ${group[0].line} (${friendlyError(error)}).`,
      })
    else done += group.length
  }
  return { done, failures }
}

export async function applyMissions(missions: MissionImport[]): Promise<RunResult> {
  const failures: RowIssue[] = []
  let done = 0
  for (const mission of missions) {
    try {
      await createMission({
        driver_id: mission.driver_id,
        vehicle_id: mission.vehicle_id,
        trailer_id: mission.trailer_id,
        destination: mission.destination,
        mission_date: mission.mission_date,
      })
      done += 1
    } catch (error) {
      failures.push({ line: mission.line, message: `${mission.label} : ${friendlyError(error)}` })
    }
  }
  return { done, failures }
}

export async function generateCodes(userIds: string[]): Promise<Array<{ id: string; pin: string }>> {
  const { data, error } = await supabase.functions.invoke('bulk-set-pins', { body: { userIds } })
  if (error || !Array.isArray(data?.codes)) throw new Error('Les codes n’ont pas pu être générés.')
  return data.codes
}
