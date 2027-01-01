import { supabase } from '@/lib/supabase'
import type { Mission, MissionStatus } from '@/lib/types'

interface MissionBoardRow {
  id: string
  destination: string
  status: MissionStatus
  validated_at: string | null
  driver_name: string
  vehicle_registration: string
  current_mileage: number | null
  trailer_registration: string | null
}

const COLUMNS =
  'id, destination, status, validated_at, driver_name, vehicle_registration, current_mileage, trailer_registration'

const timeFormat = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Porto-Novo',
})

function toMission(row: MissionBoardRow): Mission {
  return {
    id: row.id,
    driver: row.driver_name,
    truck: row.vehicle_registration,
    trailer: row.trailer_registration ?? '—',
    destination: row.destination,
    validatedAt: row.validated_at ? timeFormat.format(new Date(row.validated_at)) : null,
    status: row.status,
    fuel: null,
    mileage: row.current_mileage === null ? '—' : `${row.current_mileage.toLocaleString('fr-FR')} km`,
  }
}

export async function fetchMissions(): Promise<Mission[]> {
  const { data, error } = await supabase
    .from('mission_board')
    .select(COLUMNS)
    .order('mission_date', { ascending: false })
    .order('validated_at', { ascending: false, nullsFirst: false })
  if (error) throw error
  return (data as MissionBoardRow[]).map(toMission)
}

export async function confirmGate(
  missionId: string,
  type: 'sortie' | 'retour',
  agentId: string,
): Promise<void> {
  const { error } = await supabase
    .from('gate_events')
    .insert({ mission_id: missionId, event_type: type, agent_id: agentId })
  if (error) throw error
}

export async function validateMission(missionId: string, adminId: string): Promise<void> {
  const { error } = await supabase
    .from('missions')
    .update({ status: 'validée', validated_by: adminId, validated_at: new Date().toISOString() })
    .eq('id', missionId)
    .eq('status', 'prévue')
  if (error) throw error
}
