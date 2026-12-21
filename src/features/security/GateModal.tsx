import { useState } from 'react'
import { Check, CircleAlert, LogOut, X, ArrowLeft } from 'lucide-react'
import type { Mission } from '@/lib/types'
import { initials } from '@/lib/format'

export function GateModal({
  mission,
  onClose,
  onComplete,
}: {
  mission: Mission
  onClose: () => void
  onComplete: () => void
}) {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <div className="modal-backdrop">
      <div className="modal-card gate-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Contrôle au portail</p>
            <h2>{confirmed ? 'Confirmer le passage' : 'Vérifier avant de laisser sortir'}</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {!confirmed ? (
          <>
            <div className="gate-driver">
              <div className="avatar large">{initials(mission.driver)}</div>
              <div>
                <strong>{mission.driver}</strong>
                <span>{mission.destination}</span>
              </div>
              <Check size={20} className="verified-icon" />
            </div>
            <div className="plate-checks">
              <div>
                <span>Tracteur</span>
                <strong>{mission.truck}</strong>
                <Check size={18} />
              </div>
              <div>
                <span>Remorque</span>
                <strong>{mission.trailer}</strong>
                <Check size={18} />
              </div>
            </div>
            <button className="confirm-reading" onClick={() => setConfirmed(true)}>
              <Check size={22} /> Plaques conformes
            </button>
            <button className="flag-reading">
              <CircleAlert size={18} /> Plaque différente
            </button>
          </>
        ) : (
          <>
            <div className="confirm-screen">
              <span className="confirm-icon">
                <Check size={34} />
              </span>
              <strong>Vous confirmez la sortie de ce camion ?</strong>
              <span>
                {mission.truck} · {mission.trailer}
              </span>
              <small>Cette action sera enregistrée avec votre nom et l’heure.</small>
            </div>
            <button className="confirm-reading" onClick={onComplete}>
              <LogOut size={20} /> Confirmer « Sorti »
            </button>
            <button className="modal-secondary" onClick={() => setConfirmed(false)}>
              <ArrowLeft size={16} /> Revenir à la vérification
            </button>
          </>
        )}
      </div>
    </div>
  )
}
