import { Bell, FileCheck2, LayoutDashboard, Truck, Users } from 'lucide-react'
import type { AdminView } from '@/lib/types'

export const navItems: Array<{ id: AdminView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'missions', label: 'Missions', icon: FileCheck2 },
  { id: 'fleet', label: 'Parc roulant', icon: Truck },
  { id: 'drivers', label: 'Chauffeurs', icon: Users },
  { id: 'alerts', label: 'Alertes', icon: Bell },
]
