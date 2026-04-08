import type { TodoFilter } from './types'

interface TodoFiltersProps {
  value: TodoFilter
  onChange: (filter: TodoFilter) => void
}

const FILTER_OPTIONS: Array<{ label: string; value: TodoFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Incomplete', value: 'incomplete' },
  { label: 'Completed', value: 'completed' },
]

export function TodoFilters({ value, onChange }: TodoFiltersProps) {
  return (
    <div className="todo-filters" role="toolbar" aria-label="Filter todos">
      {FILTER_OPTIONS.map((option) => (
        <button
          key={option.value}
          className="todo-filters__button"
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
