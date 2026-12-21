import { ChevronRight, Container, FileCheck2, Truck, UserRound } from 'lucide-react'
import type { Mission } from '@/lib/types'
import { StatusLabel } from '@/features/admin/StatusLabel'

export function AdminMissions({
  missions: rows,
  onValidate,
}: {
  missions: Mission[]
  onValidate: (mission: Mission) => void
}) {
  return (
    <main className="page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Opérations</p>
          <h1>Missions</h1>
          <p className="page-subtitle">Validez les demandes et suivez les passages.</p>
        </div>
        <button className="primary-small">
          <FileCheck2 size={17} /> Nouvelle mission
        </button>
      </div>
      <div className="mission-cards">
        {rows.map((row) => (
          <article className="mission-admin-card" key={row.id}>
            <div className="mission-card-head">
              <span className="mission-id">{row.id}</span>
              <StatusLabel status={row.status} />
            </div>
            <h2>{row.destination}</h2>
            <p>
              <UserRound size={14} /> {row.driver}
            </p>
            <div className="mission-plates">
              <span>
                <Truck size={15} /> {row.truck}
              </span>
              <span>
                <Container size={15} /> {row.trailer}
              </span>
            </div>
            <div className="mission-card-footer">
              <span>{row.validatedAt ? `Validée à ${row.validatedAt}` : 'En attente de validation'}</span>
              {row.status === 'prévue' && (
                <button className="text-button" onClick={() => onValidate(row)}>
                  Valider <ChevronRight size={15} />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
