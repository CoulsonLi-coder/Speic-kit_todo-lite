export const TODO_TEXT_MAX_LENGTH = 200

export interface TodoValidationResult {
  valid: boolean
  normalized: string
  error: string | null
}

export function normalizeTodoText(value: string) {
  return value.trim()
}

export function validateTodoText(value: string): TodoValidationResult {
  const normalized = normalizeTodoText(value)

  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: `Enter a todo between 1 and ${TODO_TEXT_MAX_LENGTH} characters.`,
    }
  }

  if (normalized.length > TODO_TEXT_MAX_LENGTH) {
    return {
      valid: false,
      normalized,
      error: `Enter a todo between 1 and ${TODO_TEXT_MAX_LENGTH} characters.`,
    }
  }

  return {
    valid: true,
    normalized,
    error: null,
  }
}
