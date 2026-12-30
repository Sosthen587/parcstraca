import { useCallback, useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { useAsync } from '@/lib/useAsync'
import { useSubmit } from '@/lib/useSubmit'
import { createMission, fetchFleet, fetchStaff } from './api'

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Porto-Novo' }).format(new Date())

export function NewMissionModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const loadStaff = useCallback(fetchStaff, [])
  const loadFleet = useCallback(fetchFleet, [])
  const staff = useAsync(loadStaff, [])
  const fleet = useAsync(loadFleet, { vehicles: [], trailers: [] })
  const [driverId, setDriverId] = useState('')
  const [trailerId, setTrailerId] = useState('')
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState(today())
  const { busy, error, submit } = useSubmit(onDone)

  const drivers = staff.data.filter((user) => user.role === 'driver' && user.active && user.vehicleId)
  const driver = drivers.find((user) => user.id === driverId)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!driver?.vehicleId || !destination.trim()) return
    void submit(() =>
      createMission({
        driver_id: driver.id,
        vehicle_id: driver.vehicleId as string,
        trailer_id: trailerId || null,
        destination: destination.trim(),
        mission_date: date,
      }),
    )
  }

  return (
    <Modal title="Nouvelle mission" eyebrow="Missions" onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Chauffeur">
          <select value={driverId} onChange={(event) => setDriverId(event.target.value)}>
            <option value="">Choisir…</option>
            {drivers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.full_name} · {user.vehicle}
              </option>
            ))}
          </select>
        </Field>
        {!staff.loading && drivers.length === 0 && (
          <p className="modal-explanation">
            Aucun chauffeur n’a de véhicule affecté. Affectez-en un dans « Chauffeurs ».
          </p>
        )}
        <Field label="Remorque (facultatif)">
          <select value={trailerId} onChange={(event) => setTrailerId(event.target.value)}>
            <option value="">Aucune</option>
            {fleet.data.trailers
              .filter((trailer) => trailer.active)
              .map((trailer) => (
                <option key={trailer.id} value={trailer.id}>
                  {trailer.registration}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Destination">
          <input value={destination} onChange={(event) => setDestination(event.target.value)} />
        </Field>
        <Field label="Date">
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button" type="submit" disabled={busy || !driver || !destination.trim()}>
          {busy ? 'Création…' : 'Créer la mission'}
        </button>
      </form>
    </Modal>
  )
}
