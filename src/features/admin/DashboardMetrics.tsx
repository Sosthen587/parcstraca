import { CalendarCheck, Clock3, FileCheck2, LogOut } from 'lucide-react'
import { MetricCard } from '@/features/admin/MetricCard'
import type { Mission } from '@/lib/types'

const pad = (value: number) => String(value).padStart(2, '0')

export function DashboardMetrics({ missions }: { missions: Mission[] }) {
  const count = (...statuses: Mission['status'][]) =>
    missions.filter((item) => statuses.includes(item.status)).length
  return (
    <div className="metrics-grid">
      <MetricCard
        label="Missions"
        value={pad(missions.length)}
        detail="au total"
        tone="neutral"
        icon={CalendarCheck}
      />
      <MetricCard
        label="Sortis"
        value={pad(count('sortie'))}
        detail="en déplacement"
        tone="blue"
        icon={LogOut}
      />
      <MetricCard
        label="À valider"
        value={pad(count('prévue'))}
        detail="missions prévues"
        tone="orange"
        icon={FileCheck2}
      />
      <MetricCard
        label="Attente portail"
        value={pad(count('validée'))}
        detail="validées, pas sorties"
        tone="red"
        icon={Clock3}
      />
    </div>
  )
}
