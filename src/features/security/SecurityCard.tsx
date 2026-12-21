import { Check, ChevronRight, LogIn, LogOut, MapPin } from 'lucide-react'
import type { Mission } from '@/lib/types'

export function SecurityCard({
  mission,
  tab,
  onAction,
}: {
  mission: Mission
  tab: 'out' | 'in'
  onAction: () => void
}) {
  return (
    <article className="security-card">
      <div className="security-card-main">
        <div className="truck-photo">
          <span>{mission.id}</span>
        </div>
        <div className="security-card-info">
          <div className="card-topline">
            <span className="status-badge success">
              <Check size={13} /> {tab === 'out' ? 'Validée' : 'Sorti'}
            </span>
            {mission.validatedAt && <small>Validée à {mission.validatedAt}</small>}
          </div>
          <h2>{mission.driver}</h2>
          <div className="plates">
            <strong>{mission.truck}</strong>
            <span>+</span>
            <strong>{mission.trailer}</strong>
          </div>
          <p>
            <MapPin size={15} /> {mission.destination}
          </p>
        </div>
      </div>
      <button className={`security-action ${tab === 'in' ? 'return-action' : ''}`} onClick={onAction}>
        {tab === 'out' ? <LogOut size={19} /> : <LogIn size={19} />} {tab === 'out' ? 'Sorti' : 'Rentré'}{' '}
        <ChevronRight size={18} />
      </button>
    </article>
  )
}
