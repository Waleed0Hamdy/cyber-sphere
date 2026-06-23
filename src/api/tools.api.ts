import api from './axios'

export const tools = {
  mine: () => api.get('/tools/mine'),
  submit: (payload: unknown) => api.post('/tools', payload),
  update: (id: string, payload: unknown) => api.put(`/tools/${id}`, payload),
  delete: (id: string) => api.delete(`/tools/${id}`),
}
