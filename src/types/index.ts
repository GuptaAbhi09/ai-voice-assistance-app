export type MessageRole = 'user' | 'assistant'

export type Message = {
  id: string
  role: MessageRole
  text: string
  timestamp: Date
  isStreaming?: boolean
}

export type AppState = 'idle' | 'listening' | 'processing' | 'speaking'
