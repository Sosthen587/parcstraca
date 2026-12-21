import {
  ArrowRight,
  Camera,
  Clock3,
  Container,
  Fuel,
  Gauge,
  Headphones,
  LogOut,
  MapPin,
  WifiOff,
} from 'lucide-react'
import type { Mission } from '@/lib/types'
import { formatTime } from '@/lib/format'
import { TelemetryCard } from '@/features/driver/TelemetryCard'

export function DriverHome({
  mission,
  checkinDone,
  gateRequested,
  online,
  openCheckin,
  openGate,
  openLanguage,
}: {
  mission: Mission
  checkinDone: boolean
  gateRequested: boolean
  online: boolean
  openCheckin: () => void
  openGate: () => void
  openLanguage: () => void
}) {
  const actionLabel = !checkinDone
    ? 'Pointer le début de journée'
    : gateRequested
      ? 'Pointer la fin de journée'
      : 'Demander à sortir'
  const actionIcon = !checkinDone ? Camera : gateRequested ? Camera : LogOut
  const action = !checkinDone ? openCheckin : gateRequested ? openCheckin : openGate
  const Icon = actionIcon
  return (
    <main className="driver-page">
      <section className="driver-hero">
        <div className="hero-overlay" />
        <div className="driver-hero-top">
          <div>
            <p className="eyebrow light-text">Mission du jour</p>
            <h1>{mission.destination}</h1>
            <p className="hero-date">Aujourd’hui · départ prévu à 07:00</p>
          </div>
          <button className="round-audio" onClick={openLanguage} aria-label="Écouter la consigne">
            <Headphones size={20} />
          </button>
        </div>
        <div className="telemetry-grid">
          <TelemetryCard icon={MapPin} label="Destination" value={mission.destination} tone="blue" />
          <TelemetryCard icon={Gauge} label="Kilométrage" value={mission.mileage} tone="light" />
          <TelemetryCard
            icon={Fuel}
            label="Niveau gasoil"
            value={mission.fuel === null ? '—' : `${mission.fuel}%`}
            tone="orange"
            progress={mission.fuel ?? 0}
          />
        </div>
        <div className="vehicle-identification">
          <div>
            <span>Tracteur affecté</span>
            <strong>{mission.truck}</strong>
          </div>
          <div className="ident-divider" />
          <div>
            <span>Remorque</span>
            <strong>
              <Container size={19} /> {mission.trailer}
            </strong>
          </div>
          <div className="last-reading">
            <Clock3 size={15} /> Relevé {formatTime()}
          </div>
        </div>
      </section>
      <section className="driver-action-zone">
        <div className="action-status">
          <span className={`status-dot ${checkinDone ? 'green' : 'orange'}`} />
          <div>
            <strong>
              {!checkinDone
                ? 'Pointage requis'
                : gateRequested
                  ? 'Sortie enregistrée'
                  : 'Prêt pour la sortie'}
            </strong>
            <span>
              {!online
                ? 'Action enregistrée sur le téléphone'
                : !checkinDone
                  ? 'Camion à l’arrêt · contact allumé'
                  : gateRequested
                    ? 'Attendez la confirmation du poste sécurité'
                    : 'Votre début de journée est enregistré'}
            </span>
          </div>
        </div>
        <button className={`big-action ${gateRequested ? 'secondary-action' : ''}`} onClick={action}>
          <span className="big-action-icon">
            <Icon size={28} />
          </span>
          <span>{actionLabel}</span>
          <ArrowRight size={22} />
        </button>
        <div className="driver-footnote">
          <WifiOff size={15} /> La journée continue même sans réseau. Les actions seront envoyées
          automatiquement.
        </div>
      </section>
    </main>
  )
}
