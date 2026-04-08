import type { Todo, TodoLoadResult, TodoSaveResult } from './types'
import { validateTodoText } from './todoValidation'

export const TODO_STORAGE_KEY = 'todo_items'

const RECOVERY_MESSAGE = 'Stored data could not be read. Starting with an empty list.'
const SAVE_ERROR_MESSAGE = 'Could not save changes locally. Your draft is still available.'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isValidTodo(value: unknown): value is Todo {
  if (!isRecord(value)) {
    return false
  }

  if (typeof value.id !== 'string' || value.id.trim() === '') {
    return false
  }

  if (typeof value.text !== 'string' || !validateTodoText(value.text).valid) {
    return false
  }

  if (typeof value.completed !== 'boolean') {
    return false
  }

  return typeof value.createdAt === 'number' && Number.isFinite(value.createdAt)
}

function sortTodos(todos: Todo[]) {
  return todos
    .map((todo, index) => ({ todo, index }))
    .sort((left, right) => right.todo.createdAt - left.todo.createdAt || left.index - right.index)
    .map(({ todo }) => todo)
}

export function loadTodos(): TodoLoadResult {
  try {
    const rawValue = window.localStorage.getItem(TODO_STORAGE_KEY)

    if (rawValue === null) {
      return {
        todos: [],
        recoveryMessage: null,
      }
    }

    const parsed = JSON.parse(rawValue)

    if (!Array.isArray(parsed) || !parsed.every(isValidTodo)) {
      return {
        todos: [],
        recoveryMessage: RECOVERY_MESSAGE,
      }
    }

    return {
      todos: sortTodos(parsed),
      recoveryMessage: null,
    }
  } catch {
    return {
      todos: [],
      recoveryMessage: RECOVERY_MESSAGE,
    }
  }
}

export function saveTodos(todos: Todo[]): TodoSaveResult {
  try {
    window.localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))

    return {
      success: true,
      errorMessage: null,
    }
  } catch {
    return {
      success: false,
      errorMessage: SAVE_ERROR_MESSAGE,
    }
  }
}
