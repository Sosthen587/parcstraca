import { Check, Headphones, X } from 'lucide-react'

export function LanguageModal({
  language,
  setLanguage,
  onClose,
}: {
  language: 'français' | 'fon'
  setLanguage: (language: 'français' | 'fon') => void
  onClose: () => void
}) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card language-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Accessibilité</p>
            <h2>Choisir la langue</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <p className="modal-explanation">
          Les consignes audio de l’application seront proposées dans cette langue.
        </p>
        <div className="language-options">
          <button
            className={language === 'français' ? 'selected' : ''}
            onClick={() => setLanguage('français')}
          >
            <span>FR</span>
            <strong>Français</strong>
            <Headphones size={18} />
          </button>
          <button className={language === 'fon' ? 'selected' : ''} onClick={() => setLanguage('fon')}>
            <span>FÒ</span>
            <strong>Fɔ̀ngbè · Fon</strong>
            <Headphones size={18} />
          </button>
        </div>
        <button className="confirm-reading" onClick={onClose}>
          <Check size={20} /> Continuer
        </button>
      </div>
    </div>
  )
}
