import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { EmptyState } from '@/components/EmptyState'
import { LanguageModal } from '@/components/LanguageModal'
import { downloadTemplate, exportMissions } from '@/features/imports/exports'
import { ImportModal } from '@/features/imports/ImportModal'
import { prepareMissions } from '@/features/imports/prepare'
import { NewMissionModal } from '@/features/admin/NewMissionModal'
import { AdminHome } from '@/features/admin/AdminHome'
import { AdminSidebar } from '@/features/admin/AdminSidebar'
import { useAuth } from '@/features/auth/AuthProvider'
import { CheckinModal } from '@/features/driver/CheckinModal'
import { DriverHome } from '@/features/driver/DriverHome'
import { confirmGate, validateMission } from '@/features/missions/api'
import { useMissions } from '@/features/missions/useMissions'
import { GateModal } from '@/features/security/GateModal'
import { SecurityHome } from '@/features/security/SecurityHome'
import type { AdminView, Language, Mission, Profile } from '@/lib/types'

type Modal = 'checkin' | 'language' | 'newMission' | 'importMissions' | null

function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}

interface AppShellProps {
  profile: Profile
  language: Language
  setLanguage: (language: Language) => void
}

export function AppShell({ profile, language, setLanguage }: AppShellProps) {
  const { signOut } = useAuth()
  const online = useOnlineStatus()
  const { missions, loading, error, reload } = useMissions()
  const [adminView, setAdminView] = useState<AdminView>('overview')
  const [securityTab, setSecurityTab] = useState<'out' | 'in'>('out')
  const [modal, setModal] = useState<Modal>(null)
  const [gateTarget, setGateTarget] = useState<Mission | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  // Le pointage du chauffeur reste une démonstration jusqu'au lot 3.
  const [checkinDone, setCheckinDone] = useState(false)

  const { role } = profile

  const perform = async (action: () => Promise<void>): Promise<boolean> => {
    if (!online) {
      setNotice('Hors ligne : cette action sera possible avec la file d’envoi du lot 4.')
      return false
    }
    try {
      await action()
      setNotice(null)
      await reload()
      navigator.vibrate?.(80)
      return true
    } catch (caught) {
      setNotice(caught instanceof Error && caught.message ? caught.message : 'Action impossible. Réessayez.')
      return false
    }
  }

  const confirmGateEvent = async () => {
    if (!gateTarget) return
    const type = gateTarget.status === 'validée' ? 'sortie' : 'retour'
    if (await perform(() => confirmGate(gateTarget.id, type, profile.id))) setGateTarget(null)
  }

  const validate = (mission: Mission) => void perform(() => validateMission(mission.id, profile.id))

  const driverMission =
    missions.find((mission) => ['prévue', 'validée', 'sortie'].includes(mission.status)) ?? null

  return (
    <div className={`app-shell ${role === 'driver' ? 'driver-mode' : ''}`}>
      <Header role={role} name={profile.full_name} online={online} pendingSync={0} onLogout={signOut} />
      {(notice || error) && (
        <p className="inline-notice" role="alert">
          {notice ?? error}
        </p>
      )}
      <div className="workspace">
        {role === 'admin' && <AdminSidebar active={adminView} setActive={setAdminView} />}
        {loading && (
          <main className="page-content">
            <p className="page-subtitle">Chargement…</p>
          </main>
        )}
        {!loading &&
          role === 'driver' &&
          (driverMission ? (
            <DriverHome
              mission={driverMission}
              checkinDone={checkinDone}
              gateRequested={driverMission.status !== 'validée' && driverMission.status !== 'prévue'}
              online={online}
              openCheckin={() => setModal('checkin')}
              openGate={() => setNotice('La demande de sortie sera disponible au prochain lot.')}
              openLanguage={() => setModal('language')}
            />
          ) : (
            <main className="page-content">
              <EmptyState label="Aucune mission pour le moment" />
            </main>
          ))}
        {!loading && role === 'security' && (
          <SecurityHome
            tab={securityTab}
            setTab={setSecurityTab}
            online={online}
            missions={missions}
            onAction={setGateTarget}
          />
        )}
        {!loading && role === 'admin' && (
          <AdminHome
            view={adminView}
            name={profile.full_name}
            missions={missions}
            onValidate={validate}
            onNewMission={() => setModal('newMission')}
            onImportMissions={() => setModal('importMissions')}
            onExportMissions={() => void perform(exportMissions)}
            currentUserId={profile.id}
          />
        )}
      </div>
      {modal === 'checkin' && (
        <CheckinModal
          onClose={() => setModal(null)}
          onComplete={() => {
            setCheckinDone(true)
            setModal(null)
          }}
        />
      )}
      {gateTarget && (
        <GateModal mission={gateTarget} onClose={() => setGateTarget(null)} onComplete={confirmGateEvent} />
      )}
      {modal === 'newMission' && (
        <NewMissionModal
          onClose={() => setModal(null)}
          onDone={() => {
            setModal(null)
            void reload()
          }}
        />
      )}
      {modal === 'importMissions' && (
        <ImportModal
          title="Importer des missions"
          eyebrow="Missions"
          hint="Colonnes : Date, Chauffeur (téléphone, N° ou nom), Immatriculation, Remorque (facultatif), Destination. Sans immatriculation, le véhicule affecté au chauffeur est utilisé. Les missions sont créées au statut « prévue », à valider ensuite."
          prepare={prepareMissions}
          onTemplate={() => void downloadTemplate('missions')}
          onClose={() => setModal(null)}
          onDone={() => void reload()}
        />
      )}
      {modal === 'language' && (
        <LanguageModal language={language} setLanguage={setLanguage} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
