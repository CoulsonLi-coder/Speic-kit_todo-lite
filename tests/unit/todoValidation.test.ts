import { describe, expect, it } from 'vitest'
import { normalizeTodoText, TODO_TEXT_MAX_LENGTH, validateTodoText } from '../../src/features/todos/todoValidation'

describe('todoValidation', () => {
  it('trims whitespace before validating', () => {
    expect(normalizeTodoText('  Buy milk  ')).toBe('Buy milk')
    expect(validateTodoText('  Buy milk  ')).toMatchObject({
      valid: true,
      normalized: 'Buy milk',
      error: null,
    })
  })

  it('rejects empty values after trimming', () => {
    expect(validateTodoText('   ')).toMatchObject({
      valid: false,
      normalized: '',
      error: `Enter a todo between 1 and ${TODO_TEXT_MAX_LENGTH} characters.`,
    })
  })

  it('accepts exactly 200 characters', () => {
    const value = 'a'.repeat(TODO_TEXT_MAX_LENGTH)

    expect(validateTodoText(value)).toMatchObject({
      valid: true,
      normalized: value,
      error: null,
    })
  })

  it('rejects values longer than 200 characters', () => {
    expect(validateTodoText('a'.repeat(TODO_TEXT_MAX_LENGTH + 1))).toMatchObject({
      valid: false,
      error: `Enter a todo between 1 and ${TODO_TEXT_MAX_LENGTH} characters.`,
    })
  })
})
