import { LogIn, LogOut, Search } from 'lucide-react'
import type { Mission } from '@/lib/types'
import { EmptyState } from '@/components/EmptyState'
import { SecurityCard } from '@/features/security/SecurityCard'

export function SecurityHome({
  tab,
  setTab,
  online,
  missions,
  onAction,
}: {
  tab: 'out' | 'in'
  setTab: (tab: 'out' | 'in') => void
  online: boolean
  missions: Mission[]
  onAction: (mission: Mission) => void
}) {
  const outgoing = missions.filter((item) => item.status === 'validée')
  const returning = missions.filter((item) => item.status === 'sortie')
  const securityMissions = tab === 'out' ? outgoing : returning
  return (
    <main className="security-page page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Poste de contrôle</p>
          <h1>Passages du jour</h1>
          <p className="page-subtitle">Vérifiez les plaques avant chaque passage.</p>
        </div>
        <div className="last-sync">
          <span className={`sync-dot ${online ? 'online' : ''}`} />{' '}
          {online ? 'Temps réel actif' : 'Hors ligne · liste non actualisée'}
        </div>
      </div>
      <div className="security-tabs">
        <button className={tab === 'out' ? 'active' : ''} onClick={() => setTab('out')}>
          <LogOut size={18} /> Sorties <b>{outgoing.length}</b>
        </button>
        <button className={tab === 'in' ? 'active' : ''} onClick={() => setTab('in')}>
          <LogIn size={18} /> Retours <b>{returning.length}</b>
        </button>
        <div className="tab-spacer" />
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Plaque, chauffeur..." />
        </div>
      </div>
      <div className="security-list">
        {securityMissions.map((item) => (
          <SecurityCard key={item.id} mission={item} tab={tab} onAction={() => onAction(item)} />
        ))}
        {securityMissions.length === 0 && <EmptyState label="Aucun passage en attente" />}
      </div>
    </main>
  )
}
