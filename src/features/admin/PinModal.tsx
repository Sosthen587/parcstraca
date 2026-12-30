import { useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { isWeakPin } from '@/lib/errors'
import { useSubmit } from '@/lib/useSubmit'
import { setUserPin, type StaffMember } from './api'

export function PinModal({
  user,
  onClose,
  onDone,
}: {
  user: StaffMember
  onClose: () => void
  onDone: () => void
}) {
  const [pin, setPin] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const { busy, error, submit } = useSubmit(onDone)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!/^\d{4}$/.test(pin)) return setFormError('Le code doit contenir exactement 4 chiffres.')
    if (isWeakPin(pin)) return setFormError('Ce code est trop simple. Choisissez-en un autre.')
    setFormError(null)
    void submit(() => setUserPin(user.id, pin))
  }

  return (
    <Modal title="Nouveau code" eyebrow={user.full_name} onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <p className="modal-explanation">Le compte est aussi débloqué si le code était bloqué.</p>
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
            {formError ?? error}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Enregistrement…' : 'Enregistrer le code'}
        </button>
      </form>
    </Modal>
  )
}
