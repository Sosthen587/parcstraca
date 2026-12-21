import { Ban, Check, CircleCheck, Clock3, LogIn, LogOut } from 'lucide-react'
import type { MissionStatus } from '@/lib/types'

const STATUS: Record<MissionStatus, { label: string; icon: typeof Check; tone: string }> = {
  prévue: { label: 'Prévue', icon: Clock3, tone: 'warning' },
  validée: { label: 'Validée', icon: Check, tone: 'success' },
  sortie: { label: 'Sorti', icon: LogOut, tone: 'blue' },
  rentrée: { label: 'Rentrée', icon: LogIn, tone: 'neutral' },
  clôturée: { label: 'Clôturée', icon: CircleCheck, tone: 'neutral' },
  annulée: { label: 'Annulée', icon: Ban, tone: 'neutral' },
}

export function StatusLabel({ status }: { status: MissionStatus }) {
  const { label, icon: Icon, tone } = STATUS[status]
  return (
    <span className={`table-status ${tone}`}>
      <Icon size={13} /> {label}
    </span>
  )
}
