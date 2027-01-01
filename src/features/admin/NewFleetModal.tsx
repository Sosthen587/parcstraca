import { useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { useSubmit } from '@/lib/useSubmit'
import { createTrailer, createVehicle, type VehicleKind } from './api'

export function NewVehicleModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [registration, setRegistration] = useState('')
  const [type, setType] = useState<VehicleKind>('tracteur')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [mileage, setMileage] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const { busy, error, submit } = useSubmit(onDone)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!registration.trim() || !make.trim() || !model.trim())
      return setFormError('Renseignez l’immatriculation, la marque et le modèle.')
    setFormError(null)
    void submit(() =>
      createVehicle({
        registration: registration.trim().toUpperCase(),
        vehicle_type: type,
        make: make.trim(),
        model: model.trim(),
        current_mileage: mileage ? Number(mileage) : null,
      }),
    )
  }

  return (
    <Modal title="Nouveau véhicule" eyebrow="Parc roulant" onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Immatriculation">
          <input
            value={registration}
            onChange={(event) => setRegistration(event.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field label="Type">
          <select value={type} onChange={(event) => setType(event.target.value as VehicleKind)}>
            <option value="tracteur">Tracteur</option>
            <option value="porteur">Porteur</option>
            <option value="leger">Véhicule léger</option>
            <option value="bus">Bus</option>
            <option value="engin">Engin</option>
            <option value="installation">Installation technique</option>
          </select>
        </Field>
        <Field label="Marque">
          <input value={make} onChange={(event) => setMake(event.target.value)} />
        </Field>
        <Field label="Modèle">
          <input value={model} onChange={(event) => setModel(event.target.value)} />
        </Field>
        <Field label="Kilométrage actuel (facultatif)">
          <input
            inputMode="numeric"
            value={mileage}
            onChange={(event) => setMileage(event.target.value.replace(/\D/g, ''))}
          />
        </Field>
        {(formError || error) && (
          <p className="login-error" role="alert">
            {formError ?? error}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Création…' : 'Ajouter le véhicule'}
        </button>
      </form>
    </Modal>
  )
}

export function NewTrailerModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [registration, setRegistration] = useState('')
  const { busy, error, submit } = useSubmit(onDone)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (registration.trim()) void submit(() => createTrailer(registration.trim().toUpperCase()))
  }

  return (
    <Modal title="Nouvelle remorque" eyebrow="Parc roulant" onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Immatriculation">
          <input
            value={registration}
            onChange={(event) => setRegistration(event.target.value)}
            autoComplete="off"
          />
        </Field>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy || !registration.trim()}>
          {busy ? 'Création…' : 'Ajouter la remorque'}
        </button>
      </form>
    </Modal>
  )
}
