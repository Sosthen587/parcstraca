import { MapPin } from 'lucide-react'

export function TelemetryCard({
  icon: Icon,
  label,
  value,
  tone,
  progress,
}: {
  icon: typeof MapPin
  label: string
  value: string
  tone: 'blue' | 'light' | 'orange'
  progress?: number
}) {
  return (
    <div className={`telemetry-card ${tone}`}>
      <div className="telemetry-label">
        <Icon size={18} />
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      {progress !== undefined && (
        <div className="fuel-progress">
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  )
}
