import { useCallback, useState } from 'react'
import { KeyRound, Truck, UserPlus } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { useAsync } from '@/lib/useAsync'
import { fetchFleet, fetchStaff, setUserActive, type StaffMember } from './api'
import { AssignModal } from './AssignModal'
import { NewUserModal } from './NewUserModal'
import { PinModal } from './PinModal'

const ROLE_LABEL = { driver: 'Chauffeur', security: 'Sécurité', admin: 'Administrateur' } as const

type Dialog =
  { type: 'new' } | { type: 'pin'; user: StaffMember } | { type: 'assign'; user: StaffMember } | null

export function AdminDrivers({ currentUserId }: { currentUserId: string }) {
  const loadStaff = useCallback(fetchStaff, [])
  const loadFleet = useCallback(fetchFleet, [])
  const staff = useAsync(loadStaff, [])
  const fleet = useAsync(loadFleet, { vehicles: [], trailers: [] })
  const [dialog, setDialog] = useState<Dialog>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const done = () => {
    setDialog(null)
    void staff.reload()
  }

  const toggle = async (user: StaffMember) => {
    try {
      await setUserActive(user.id, !user.active)
      setNotice(null)
      await staff.reload()
    } catch {
      setNotice('Action impossible. Réessayez.')
    }
  }

  return (
    <main className="admin-page page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Gestion</p>
          <h1>Chauffeurs et agents</h1>
        </div>
        <button className="primary-small" onClick={() => setDialog({ type: 'new' })}>
          <UserPlus size={17} /> Nouvel utilisateur
        </button>
      </div>
      {(notice || staff.error) && (
        <p className="login-error" role="alert">
          {notice ?? staff.error}
        </p>
      )}
      {!staff.loading && staff.data.length === 0 ? (
        <EmptyState label="Aucun utilisateur" />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Véhicule</th>
                <th>État</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {staff.data.map((user) => (
                <tr key={user.id} className={user.active ? '' : 'muted-row'}>
                  <td>
                    <strong>{user.full_name}</strong>
                  </td>
                  <td>{user.phone}</td>
                  <td>{ROLE_LABEL[user.role]}</td>
                  <td>{user.role === 'driver' ? (user.vehicle ?? '—') : ''}</td>
                  <td>{user.active ? 'Actif' : 'Désactivé'}</td>
                  <td className="row-actions">
                    {user.role !== 'admin' && (
                      <>
                        <button className="text-button" onClick={() => setDialog({ type: 'pin', user })}>
                          <KeyRound size={15} /> Code
                        </button>
                        {user.role === 'driver' && (
                          <button className="text-button" onClick={() => setDialog({ type: 'assign', user })}>
                            <Truck size={15} /> Véhicule
                          </button>
                        )}
                        {user.id !== currentUserId && (
                          <button className="text-button" onClick={() => void toggle(user)}>
                            {user.active ? 'Désactiver' : 'Réactiver'}
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {dialog?.type === 'new' && <NewUserModal onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.type === 'pin' && (
        <PinModal user={dialog.user} onClose={() => setDialog(null)} onDone={done} />
      )}
      {dialog?.type === 'assign' && (
        <AssignModal
          user={dialog.user}
          vehicles={fleet.data.vehicles}
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
    </main>
  )
}
