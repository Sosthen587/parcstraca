import { PackageCheck } from 'lucide-react'

export function MetricCard({
  label,
  value,
  detail,
  tone,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  tone: string
  icon: typeof PackageCheck
}) {
  return (
    <div className={`metric-card ${tone}`}>
      <div className="metric-topline">
        <span>{label}</span>
        <Icon size={19} />
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}
