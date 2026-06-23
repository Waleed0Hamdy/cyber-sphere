import api from './axios'

// تعريف الـ Interfaces الكاملة بناءً على مستند الـ API بتاعك
export interface AIMessage {
  id?: string;
  role: string;
  content: string;
  createdAt: string;
  latencyMs?: number;   // لعرض سرعة الرد
  tokensUsed?: number;  // لعرض التوكنز
}

export interface AISession {
  id: string;
  title: string;
  status: string;
  startedAt: string;
  messageCount: number;
}

export interface SingleSessionResponse {
  title: string;
  status: string;
  messages: AIMessage[];
}

export interface AiChatResponse {
  userMessage: AIMessage;
  assistantMessage: AIMessage;
}

export async function listAISessions() {
  const res = await api.get<AISession[]>('/ai/sessions')
  return res.data
}

export async function getAISessionMessages(sessionId: string) {
  const res = await api.get<SingleSessionResponse>(`/ai/sessions/${sessionId}`)
  return res.data.messages
}

export async function createAISession(data: { title: string; prompt: string }) {
  const res = await api.post<AISession>('/ai/sessions', data)
  return res.data
}

export async function postAIMessage(sessionId: string, content: string) {
  const res = await api.post<AiChatResponse>(`/ai/sessions/${sessionId}/messages`, { message: content })
  return res.data
}

export async function endAISession(sessionId: string) {
  const res = await api.post(`/ai/sessions/${sessionId}/end`)
  return res.data
}