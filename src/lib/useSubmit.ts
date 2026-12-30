import { useState } from 'react'
import { friendlyError } from './errors'

export function useSubmit(onSuccess: () => void) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (action: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await action()
      onSuccess()
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message.startsWith('Le code')
          ? caught.message
          : friendlyError(caught),
      )
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, submit }
}
