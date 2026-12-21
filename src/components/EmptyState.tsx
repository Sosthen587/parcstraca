import { PackageCheck } from 'lucide-react'

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="empty-state">
      <PackageCheck size={28} />
      <strong>{label}</strong>
      <span>Les nouveaux passages apparaîtront ici.</span>
    </div>
  )
}
