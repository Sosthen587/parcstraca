import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Field, Modal } from '@/components/Modal'
import { SearchPick } from '@/components/SearchPick'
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
  const [vehicleId, setVehicleId] = useState('')
  const [trailerId, setTrailerId] = useState('')
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState(today())
  const { busy, error, submit } = useSubmit(onDone)

  const drivers = staff.data.filter((user) => user.role === 'driver' && user.active)
  const driver = drivers.find((user) => user.id === driverId)

  // Le véhicule affecté au chauffeur est proposé par défaut, mais reste modifiable.
  useEffect(() => {
    setVehicleId(driver?.vehicleId ?? '')
  }, [driver])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!driver || !vehicleId || !destination.trim()) return
    void submit(() =>
      createMission({
        driver_id: driver.id,
        vehicle_id: vehicleId,
        trailer_id: trailerId || null,
        destination: destination.trim(),
        mission_date: date,
      }),
    )
  }

  return (
    <Modal title="Nouvelle mission" eyebrow="Missions" onClose={onClose}>
      <form className="form-grid" onSubmit={onSubmit}>
        <Field label="Chauffeur (nom ou début du nom)">
          <SearchPick
            options={drivers.map((user) => ({ id: user.id, label: user.full_name }))}
            value={driverId}
            onChange={setDriverId}
          />
        </Field>
        <Field label="Véhicule">
          <SearchPick
            key={driver?.id ?? 'none'}
            options={fleet.data.vehicles
              .filter((item) => item.active)
              .map((item) => ({ id: item.id, label: item.registration }))}
            value={vehicleId}
            onChange={setVehicleId}
            placeholder="Immatriculation"
          />
        </Field>
        <Field label="Remorque (facultatif)">
          <SearchPick
            options={fleet.data.trailers
              .filter((item) => item.active)
              .map((item) => ({ id: item.id, label: item.registration }))}
            value={trailerId}
            onChange={setTrailerId}
            placeholder="Immatriculation"
          />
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
        <button
          className="primary-button"
          type="submit"
          disabled={busy || !driver || !vehicleId || !destination.trim()}
        >
          {busy ? 'Création…' : 'Créer la mission'}
        </button>
      </form>
    </Modal>
  )
}
