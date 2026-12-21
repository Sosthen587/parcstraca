import { EmptyState } from '@/components/EmptyState'

export function AdminAlerts() {
  return (
    <main className="page-content">
      <div className="page-heading-row">
        <div>
          <h1>Alertes</h1>
        </div>
      </div>
      <EmptyState label="Bientôt disponible" />
    </main>
  )
}
