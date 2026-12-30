import { ShieldCheck } from 'lucide-react'
import { navItems } from '@/features/admin/navItems'
import type { AdminView } from '@/lib/types'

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
        </button>
      ))}
      <div className="sidebar-footer">
        <div className="security-mini">
          <ShieldCheck size={19} />
          <div>
            <strong>Journal protégé</strong>
            <span>Aucune suppression possible</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
