import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../../src/app/App'
import { TODO_STORAGE_KEY } from '../../src/features/todos/todoStorage'

function seedTodos() {
  localStorage.setItem(
    TODO_STORAGE_KEY,
    JSON.stringify([
      {
        id: 'todo-incomplete',
        text: 'Write release notes',
        completed: false,
        createdAt: 20,
      },
      {
        id: 'todo-completed',
        text: 'Ship patch',
        completed: true,
        createdAt: 10,
      },
    ]),
  )
}

describe('Todo persistence', () => {
  it('falls back to the empty default state and shows recovery feedback for corrupted data', () => {
    localStorage.setItem(TODO_STORAGE_KEY, '{"broken": true}')

    render(<App />)

    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Stored data could not be read. Starting with an empty list.')
  })

  it('reloads persisted todos and resets the filter to all on a fresh render', async () => {
    const user = userEvent.setup()
    seedTodos()

    const firstRender = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Completed' }))
    expect(screen.queryByText('Write release notes')).not.toBeInTheDocument()

    firstRender.unmount()
    render(<App />)

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Write release notes')).toBeInTheDocument()
    expect(screen.getByText('Ship patch')).toBeInTheDocument()
  })

  it('keeps the previous saved list and create draft when an add write fails', async () => {
    const user = userEvent.setup()
    seedTodos()
    render(<App />)

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    await user.type(screen.getByRole('textbox', { name: 'Todo text' }), 'Retry create')
    await user.click(screen.getByRole('button', { name: 'Add todo' }))

    expect(screen.getByText('Write release notes')).toBeInTheDocument()
    expect(screen.getByText('Ship patch')).toBeInTheDocument()
    expect(screen.queryByText('Retry create')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Todo text' })).toHaveValue('Retry create')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save changes locally. Your draft is still available.')
  })

  it('keeps the edit draft visible when a save fails during editing', async () => {
    const user = userEvent.setup()
    seedTodos()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Edit Write release notes' }))
    const editInput = screen.getByRole('textbox', { name: 'Edit todo text' })
    await user.clear(editInput)
    await user.type(editInput, 'Rewrite release notes carefully')

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('textbox', { name: 'Edit todo text' })).toHaveValue('Rewrite release notes carefully')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save changes locally. Your edit is still available.')
  })
})