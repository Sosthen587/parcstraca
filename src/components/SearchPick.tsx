import { useId, useState } from 'react'

export interface PickOption {
  id: string
  label: string
}

/** Champ de recherche avec liste de suggestions : adapté à des listes de plusieurs centaines d'éléments. */
export function SearchPick({
  options,
  value,
  onChange,
  placeholder,
}: {
  options: PickOption[]
  value: string
  onChange: (id: string) => void
  placeholder?: string
}) {
  const listId = useId()
  const [text, setText] = useState(() => options.find((option) => option.id === value)?.label ?? '')

  return (
    <>
      <input
        list={listId}
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => {
          setText(event.target.value)
          onChange(options.find((option) => option.label === event.target.value)?.id ?? '')
        }}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option.id} value={option.label} />
        ))}
      </datalist>
    </>
  )
}
