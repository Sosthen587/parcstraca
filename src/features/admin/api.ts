import { supabase } from '@/lib/supabase'

export interface StaffMember {
  id: string
  full_name: string
  phone: string
  role: 'driver' | 'security' | 'admin'
  active: boolean
  employee_no: string | null
  qualification: string | null
  has_code: boolean
  vehicleId: string | null
  vehicle: string | null
}

export type VehicleKind = 'tracteur' | 'porteur' | 'leger' | 'bus' | 'engin' | 'installation'

export interface Asset {
  id: string
  registration: string
  active: boolean
  make: string | null
  model: string | null
  fleet_no: number | null
  category: string | null
  type_label: string | null
  card_model: string | null
  first_registration_date: string | null
  registration_date: string | null
  engine_number: string | null
  engine_power: number | null
  empty_weight_kg: number | null
  payload_kg: number | null
  origin: string | null
  axle_count: number | null
  chassis_number: string | null
  condition_status: 'operationnel' | 'en_panne' | 'a_vendre' | 'en_panne_a_vendre' | null
  location: string | null
  structure: string | null
}

export interface Vehicle extends Asset {
  vehicle_type: VehicleKind
  current_mileage: number | null
}

export type Trailer = Asset

export async function fetchStaff(): Promise<StaffMember[]> {
  const [users, assignments] = await Promise.all([
    supabase
      .from('users')
      .select('id, full_name, phone, role, active, employee_no, qualification, has_code')
      .order('full_name'),
    supabase.from('assignments').select('driver_id, vehicle_id, vehicles(registration)').is('ends_at', null),
  ])
  if (users.error) throw users.error
  if (assignments.error) throw assignments.error
  const byDriver = new Map(
    (
      assignments.data as unknown as Array<{
        driver_id: string
        vehicle_id: string
        vehicles: { registration: string } | null
      }>
    ).map((row) => [row.driver_id, row]),
  )
  return (users.data as Array<Omit<StaffMember, 'vehicleId' | 'vehicle'>>).map((user) => ({
    ...user,
    vehicleId: byDriver.get(user.id)?.vehicle_id ?? null,
    vehicle: byDriver.get(user.id)?.vehicles?.registration ?? null,
  }))
}

export async function fetchFleet(): Promise<{ vehicles: Vehicle[]; trailers: Trailer[] }> {
  const [vehicles, trailers] = await Promise.all([
    supabase
      .from('vehicles')
      .select('id, registration, vehicle_type, make, model, current_mileage, active')
      .order('registration'),
    supabase.from('trailers').select('id, registration, active').order('registration'),
  ])
  if (vehicles.error) throw vehicles.error
  if (trailers.error) throw trailers.error
  return { vehicles: vehicles.data as Vehicle[], trailers: trailers.data as Trailer[] }
}

export async function setUserPin(userId: string, pin: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke('set-pin', { body: { userId, pin } })
  if (error || !data?.ok) throw new Error('Le code n’a pas pu être enregistré.')
}

export async function createUser(input: {
  full_name: string
  phone: string
  role: 'driver' | 'security'
  pin: string
}) {
  const { data, error } = await supabase
    .from('users')
    .insert({
      full_name: input.full_name,
      phone: input.phone,
      role: input.role,
      language: 'français',
      active: true,
    })
    .select('id')
    .single()
  if (error) throw error
  await setUserPin(data.id as string, input.pin)
}

export async function setUserActive(userId: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('users').update({ active }).eq('id', userId)
  if (error) throw error
}

export async function assignVehicle(driverId: string, vehicleId: string): Promise<void> {
  const { error } = await supabase.rpc('assign_vehicle', { p_driver_id: driverId, p_vehicle_id: vehicleId })
  if (error) throw error
}

export async function createVehicle(input: {
  registration: string
  vehicle_type: VehicleKind
  make: string
  model: string
  current_mileage: number | null
}): Promise<void> {
  const { error } = await supabase.from('vehicles').insert({ ...input, active: true })
  if (error) throw error
}

export async function createTrailer(registration: string): Promise<void> {
  const { error } = await supabase.from('trailers').insert({ registration, active: true })
  if (error) throw error
}

export async function setVehicleActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('vehicles').update({ active }).eq('id', id)
  if (error) throw error
}

export async function setTrailerActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('trailers').update({ active }).eq('id', id)
  if (error) throw error
}

export async function createMission(input: {
  driver_id: string
  vehicle_id: string
  trailer_id: string | null
  destination: string
  mission_date: string
}): Promise<void> {
  const { error } = await supabase.from('missions').insert({ ...input, status: 'prévue' })
  if (error) throw error
}
