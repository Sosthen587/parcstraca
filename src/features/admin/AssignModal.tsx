import { useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { useSubmit } from '@/lib/useSubmit'
import { assignVehicle, type StaffMember, type Vehicle } from './api'

export function AssignModal({
  user,
  vehicles,
  onClose,
  onDone,
}: {
  user: StaffMember
  vehicles: Vehicle[]
  onClose: () => void
  onDone: () => void
}) {
  const [vehicleId, setVehicleId] = useState(user.vehicleId ?? '')
  const { busy, error, submit } = useSubmit(onDone)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (vehicleId) void submit(() => assignVehicle(user.id, vehicleId))
  }

  return (
    <Modal title="Affecter un véhicule" eyebrow={user.full_name} onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Véhicule">
          <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            <option value="">Choisir…</option>
            {vehicles
              .filter((vehicle) => vehicle.active)
              .map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registration} · {vehicle.make} {vehicle.model}
                </option>
              ))}
          </select>
        </Field>
        <p className="modal-explanation">
          Si ce véhicule était déjà affecté à un autre chauffeur, cette affectation est clôturée.
        </p>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy || !vehicleId}>
          {busy ? 'Enregistrement…' : 'Affecter'}
        </button>
      </form>
    </Modal>
  )
}
