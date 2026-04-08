export type TodoFilter = 'all' | 'incomplete' | 'completed'

export type FeedbackKind = 'validation' | 'recovery' | 'persistence' | 'info'

export type FeedbackSource = 'create' | 'edit' | 'load' | 'save' | 'filter'

export interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export interface EditorState {
  editingId: string | null
  draftText: string
}

export interface FeedbackMessage {
  kind: FeedbackKind
  source: FeedbackSource
  message: string
}

export interface TodoLoadResult {
  todos: Todo[]
  recoveryMessage: string | null
}

export interface TodoSaveResult {
  success: boolean
  errorMessage: string | null
}
