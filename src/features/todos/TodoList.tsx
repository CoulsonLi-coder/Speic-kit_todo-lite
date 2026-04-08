import type { Todo, TodoFilter } from './types'
import { TodoItem } from './TodoItem'

interface TodoListProps {
  todos: Todo[]
  filter: TodoFilter
  totalCount: number
  editingId: string | null
  editValue: string
  onEditStart: (todo: Todo) => void
  onEditChange: (value: string) => void
  onEditSave: (todoId: string) => void
  onEditCancel: () => void
  onToggle: (todoId: string) => void
  onDelete: (todoId: string) => void
}

function getEmptyState(filter: TodoFilter, totalCount: number) {
  if (totalCount === 0) {
    return {
      title: 'No tasks yet.',
      copy: 'Add your first todo to start building the list.',
    }
  }

  if (filter === 'completed') {
    return {
      title: 'No completed tasks.',
      copy: 'Complete a task to see it here.',
    }
  }

  if (filter === 'incomplete') {
    return {
      title: 'No incomplete tasks.',
      copy: 'Everything is done right now.',
    }
  }

  return {
    title: 'No tasks yet.',
    copy: 'Add your first todo to start building the list.',
  }
}

export function TodoList({
  todos,
  filter,
  totalCount,
  editingId,
  editValue,
  onEditStart,
  onEditChange,
  onEditSave,
  onEditCancel,
  onToggle,
  onDelete,
}: TodoListProps) {
  if (todos.length === 0) {
    const emptyState = getEmptyState(filter, totalCount)

    return (
      <section className="todo-list todo-list--empty" aria-label="Todo list">
        <p className="todo-list__empty-title">{emptyState.title}</p>
        <p className="todo-list__empty-copy">{emptyState.copy}</p>
      </section>
    )
  }

  return (
    <section className="todo-list" aria-label="Todo list">
      <ul className="todo-list__items">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            isEditing={editingId === todo.id}
            editValue={editingId === todo.id ? editValue : ''}
            onEditStart={onEditStart}
            onEditChange={onEditChange}
            onEditSave={onEditSave}
            onEditCancel={onEditCancel}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  )
}
