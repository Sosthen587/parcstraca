import { MapPin, MoreHorizontal, Search, Truck } from 'lucide-react'
import type { Mission } from '@/lib/types'
import { StatusLabel } from '@/features/admin/StatusLabel'

export function MissionTable({
  missions: rows,
  onValidate,
}: {
  missions: Mission[]
  onValidate: (mission: Mission) => void
}) {
  const moving = rows.filter((row) => row.status === 'sortie').length
  const back = rows.filter((row) => row.status === 'rentrée').length
  return (
    <section className="panel mission-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Suivi opérationnel</p>
          <h2>Camions du jour</h2>
        </div>
        <button className="icon-button">
          <MoreHorizontal size={19} />
        </button>
      </div>
      <div className="filter-row">
        <button className="filter-button active">
          Tous <span>{rows.length}</span>
        </button>
        <button className="filter-button">
          En mouvement <span>{moving}</span>
        </button>
        <button className="filter-button">
          Rentrés <span>{back}</span>
        </button>
        <div className="table-search">
          <Search size={15} />
          <span>Filtrer</span>
        </div>
      </div>
      <div className="mission-table">
        <div className="table-row table-header">
          <span>Véhicule</span>
          <span>Chauffeur</span>
          <span>Destination</span>
          <span>Statut</span>
          <span>Dernier relevé</span>
        </div>
        {rows.map((row) => (
          <div className="table-row" key={row.id}>
            <div className="vehicle-cell">
              <span className="vehicle-icon">
                <Truck size={16} />
              </span>
              <strong>{row.truck}</strong>
              <small>{row.trailer}</small>
            </div>
            <span>{row.driver}</span>
            <span className="destination-cell">
              <MapPin size={14} /> {row.destination}
            </span>
            <span className="status-cell">
              <StatusLabel status={row.status} />
              {row.status === 'prévue' && (
                <button className="text-button" onClick={() => onValidate(row)}>
                  Valider
                </button>
              )}
            </span>
            <span className="reading-cell">
              <strong>{row.mileage}</strong>
              <small>Kilométrage enregistré</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
