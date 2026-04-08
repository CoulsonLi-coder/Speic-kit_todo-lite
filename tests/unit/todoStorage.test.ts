import { describe, expect, it, vi } from 'vitest'
import { loadTodos, saveTodos, TODO_STORAGE_KEY } from '../../src/features/todos/todoStorage'

describe('todoStorage', () => {
  it('loads valid todos and keeps same-timestamp order stable', () => {
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'older',
          text: 'Older task',
          completed: false,
          createdAt: 100,
        },
        {
          id: 'newer-a',
          text: 'Newer A',
          completed: true,
          createdAt: 200,
        },
        {
          id: 'newer-b',
          text: 'Newer B',
          completed: false,
          createdAt: 200,
        },
      ]),
    )

    const result = loadTodos()

    expect(result.recoveryMessage).toBeNull()
    expect(result.todos.map((todo) => todo.id)).toEqual(['newer-a', 'newer-b', 'older'])
  })

  it('falls back to an empty list when persisted payload is corrupted', () => {
    localStorage.setItem(TODO_STORAGE_KEY, '{"broken": true}')

    const result = loadTodos()

    expect(result.todos).toEqual([])
    expect(result.recoveryMessage).toBe('Stored data could not be read. Starting with an empty list.')
  })

  it('falls back safely when storage reads are blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    const result = loadTodos()

    expect(result.todos).toEqual([])
    expect(result.recoveryMessage).toBe('Stored data could not be read. Starting with an empty list.')
  })

  it('writes todos successfully when storage is available', () => {
    const result = saveTodos([
      {
        id: 'todo-1',
        text: 'Persist me',
        completed: false,
        createdAt: 100,
      },
    ])

    expect(result).toEqual({
      success: true,
      errorMessage: null,
    })
    expect(localStorage.getItem(TODO_STORAGE_KEY)).toContain('Persist me')
  })

  it('reports failure when storage writes are blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    const result = saveTodos([
      {
        id: 'todo-1',
        text: 'Persist me',
        completed: false,
        createdAt: 100,
      },
    ])

    expect(result).toEqual({
      success: false,
      errorMessage: 'Could not save changes locally. Your draft is still available.',
    })
  })
})