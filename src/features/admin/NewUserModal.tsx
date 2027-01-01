import { useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { friendlyError, isWeakPin } from '@/lib/errors'
import { canonicalPhone } from '@/lib/phone'
import { useSubmit } from '@/lib/useSubmit'
import { createUser } from './api'

export function NewUserModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<'driver' | 'security'>('driver')
  const [pin, setPin] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const { busy, error, submit } = useSubmit(onDone)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const digits = canonicalPhone(phone)
    if (fullName.trim().length < 3) return setFormError('Entrez le nom complet.')
    if (digits.length < 8 || digits.length > 15)
      return setFormError('Le numéro doit contenir 8 à 15 chiffres.')
    if (!/^\d{4}$/.test(pin)) return setFormError('Le code doit contenir exactement 4 chiffres.')
    if (isWeakPin(pin)) return setFormError('Ce code est trop simple (1234, 1111…). Choisissez-en un autre.')
    setFormError(null)
    void submit(() => createUser({ full_name: fullName.trim(), phone: digits, role, pin }))
  }

  return (
    <Modal title="Nouvel utilisateur" eyebrow="Gestion" onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Nom complet">
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="off" />
        </Field>
        <Field label="Téléphone (chiffres seuls)">
          <input
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="0197000000"
          />
        </Field>
        <Field label="Rôle">
          <select value={role} onChange={(event) => setRole(event.target.value as 'driver' | 'security')}>
            <option value="driver">Chauffeur</option>
            <option value="security">Agent de sécurité</option>
          </select>
        </Field>
        <Field label="Code à 4 chiffres">
          <input
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
            autoComplete="off"
          />
        </Field>
        {(formError || error) && (
          <p className="login-error" role="alert">
            {formError ?? error ?? friendlyError('')}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Création…' : 'Créer le compte'}
        </button>
      </form>
    </Modal>
  )
}
