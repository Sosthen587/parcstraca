import { useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { useAsync } from '@/lib/useAsync'
import { fetchFleet, setTrailerActive, setVehicleActive } from './api'
import { NewTrailerModal, NewVehicleModal } from './NewFleetModal'

export function AdminFleet() {
  const load = useCallback(fetchFleet, [])
  const fleet = useAsync(load, { vehicles: [], trailers: [] })
  const [dialog, setDialog] = useState<'vehicle' | 'trailer' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const done = () => {
    setDialog(null)
    void fleet.reload()
  }

  const toggle = async (action: () => Promise<void>) => {
    try {
      await action()
      setNotice(null)
      await fleet.reload()
    } catch {
      setNotice('Action impossible. Réessayez.')
    }
  }

  return (
    <main className="admin-page page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Gestion</p>
          <h1>Parc roulant</h1>
        </div>
        <div className="admin-actions">
          <button className="outline-button" onClick={() => setDialog('trailer')}>
            <Plus size={17} /> Remorque
          </button>
          <button className="primary-small" onClick={() => setDialog('vehicle')}>
            <Plus size={17} /> Véhicule
          </button>
        </div>
      </div>
      {(notice || fleet.error) && (
        <p className="login-error" role="alert">
          {notice ?? fleet.error}
        </p>
      )}
      <h2 className="section-title">Tracteurs et porteurs</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Immatriculation</th>
              <th>Type</th>
              <th>Marque et modèle</th>
              <th>Kilométrage</th>
              <th>État</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {fleet.data.vehicles.map((vehicle) => (
              <tr key={vehicle.id} className={vehicle.active ? '' : 'muted-row'}>
                <td>
                  <strong>{vehicle.registration}</strong>
                </td>
                <td>{vehicle.vehicle_type === 'tracteur' ? 'Tracteur' : 'Porteur'}</td>
                <td>
                  {vehicle.make} {vehicle.model}
                </td>
                <td>{vehicle.current_mileage.toLocaleString('fr-FR')} km</td>
                <td>{vehicle.active ? 'Actif' : 'Désactivé'}</td>
                <td className="row-actions">
                  <button
                    className="text-button"
                    onClick={() => void toggle(() => setVehicleActive(vehicle.id, !vehicle.active))}
                  >
                    {vehicle.active ? 'Désactiver' : 'Réactiver'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="section-title">Remorques</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Immatriculation</th>
              <th>État</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {fleet.data.trailers.map((trailer) => (
              <tr key={trailer.id} className={trailer.active ? '' : 'muted-row'}>
                <td>
                  <strong>{trailer.registration}</strong>
                </td>
                <td>{trailer.active ? 'Active' : 'Désactivée'}</td>
                <td className="row-actions">
                  <button
                    className="text-button"
                    onClick={() => void toggle(() => setTrailerActive(trailer.id, !trailer.active))}
                  >
                    {trailer.active ? 'Désactiver' : 'Réactiver'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialog === 'vehicle' && <NewVehicleModal onClose={() => setDialog(null)} onDone={done} />}
      {dialog === 'trailer' && <NewTrailerModal onClose={() => setDialog(null)} onDone={done} />}
    </main>
  )
}
