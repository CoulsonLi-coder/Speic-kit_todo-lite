import type { Todo } from './types'

interface TodoItemProps {
  todo: Todo
  isEditing: boolean
  editValue: string
  onEditStart: (todo: Todo) => void
  onEditChange: (value: string) => void
  onEditSave: (todoId: string) => void
  onEditCancel: () => void
  onToggle: (todoId: string) => void
  onDelete: (todoId: string) => void
}

export function TodoItem({
  todo,
  isEditing,
  editValue,
  onEditStart,
  onEditChange,
  onEditSave,
  onEditCancel,
  onToggle,
  onDelete,
}: TodoItemProps) {
  const toggleLabel = todo.completed ? `Mark ${todo.text} as incomplete` : `Mark ${todo.text} as complete`

  return (
    <li className={`todo-item ${todo.completed ? 'todo-item--completed' : ''}`}>
      {isEditing ? (
        <form
          className="todo-item__editor"
          onSubmit={(event) => {
            event.preventDefault()
            onEditSave(todo.id)
          }}
        >
          <label className="todo-item__editor-label" htmlFor={`edit-${todo.id}`}>
            Edit todo text
          </label>
          <input
            id={`edit-${todo.id}`}
            className="todo-item__editor-input"
            type="text"
            value={editValue}
            maxLength={201}
            aria-label="Edit todo text"
            onChange={(event) => onEditChange(event.target.value)}
          />
          <div className="todo-item__editor-actions">
            <button className="todo-item__action todo-item__action--primary" type="submit">
              Save changes
            </button>
            <button className="todo-item__action" type="button" onClick={onEditCancel}>
              Cancel edit
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="todo-item__main">
            <button className="todo-item__toggle" type="button" aria-label={toggleLabel} onClick={() => onToggle(todo.id)}>
              {todo.completed ? 'Reopen' : 'Complete'}
            </button>
            <div className="todo-item__content">
              <p className={`todo-item__text ${todo.completed ? 'todo-item__text--completed' : ''}`}>{todo.text}</p>
              <span className="todo-item__status">{todo.completed ? 'Completed' : 'Incomplete'}</span>
            </div>
          </div>
          <div className="todo-item__actions">
            <button
              className="todo-item__action"
              type="button"
              aria-label={`Edit ${todo.text}`}
              onClick={() => onEditStart(todo)}
            >
              Edit
            </button>
            <button
              className="todo-item__action todo-item__action--danger"
              type="button"
              aria-label={`Delete ${todo.text}`}
              onClick={() => onDelete(todo.id)}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  )
}
