import { useCallback, useMemo, useState } from 'react'
import { Download, Plus, Upload } from 'lucide-react'
import { useAsync } from '@/lib/useAsync'
import { downloadTemplate, exportFleet } from '@/features/imports/exports'
import { ImportModal } from '@/features/imports/ImportModal'
import { prepareFleet } from '@/features/imports/prepare'
import { fetchFleet, setTrailerActive, setVehicleActive, type Asset } from './api'
import { NewTrailerModal, NewVehicleModal } from './NewFleetModal'

const PAGE = 100
const STATE_LABEL: Record<string, string> = {
  operationnel: 'Opérationnel',
  en_panne: 'En panne',
  a_vendre: 'À vendre',
  en_panne_a_vendre: 'En panne · à vendre',
}

export function AdminFleet() {
  const load = useCallback(fetchFleet, [])
  const fleet = useAsync(load, { vehicles: [], trailers: [] })
  const [dialog, setDialog] = useState<'vehicle' | 'trailer' | 'import' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [shown, setShown] = useState({ vehicles: PAGE, trailers: PAGE })

  const categories = useMemo(
    () =>
      [
        ...new Set(
          [...fleet.data.vehicles, ...fleet.data.trailers].map((item) => item.category).filter(Boolean),
        ),
      ].sort() as string[],
    [fleet.data],
  )
  const matches = (item: Asset) => {
    const haystack =
      `${item.registration} ${item.make ?? ''} ${item.model ?? ''} ${item.type_label ?? ''} ${item.location ?? ''} ${item.chassis_number ?? ''}`.toLowerCase()
    return (!query || haystack.includes(query.toLowerCase())) && (!category || item.category === category)
  }
  const vehicles = fleet.data.vehicles.filter(matches)
  const trailers = fleet.data.trailers.filter(matches)

  const done = () => {
    setDialog(null)
    void fleet.reload()
  }
  const run = async (action: () => Promise<void>) => {
    try {
      await action()
      setNotice(null)
      await fleet.reload()
    } catch {
      setNotice('Action impossible. Réessayez.')
    }
  }

  const row = (item: Asset, mileage: number | null | undefined, toggle: () => Promise<void>) => (
    <tr key={item.id} className={item.active ? '' : 'muted-row'}>
      <td>
        <strong>{item.registration}</strong>
      </td>
      <td>{item.type_label ?? '—'}</td>
      <td>{[item.make, item.model].filter(Boolean).join(' ') || '—'}</td>
      <td>{item.condition_status ? STATE_LABEL[item.condition_status] : '—'}</td>
      <td>{item.location ?? '—'}</td>
      {mileage !== undefined && <td>{mileage === null ? '—' : `${mileage.toLocaleString('fr-FR')} km`}</td>}
      <td className="row-actions">
        <button className="text-button" onClick={() => void run(toggle)}>
          {item.active ? 'Désactiver' : 'Réactiver'}
        </button>
      </td>
    </tr>
  )

  return (
    <main className="admin-page page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Gestion</p>
          <h1>Parc roulant</h1>
        </div>
        <div className="admin-actions">
          <button className="outline-button" onClick={() => void run(exportFleet)}>
            <Download size={17} /> Exporter
          </button>
          <button className="outline-button" onClick={() => setDialog('import')}>
            <Upload size={17} /> Importer
          </button>
          <button className="outline-button" onClick={() => setDialog('trailer')}>
            <Plus size={17} /> Remorque
          </button>
          <button className="primary-small" onClick={() => setDialog('vehicle')}>
            <Plus size={17} /> Véhicule
          </button>
        </div>
      </div>
      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Rechercher : immatriculation, marque, châssis, emplacement…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setShown({ vehicles: PAGE, trailers: PAGE })
          }}
        />
        <select
          className="filter-select"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {(notice || fleet.error) && (
        <p className="login-error" role="alert">
          {notice ?? fleet.error}
        </p>
      )}
      <h2 className="section-title">Véhicules et engins ({vehicles.length})</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Immatriculation</th>
              <th>Type</th>
              <th>Marque et modèle</th>
              <th>État</th>
              <th>Emplacement</th>
              <th>Kilométrage</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {vehicles
              .slice(0, shown.vehicles)
              .map((item) => row(item, item.current_mileage, () => setVehicleActive(item.id, !item.active)))}
          </tbody>
        </table>
        {vehicles.length > shown.vehicles && (
          <button
            className="text-button more-button"
            onClick={() => setShown((current) => ({ ...current, vehicles: current.vehicles + PAGE }))}
          >
            Afficher plus ({vehicles.length - shown.vehicles} restants)
          </button>
        )}
      </div>
      <h2 className="section-title">Remorques ({trailers.length})</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Immatriculation</th>
              <th>Type</th>
              <th>Marque et modèle</th>
              <th>État</th>
              <th>Emplacement</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {trailers
              .slice(0, shown.trailers)
              .map((item) => row(item, undefined, () => setTrailerActive(item.id, !item.active)))}
          </tbody>
        </table>
        {trailers.length > shown.trailers && (
          <button
            className="text-button more-button"
            onClick={() => setShown((current) => ({ ...current, trailers: current.trailers + PAGE }))}
          >
            Afficher plus ({trailers.length - shown.trailers} restantes)
          </button>
        )}
      </div>
      {dialog === 'vehicle' && <NewVehicleModal onClose={() => setDialog(null)} onDone={done} />}
      {dialog === 'trailer' && <NewTrailerModal onClose={() => setDialog(null)} onDone={done} />}
      {dialog === 'import' && (
        <ImportModal
          title="Importer la flotte"
          eyebrow="Parc roulant"
          hint="Choisissez le fichier Excel de la flotte (mêmes colonnes que FLOTTE STRACA). La ligne est reconnue par l’immatriculation : un véhicule déjà présent est mis à jour, les autres sont créés. Les remorques sont classées à part."
          prepare={prepareFleet}
          onTemplate={() => void downloadTemplate('fleet')}
          onClose={() => setDialog(null)}
          onDone={() => void fleet.reload()}
        />
      )}
    </main>
  )
}
