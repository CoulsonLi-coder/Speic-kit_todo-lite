import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../../src/app/App'
import { TODO_TEXT_MAX_LENGTH } from '../../src/features/todos/todoValidation'
import { TODO_STORAGE_KEY } from '../../src/features/todos/todoStorage'

async function createTodo(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(screen.getByRole('textbox', { name: 'Todo text' }), text)
  await user.click(screen.getByRole('button', { name: 'Add todo' }))
}

describe('Todo app', () => {
  it('renders the initial empty state', () => {
    render(<App />)

    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
    expect(screen.getByText('Add your first todo to start building the list.')).toBeInTheDocument()
  })

  it('creates a trimmed todo and persists it locally', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: 'Todo text' }), '   Buy milk   ')
    await user.click(screen.getByRole('button', { name: 'Add todo' }))

    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.getByText('Todo added.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Todo text' })).toHaveValue('')
    expect(localStorage.getItem(TODO_STORAGE_KEY)).toContain('Buy milk')
  })

  it('rejects values longer than 200 characters during creation', async () => {
    const user = userEvent.setup()
    render(<App />)

    await createTodo(user, 'a'.repeat(TODO_TEXT_MAX_LENGTH + 1))

    expect(screen.getByRole('alert')).toHaveTextContent(`Enter a todo between 1 and ${TODO_TEXT_MAX_LENGTH} characters.`)
    expect(screen.queryByText('a'.repeat(TODO_TEXT_MAX_LENGTH + 1))).not.toBeInTheDocument()
  })

  it('edits and cancels inline edits without leaving the page', async () => {
    const user = userEvent.setup()
    render(<App />)

    await createTodo(user, 'Buy milk')
    await createTodo(user, 'Read book')

    await user.click(screen.getByRole('button', { name: 'Edit Read book' }))
    const editInput = screen.getByRole('textbox', { name: 'Edit todo text' })
    await user.clear(editInput)
    await user.type(editInput, 'Read spec carefully')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByText('Read spec carefully')).toBeInTheDocument()
    expect(screen.queryByText('Read book')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit Buy milk' }))
    const secondEditInput = screen.getByRole('textbox', { name: 'Edit todo text' })
    await user.clear(secondEditInput)
    await user.type(secondEditInput, 'Buy oat milk')
    await user.click(screen.getByRole('button', { name: 'Cancel edit' }))

    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.queryByText('Buy oat milk')).not.toBeInTheDocument()
  })

  it('toggles completion and deletes a todo', async () => {
    const user = userEvent.setup()
    render(<App />)

    await createTodo(user, 'Send report')

    await user.click(screen.getByRole('button', { name: 'Mark Send report as complete' }))

    expect(screen.getByRole('button', { name: 'Mark Send report as incomplete' })).toBeInTheDocument()
    expect(screen.getByText('Send report').closest('li')).toHaveClass('todo-item--completed')

    await user.click(screen.getByRole('button', { name: 'Delete Send report' }))

    expect(screen.queryByText('Send report')).not.toBeInTheDocument()
    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
  })

  it('loads saved todos on startup', () => {
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'todo-1',
          text: 'Persisted task',
          completed: false,
          createdAt: 10,
        },
      ]),
    )

    render(<App />)

    expect(screen.getByText('Persisted task')).toBeInTheDocument()
  })
})
