import { Download, FileCheck2, Upload } from 'lucide-react'
import type { AdminView, Mission } from '@/lib/types'
import { DashboardMetrics } from '@/features/admin/DashboardMetrics'
import { MissionTable } from '@/features/admin/MissionTable'
import { AdminMissions } from '@/features/admin/AdminMissions'
import { AdminDrivers } from '@/features/admin/AdminDrivers'
import { AdminFleet } from '@/features/admin/AdminFleet'
import { AdminAlerts } from '@/features/admin/AdminAlerts'

export function AdminHome({
  view,
  name,
  missions: missionRows,
  onValidate,
  onNewMission,
  onImportMissions,
  onExportMissions,
  currentUserId,
}: {
  view: AdminView
  name: string
  missions: Mission[]
  onValidate: (mission: Mission) => void
  onNewMission: () => void
  onImportMissions: () => void
  onExportMissions: () => void
  currentUserId: string
}) {
  const today = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeZone: 'Africa/Porto-Novo' }).format(
    new Date(),
  )
  if (view === 'missions') return <AdminMissions missions={missionRows} onValidate={onValidate} />
  if (view === 'fleet') return <AdminFleet />
  if (view === 'drivers') return <AdminDrivers currentUserId={currentUserId} />
  if (view === 'alerts') return <AdminAlerts />
  return (
    <main className="admin-page page-content">
      <div className="page-heading-row admin-heading">
        <div>
          <p className="eyebrow">{today}</p>
          <h1>Bonjour, {name.split(' ')[0]}.</h1>
          <p className="page-subtitle">Voici l’état des missions du jour.</p>
        </div>
        <div className="admin-actions">
          <button className="outline-button" onClick={onExportMissions}>
            <Download size={17} /> Exporter
          </button>
          <button className="outline-button" onClick={onImportMissions}>
            <Upload size={17} /> Importer
          </button>
          <button className="primary-small" onClick={onNewMission}>
            <FileCheck2 size={17} /> Nouvelle mission
          </button>
        </div>
      </div>
      <DashboardMetrics missions={missionRows} />
      <div className="dashboard-grid">
        <MissionTable missions={missionRows} onValidate={onValidate} />
      </div>
    </main>
  )
}
