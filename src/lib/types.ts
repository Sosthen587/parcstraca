export type Role = 'driver' | 'security' | 'admin'
export type AdminView = 'overview' | 'missions' | 'fleet' | 'drivers' | 'alerts'
export type Language = 'français' | 'fon'
export type MissionStatus = 'prévue' | 'validée' | 'sortie' | 'rentrée' | 'clôturée' | 'annulée'

export interface Profile {
  id: string
  full_name: string
  phone: string
  role: Role
  language: Language
}

export interface Mission {
  id: string
  driver: string
  truck: string
  trailer: string
  destination: string
  validatedAt: string | null
  status: MissionStatus
  fuel: number | null
  mileage: string
}
