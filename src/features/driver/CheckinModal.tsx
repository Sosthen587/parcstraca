import { useState } from 'react'
import { Camera, Check, CircleAlert, Clock3, MapPin, X } from 'lucide-react'
import { formatTime } from '@/lib/format'

export function CheckinModal({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }) {
  const [step, setStep] = useState<'capture' | 'reading'>('capture')
  return (
    <div className="modal-backdrop">
      <div className="modal-card checkin-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Pointage · début</p>
            <h2>{step === 'capture' ? 'Photographiez le tableau de bord' : 'Vérifiez la lecture'}</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {step === 'capture' ? (
          <>
            <div className="camera-frame">
              <div className="camera-guides" />
              <Camera size={34} />
              <strong>Cadrez le tableau de bord</strong>
              <span>Contact allumé · camion à l’arrêt</span>
            </div>
            <div className="capture-meta">
              <span>
                <MapPin size={16} /> Position enregistrée
              </span>
              <span>
                <Clock3 size={16} /> {formatTime()} · Porto-Novo
              </span>
            </div>
            <label className="camera-input">
              <Camera size={18} /> Prendre la photo
              <input type="file" accept="image/*" capture="environment" onChange={() => setStep('reading')} />
            </label>
            <button className="modal-secondary" onClick={() => setStep('reading')}>
              Utiliser une photo de démonstration
            </button>
          </>
        ) : (
          <>
            <div className="reading-result">
              <div>
                <span>Kilométrage lu</span>
                <strong>
                  142 850 <small>km</small>
                </strong>
              </div>
              <div>
                <span>Niveau gasoil estimé</span>
                <strong>
                  78 <small>%</small>
                </strong>
                <div className="reading-bar">
                  <i />
                </div>
              </div>
            </div>
            <p className="modal-explanation">
              La lecture est une estimation. Confirmez si les chiffres correspondent à votre tableau de bord.
            </p>
            <button className="confirm-reading" onClick={onComplete}>
              <Check size={22} /> Confirmer le pointage
            </button>
            <button className="flag-reading" onClick={onComplete}>
              <CircleAlert size={18} /> La lecture est fausse
            </button>
          </>
        )}
      </div>
    </div>
  )
}
