export type AISession = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  status?: string
  lastMessage?: string
}

export type AIMessage = {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  createdAt: string
}

export type CreateAISessionRequest = {
  title: string
  prompt: string
}
