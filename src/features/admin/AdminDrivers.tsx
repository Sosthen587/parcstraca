import { useCallback, useState } from 'react'
import { Download, KeyRound, Truck, Upload, UserPlus } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { useAsync } from '@/lib/useAsync'
import { friendlyError } from '@/lib/errors'
import { generateCodes } from '@/features/imports/apply'
import { downloadCodesSheet, downloadTemplate, exportDrivers } from '@/features/imports/exports'
import { ImportModal } from '@/features/imports/ImportModal'
import { prepareDrivers } from '@/features/imports/prepare'
import { fetchFleet, fetchStaff, setUserActive, type StaffMember } from './api'
import { AssignModal } from './AssignModal'
import { NewUserModal } from './NewUserModal'
import { PinModal } from './PinModal'

const ROLE_LABEL = { driver: 'Chauffeur', security: 'Sécurité', admin: 'Administrateur' } as const
const PAGE = 100

type Dialog =
  | { type: 'new' }
  | { type: 'import' }
  | { type: 'codes' }
  | { type: 'pin'; user: StaffMember }
  | { type: 'assign'; user: StaffMember }
  | null

export function AdminDrivers({ currentUserId }: { currentUserId: string }) {
  const loadStaff = useCallback(fetchStaff, [])
  const loadFleet = useCallback(fetchFleet, [])
  const staff = useAsync(loadStaff, [])
  const fleet = useAsync(loadFleet, { vehicles: [], trailers: [] })
  const [dialog, setDialog] = useState<Dialog>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [busy, setBusy] = useState(false)

  const visible = staff.data.filter((user) =>
    `${user.full_name} ${user.phone} ${user.employee_no ?? ''} ${user.qualification ?? ''}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  const withoutCode = staff.data.filter((user) => user.role !== 'admin' && user.active && !user.has_code)

  const done = () => {
    setDialog(null)
    void staff.reload()
  }

  const run = async (action: () => Promise<void>) => {
    try {
      await action()
      setNotice(null)
      await staff.reload()
    } catch (error) {
      setNotice(friendlyError(error))
    }
  }

  const createCodes = async () => {
    setBusy(true)
    try {
      const codes = await generateCodes(withoutCode.map((user) => user.id))
      const byId = new Map(staff.data.map((user) => [user.id, user]))
      await downloadCodesSheet(
        codes.map((code) => ({
          name: byId.get(code.id)?.full_name ?? '',
          phone: byId.get(code.id)?.phone ?? '',
          pin: code.pin,
        })),
      )
      setNotice(null)
      setDialog(null)
      await staff.reload()
    } catch {
      setNotice('Les codes n’ont pas pu être générés. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-page page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Gestion</p>
          <h1>Chauffeurs et agents</h1>
        </div>
        <div className="admin-actions">
          <button className="outline-button" onClick={() => void run(exportDrivers)}>
            <Download size={17} /> Exporter
          </button>
          <button className="outline-button" onClick={() => setDialog({ type: 'import' })}>
            <Upload size={17} /> Importer
          </button>
          {withoutCode.length > 0 && (
            <button className="outline-button" onClick={() => setDialog({ type: 'codes' })}>
              <KeyRound size={17} /> Générer les codes ({withoutCode.length})
            </button>
          )}
          <button className="primary-small" onClick={() => setDialog({ type: 'new' })}>
            <UserPlus size={17} /> Nouvel utilisateur
          </button>
        </div>
      </div>
      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Rechercher : nom, téléphone, N°, qualification…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setLimit(PAGE)
          }}
        />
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
                <th>N°</th>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Qualification</th>
                <th>Véhicule</th>
                <th>Code</th>
                <th>État</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.slice(0, limit).map((user) => (
                <tr key={user.id} className={user.active ? '' : 'muted-row'}>
                  <td>{user.employee_no ?? '—'}</td>
                  <td>
                    <strong>{user.full_name}</strong>
                  </td>
                  <td>{user.phone}</td>
                  <td>{ROLE_LABEL[user.role]}</td>
                  <td>{user.qualification ?? '—'}</td>
                  <td>{user.role === 'driver' ? (user.vehicle ?? '—') : ''}</td>
                  <td>{user.role === 'admin' ? '' : user.has_code ? 'Défini' : 'À générer'}</td>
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
                          <button
                            className="text-button"
                            onClick={() => void run(() => setUserActive(user.id, !user.active))}
                          >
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
          {visible.length > limit && (
            <button className="text-button more-button" onClick={() => setLimit(limit + PAGE)}>
              Afficher plus ({visible.length - limit} restants)
            </button>
          )}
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
      {dialog?.type === 'import' && (
        <ImportModal
          title="Importer les conducteurs"
          eyebrow="Chauffeurs"
          hint="Choisissez la liste du personnel conducteur (colonnes N°, NOM, PRENOMS, CONTACT, QUALIFICATION). Chaque chauffeur est reconnu par son N° : il est créé ou mis à jour. Le numéro de téléphone sert à la connexion et doit être unique."
          prepare={prepareDrivers}
          onTemplate={() => void downloadTemplate('drivers')}
          onClose={() => setDialog(null)}
          onDone={() => void staff.reload()}
        />
      )}
      {dialog?.type === 'codes' && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" aria-label="Générer les codes">
            <h2>Générer {withoutCode.length} codes</h2>
            <p className="modal-explanation">
              Un code à 4 chiffres est créé pour chaque compte sans code. Un fichier Excel « codes-chauffeurs
              » est téléchargé : <strong>c’est la seule fois où les codes sont visibles</strong>. Conservez-le
              en lieu sûr, remettez chaque code à son chauffeur, puis supprimez le fichier.
            </p>
            <button className="primary-button" disabled={busy} onClick={() => void createCodes()}>
              {busy ? 'Génération…' : 'Générer et télécharger'}
            </button>
            <button className="text-button" onClick={() => setDialog(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
