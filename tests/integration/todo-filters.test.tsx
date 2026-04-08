import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../../src/app/App'
import { TODO_STORAGE_KEY } from '../../src/features/todos/todoStorage'

function seedTodos() {
  localStorage.setItem(
    TODO_STORAGE_KEY,
    JSON.stringify([
      {
        id: 'todo-incomplete',
        text: 'Write docs',
        completed: false,
        createdAt: 20,
      },
      {
        id: 'todo-completed',
        text: 'Ship release',
        completed: true,
        createdAt: 10,
      },
    ]),
  )
}

describe('Todo filters', () => {
  it('switches between all, incomplete, and completed views', async () => {
    const user = userEvent.setup()
    seedTodos()
    render(<App />)

    expect(screen.getByText('Write docs')).toBeInTheDocument()
    expect(screen.getByText('Ship release')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Incomplete' }))
    expect(screen.getByText('Write docs')).toBeInTheDocument()
    expect(screen.queryByText('Ship release')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Completed' }))
    expect(screen.getByText('Ship release')).toBeInTheDocument()
    expect(screen.queryByText('Write docs')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getByText('Write docs')).toBeInTheDocument()
    expect(screen.getByText('Ship release')).toBeInTheDocument()
  })

  it('shows filter-specific empty states when no todos match', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'todo-completed',
          text: 'Archive notes',
          completed: true,
          createdAt: 10,
        },
      ]),
    )

    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Incomplete' }))

    expect(screen.getByText('No incomplete tasks.')).toBeInTheDocument()
    expect(screen.getByText('Everything is done right now.')).toBeInTheDocument()
  })

  it('keeps the completed filter active and shows hidden-item feedback after creating an incomplete todo', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'todo-completed',
          text: 'Finish taxes',
          completed: true,
          createdAt: 10,
        },
      ]),
    )

    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Completed' }))
    await user.type(screen.getByRole('textbox', { name: 'Todo text' }), 'Plan trip')
    await user.click(screen.getByRole('button', { name: 'Add todo' }))

    expect(screen.getByRole('button', { name: 'Completed' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Plan trip')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Todo added, but it is hidden by the current filter.')

    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getByText('Plan trip')).toBeInTheDocument()
  })

  it('removes a toggled todo from the incomplete view immediately', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'todo-incomplete',
          text: 'Refactor list',
          completed: false,
          createdAt: 10,
        },
      ]),
    )

    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Incomplete' }))
    await user.click(screen.getByRole('button', { name: 'Mark Refactor list as complete' }))

    expect(screen.queryByText('Refactor list')).not.toBeInTheDocument()
    expect(screen.getByText('No incomplete tasks.')).toBeInTheDocument()
  })
})