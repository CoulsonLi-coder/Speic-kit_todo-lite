interface TodoComposerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export function TodoComposer({ value, onChange, onSubmit }: TodoComposerProps) {
  return (
    <form
      className="todo-composer"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <label className="todo-composer__label" htmlFor="todo-input">
        Todo text
      </label>
      <div className="todo-composer__controls">
        <input
          id="todo-input"
          className="todo-composer__input"
          name="todo"
          type="text"
          value={value}
          maxLength={201}
          placeholder="Add a task to remember"
          onChange={(event) => onChange(event.target.value)}
        />
        <button className="todo-composer__button" type="submit">
          Add todo
        </button>
      </div>
    </form>
  )
}
