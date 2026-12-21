import { useState, type FormEvent } from 'react'
import { ArrowRight, Headphones, LogIn, ShieldCheck, Truck, UserRound } from 'lucide-react'
import { LanguageModal } from '@/components/LanguageModal'
import { formatTime } from '@/lib/format'
import type { Language } from '@/lib/types'
import { LoginError } from './api'
import { PinPad } from './PinPad'
import { useAuth } from './AuthProvider'

export function LoginScreen({
  language,
  setLanguage,
}: {
  language: Language
  setLanguage: (language: Language) => void
}) {
  const { signIn } = useAuth()
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showLanguage, setShowLanguage] = useState(false)

  const canSubmit = phone.replace(/\D/g, '').length >= 8 && pin.length === 4 && !busy

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    setBusy(true)
    setError(null)
    try {
      await signIn(phone, pin)
    } catch (caught) {
      setError(caught instanceof LoginError ? caught.message : 'Connexion impossible. Vérifiez le réseau.')
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-visual">
        <div className="visual-shade" />
        <div className="login-visual-content">
          <div className="brand-lockup light">
            <div className="brand-mark">
              <Truck size={20} />
            </div>
            <div>
              <strong>
                PARC <span>CONTROL</span>
              </strong>
              <small>Entrées, sorties & pointages</small>
            </div>
          </div>
          <div className="visual-quote">
            <span>01</span>
            <p>
              Chaque sortie compte.
              <br />
              <strong>Chaque retour aussi.</strong>
            </p>
          </div>
        </div>
      </div>
      <section className="login-panel">
        <form className="login-panel-inner" onSubmit={submit}>
          <div className="language-line">
            <span>{formatTime()} · Porto-Novo</span>
            <button type="button" className="text-button" onClick={() => setShowLanguage(true)}>
              <Headphones size={15} /> {language}
            </button>
          </div>
          <div className="login-heading">
            <p className="eyebrow">Accès sécurisé</p>
            <h1>Bonjour.</h1>
            <p>Entrez votre numéro et votre code.</p>
          </div>
          <div className="phone-field">
            <UserRound size={17} />
            <input
              aria-label="Numéro de téléphone"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Numéro de téléphone"
            />
          </div>
          <div className="pin-dots" aria-label="Code saisi">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className={pin.length > index ? 'filled' : ''} />
            ))}
          </div>
          <PinPad pin={pin} setPin={setPin} />
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary-button login-button" disabled={!canSubmit}>
            <LogIn size={19} /> {busy ? 'Vérification…' : 'Entrer dans mon espace'} <ArrowRight size={18} />
          </button>
          <p className="login-note">
            <ShieldCheck size={15} /> Après 5 erreurs, l’accès est bloqué quelques minutes.
          </p>
        </form>
      </section>
      {showLanguage && (
        <LanguageModal language={language} setLanguage={setLanguage} onClose={() => setShowLanguage(false)} />
      )}
    </main>
  )
}
