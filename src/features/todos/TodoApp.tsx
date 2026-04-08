import { useState } from 'react'
import { TodoComposer } from './TodoComposer'
import { TodoFilters } from './TodoFilters'
import { TodoList } from './TodoList'
import { loadTodos, saveTodos } from './todoStorage'
import { validateTodoText } from './todoValidation'
import type { EditorState, FeedbackMessage, Todo, TodoFilter } from './types'

const EMPTY_EDITOR_STATE: EditorState = {
  editingId: null,
  draftText: '',
}

const FEEDBACK_COPY = {
  created: 'Todo added.',
  updated: 'Todo updated.',
  hiddenCreated: 'Todo added, but it is hidden by the current filter.',
  createSaveFailed: 'Could not save changes locally. Your draft is still available.',
  editSaveFailed: 'Could not save changes locally. Your edit is still available.',
  rollbackSaveFailed: 'Could not save changes locally. The last saved list was kept.',
} as const

function matchesFilter(todo: Todo, filter: TodoFilter) {
  if (filter === 'completed') {
    return todo.completed
  }

  if (filter === 'incomplete') {
    return !todo.completed
  }

  return true
}

function createTodoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function TodoApp() {
  const [initialLoad] = useState(loadTodos)
  const [todos, setTodos] = useState<Todo[]>(() => initialLoad.todos)
  const [filter, setFilter] = useState<TodoFilter>('all')
  const [draftText, setDraftText] = useState('')
  const [editorState, setEditorState] = useState<EditorState>(EMPTY_EDITOR_STATE)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(() => {
    if (!initialLoad.recoveryMessage) {
      return null
    }

    return {
      kind: 'recovery',
      source: 'load',
      message: initialLoad.recoveryMessage,
    }
  })
  const visibleTodos = todos.filter((todo) => matchesFilter(todo, filter))

  const clearTransientFeedback = () => {
    setFeedback((currentFeedback) => {
      if (currentFeedback?.kind === 'recovery') {
        return currentFeedback
      }

      return null
    })
  }

  const commitTodos = (nextTodos: Todo[], failureMessage: string) => {
    const saveResult = saveTodos(nextTodos)

    if (!saveResult.success) {
      setFeedback({
        kind: 'persistence',
        source: 'save',
        message: failureMessage,
      })
      return false
    }

    setTodos(nextTodos)
    return true
  }

  const handleAddTodo = () => {
    const validationResult = validateTodoText(draftText)

    if (!validationResult.valid) {
      setFeedback({
        kind: 'validation',
        source: 'create',
        message: validationResult.error ?? 'Enter a valid todo.',
      })
      return
    }

    const nextTodo: Todo = {
      id: createTodoId(),
      text: validationResult.normalized,
      completed: false,
      createdAt: Date.now(),
    }

    const nextTodos = [nextTodo, ...todos]
    if (!commitTodos(nextTodos, FEEDBACK_COPY.createSaveFailed)) {
      return
    }

    setDraftText('')
    setFeedback(
      filter === 'completed'
        ? {
            kind: 'info',
            source: 'filter',
            message: FEEDBACK_COPY.hiddenCreated,
          }
        : {
            kind: 'info',
            source: 'create',
            message: FEEDBACK_COPY.created,
          },
    )
  }

  const handleDraftChange = (value: string) => {
    setDraftText(value)
    clearTransientFeedback()
  }

  const handleFilterChange = (nextFilter: TodoFilter) => {
    setFilter(nextFilter)
    setEditorState(EMPTY_EDITOR_STATE)
    clearTransientFeedback()
  }

  const handleEditStart = (todo: Todo) => {
    setEditorState({
      editingId: todo.id,
      draftText: todo.text,
    })
    clearTransientFeedback()
  }

  const handleEditChange = (value: string) => {
    setEditorState((currentEditorState) => ({
      ...currentEditorState,
      draftText: value,
    }))
    clearTransientFeedback()
  }

  const handleEditSave = (todoId: string) => {
    if (editorState.editingId !== todoId) {
      return
    }

    const validationResult = validateTodoText(editorState.draftText)

    if (!validationResult.valid) {
      setFeedback({
        kind: 'validation',
        source: 'edit',
        message: validationResult.error ?? 'Enter a valid todo.',
      })
      return
    }

    const nextTodos = todos.map((todo) => {
      if (todo.id !== todoId) {
        return todo
      }

      return {
        ...todo,
        text: validationResult.normalized,
      }
    })

    if (!commitTodos(nextTodos, FEEDBACK_COPY.editSaveFailed)) {
      return
    }

    setEditorState(EMPTY_EDITOR_STATE)
    setFeedback({
      kind: 'info',
      source: 'edit',
      message: FEEDBACK_COPY.updated,
    })
  }

  const handleEditCancel = () => {
    setEditorState(EMPTY_EDITOR_STATE)
    clearTransientFeedback()
  }

  const handleToggleTodo = (todoId: string) => {
    const nextTodos = todos.map((todo) => {
      if (todo.id !== todoId) {
        return todo
      }

      return {
        ...todo,
        completed: !todo.completed,
      }
    })

    if (!commitTodos(nextTodos, FEEDBACK_COPY.rollbackSaveFailed)) {
      return
    }

    clearTransientFeedback()
  }

  const handleDeleteTodo = (todoId: string) => {
    const nextTodos = todos.filter((todo) => todo.id !== todoId)

    if (!commitTodos(nextTodos, FEEDBACK_COPY.rollbackSaveFailed)) {
      return
    }

    if (editorState.editingId === todoId) {
      setEditorState(EMPTY_EDITOR_STATE)
    }

    clearTransientFeedback()
  }

  return (
    <main className="app-shell">
      <section className="todo-panel">
        <header className="todo-panel__header">
          <p className="todo-panel__eyebrow">Local task capture</p>
          <h1 className="todo-panel__title">Speic-kit_todo-lite</h1>
          <p className="todo-panel__subtitle">A minimal local todo list with add-first persistence.</p>
        </header>

        {feedback ? (
          <div
            className={`feedback feedback--${feedback.kind}`}
            role={feedback.kind === 'validation' || feedback.kind === 'persistence' ? 'alert' : 'status'}
          >
            {feedback.message}
          </div>
        ) : null}

        <TodoComposer value={draftText} onChange={handleDraftChange} onSubmit={handleAddTodo} />
        <TodoFilters value={filter} onChange={handleFilterChange} />
        <TodoList
          todos={visibleTodos}
          filter={filter}
          totalCount={todos.length}
          editingId={editorState.editingId}
          editValue={editorState.draftText}
          onEditStart={handleEditStart}
          onEditChange={handleEditChange}
          onEditSave={handleEditSave}
          onEditCancel={handleEditCancel}
          onToggle={handleToggleTodo}
          onDelete={handleDeleteTodo}
        />
      </section>
    </main>
  )
}
