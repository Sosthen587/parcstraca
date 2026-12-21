import { Settings2, ShieldCheck, Users } from 'lucide-react'
import type { AdminView } from '@/lib/types'
import { navItems } from '@/features/admin/navItems'

export function AdminSidebar({
  active,
  setActive,
}: {
  active: AdminView
  setActive: (view: AdminView) => void
}) {
  return (
    <aside className="admin-sidebar">
      <div className="sidebar-section-label">Pilotage</div>
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={`sidebar-item ${active === id ? 'active' : ''}`}
          onClick={() => setActive(id)}
        >
          <Icon size={19} />
          <span>{label}</span>
          {id === 'alerts' && <b>3</b>}
        </button>
      ))}
      <div className="sidebar-divider" />
      <div className="sidebar-section-label">Gestion</div>
      <button className="sidebar-item">
        <Users size={19} />
        <span>Chauffeurs</span>
      </button>
      <button className="sidebar-item">
        <Settings2 size={19} />
        <span>Paramètres</span>
      </button>
      <div className="sidebar-footer">
        <div className="security-mini">
          <ShieldCheck size={19} />
          <div>
            <strong>Données protégées</strong>
            <span>Dernière sauvegarde · 08:30</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
