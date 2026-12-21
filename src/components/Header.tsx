import { Bell, ChevronRight, Truck, Wifi, WifiOff } from 'lucide-react'
import type { Role } from '@/lib/types'
import { initials } from '@/lib/format'

export function Header({
  role,
  name,
  online,
  pendingSync,
  onLogout,
}: {
  role: Role
  name: string
  online: boolean
  pendingSync: number
  onLogout: () => void
}) {
  const roleLabel =
    role === 'driver' ? 'Espace chauffeur' : role === 'security' ? 'Poste sécurité' : 'Administration parc'
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-mark">
          <Truck size={20} strokeWidth={2.4} />
        </div>
        <div>
          <strong>
            PARC <span>CONTROL</span>
          </strong>
          <small>{roleLabel}</small>
        </div>
      </div>
      <div className="topbar-actions">
        <div className={`network-pill ${online ? 'is-online' : 'is-offline'}`}>
          {online ? <Wifi size={15} /> : <WifiOff size={15} />}
          <span>{online ? 'Connecté' : 'Hors ligne'}</span>
          {pendingSync > 0 && <b>{pendingSync} en attente</b>}
        </div>
        <button className="icon-button" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button className="profile-button" onClick={onLogout} title="Se déconnecter">
          <span className="avatar">{initials(name)}</span>
          <span className="profile-copy">
            <strong>{name}</strong>
            <small>Se déconnecter</small>
          </span>
          <ChevronRight size={16} />
        </button>
      </div>
    </header>
  )
}
