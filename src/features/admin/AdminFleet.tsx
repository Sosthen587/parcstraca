import { EmptyState } from '@/components/EmptyState'

export function AdminFleet() {
  return (
    <main className="page-content">
      <div className="page-heading-row">
        <div>
          <h1>Parc roulant</h1>
        </div>
      </div>
      <EmptyState label="Bientôt disponible" />
    </main>
  )
}
