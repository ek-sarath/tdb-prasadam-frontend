import type { Temple } from '../types'

type TemplePickerProps = {
  temples: Temple[]
  selectedId: string | undefined
  onSelect: (templeId: string) => void
}

export function TemplePicker({ temples, selectedId, onSelect }: TemplePickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 font-display text-xl font-bold">Choose a temple</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {temples.map((temple) => (
          <label
            key={temple.id}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-control border-2 border-edge bg-surface px-4 py-2 hover:bg-leaf-tint has-checked:border-leaf has-checked:bg-leaf has-checked:text-surface"
          >
            <input
              type="radio"
              name="temple"
              value={temple.id}
              checked={temple.id === selectedId}
              onChange={() => onSelect(temple.id)}
              className="size-5 shrink-0 accent-turmeric"
            />
            <span>
              <span className="block text-lg leading-tight font-semibold">{temple.place}</span>
              <span className="block leading-tight">{temple.name}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
