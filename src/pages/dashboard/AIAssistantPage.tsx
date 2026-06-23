import React, { useEffect, useMemo, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { listAISessions, createAISession, getAISessionMessages, postAIMessage, AISession, AIMessage } from '../../api/ai.api'
import api from '../../api/axios'

export default function AIAssistantPage() {
  const navigate = useNavigate()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const [sessions, setSessions] = useState<AISession[]>([])
  const [activeSession, setActiveSession] = useState<AISession | null>(null)
  const [messages, setMessages] = useState<AIMessage[]>([])
  
  const [chatInput, setChatInput] = useState('')
  const [newSessionTitle, setNewSessionTitle] = useState('')
  const [newSessionPrompt, setNewSessionPrompt] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // ستايت جديدة للبحث والفلترة (فرونت إند بس)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all')

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadSessions = async () => {
    try {
      const data = await listAISessions()
      setSessions(data)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load AI sessions.')
    }
  }

  const loadMessages = async (sessionId: string) => {
    try {
      const data = await getAISessionMessages(sessionId)
      setMessages(data)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load session messages.')
    }
  }

  const handleEndSession = async () => {
    if (!activeSession) return
    setLoading(true)
    try {
      await api.post(`/ai/sessions/${activeSession.id}/end`)
      setSessions((prev) => prev.map(s => 
        s.id === activeSession.id ? { ...s, status: 'Completed' } : s
      ))
      setActiveSession((prev) => prev ? { ...prev, status: 'Completed' } : null)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to close the session.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!newSessionTitle.trim() || !newSessionPrompt.trim()) {
      setError('Please provide both a session title and an initial prompt.')
      return
    }
    setLoading(true)
    try {
      const session = await createAISession({ 
        title: newSessionTitle.trim(), 
        prompt: newSessionPrompt.trim() 
      })
      setSessions((prev) => [session, ...prev])
      setActiveSession(session)
      setMessages([])
      setNewSessionTitle('')
      setNewSessionPrompt('')
      setShowCreateModal(false)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create AI session.')
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSession || !chatInput.trim()) return
    
    setError(null)
    const currentText = chatInput.trim()
    setChatInput('')

    setLoading(true)
    try {
      const chatResponse = await postAIMessage(activeSession.id, currentText)
      setMessages((prev) => [
        ...prev, 
        chatResponse.userMessage, 
        chatResponse.assistantMessage
      ])
      
      setSessions((prev) => prev.map(s => 
        s.id === activeSession.id ? { ...s, messageCount: s.messageCount + 2 } : s
      ))
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to send message.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    if (activeSession) {
      loadMessages(activeSession.id)
    }
  }, [activeSession])

  // هنا السحر كله: ترتيب + فلترة بالبحث والحالة في الفرونت إند مباشرة
  const filteredAndSortedSessions = useMemo(() => {
    return [...sessions]
      // 1. الترتيب حسب التاريخ الأحدث أولاً
      .sort((a, b) => {
        const dateA = a.startedAt ? new Date(a.startedAt).getTime() : 0
        const dateB = b.startedAt ? new Date(b.startedAt).getTime() : 0
        return dateB - dateA
      })
      // 2. الفلترة بحساب نص البحث (العنوان)
      .filter((session) => {
        const matchesSearch = session.title.toLowerCase().includes(searchQuery.toLowerCase())
        
        // 3. الفلترة بحساب الحالة المحددة
        let matchesStatus = true
        if (statusFilter === 'active') {
          matchesStatus = session.status?.toLowerCase() === 'active'
        } else if (statusFilter === 'completed') {
        matchesStatus = session.status?.toLowerCase() !== 'active'
        }
        
        return matchesSearch && matchesStatus
      })
  }, [sessions, searchQuery, statusFilter])

  const isCurrentSessionActive = useMemo(() => {
    if (!activeSession) return false
    const current = sessions.find(s => s.id === activeSession.id)
    const status = current ? current.status : activeSession.status
    return status?.toLowerCase() === 'active'
  }, [activeSession, sessions])

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* Sidebar Layout */}
      <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full">
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent font-mono">
              CyberSphere AI
            </h1>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-400 transition"
            >
              Exit
            </button>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition shadow-lg shadow-cyan-500/10"
          >
            + New Analysis Workflow
          </button>
        </div>

        {/* حتة البحث والفلترة الجديدة */}
        <div className="p-3 border-b border-slate-800/60 space-y-2.5">
          {/* صندوق البحث */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search workflows..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-800 transition"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* أزرار التبديل الفلتر الكبسولة */}
          <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800/80">
            <button
              onClick={() => setStatusFilter('all')}
              className={`flex-1 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase transition ${
                statusFilter === 'all' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`flex-1 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase transition ${
                statusFilter === 'active' ? 'bg-slate-800 text-green-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`flex-1 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase transition ${
                statusFilter === 'completed' ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Done
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <p className="text-xs text-slate-500 font-bold px-2 tracking-wider">RECENT WORKFLOWS</p>
          {filteredAndSortedSessions.length === 0 ? (
            <p className="text-xs text-slate-500 p-2 italic">No matching workflows.</p>
          ) : (
            filteredAndSortedSessions.map((session) => (
              <button
                key={session.id}
                onClick={() => setActiveSession(session)}
                className={`w-full text-left p-3 rounded-xl transition flex flex-col gap-1 relative border ${
                  activeSession?.id === session.id
                    ? 'bg-cyan-950/40 border-cyan-800 text-cyan-300'
                    : 'hover:bg-slate-800/60 border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-start justify-between w-full gap-2">
                  <span className="font-medium text-sm truncate flex-1">{session.title}</span>
                  <span className="bg-slate-800 text-slate-300 text-[10px] px-1.5 py-0.5 rounded-md font-mono shrink-0">
                    {session.messageCount || 0} msg
                  </span>
                </div>
                
                <div className="flex items-center justify-between w-full text-[10px] opacity-60 mt-1">
                  <span>{session.startedAt ? new Date(session.startedAt).toLocaleDateString() : 'No Date'}</span>
                  <span className={`font-mono uppercase text-[9px] font-bold ${
                    session.status?.toLowerCase() === 'active' ? 'text-green-400' : 'text-amber-500'
                  }`}>
                    {session.status || 'Active'}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Main Layout Area */}
      <section className="flex-1 flex flex-col h-full bg-slate-950 relative">
        {!activeSession ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-2xl mb-4 text-cyan-400 animate-pulse">
              🛡️
            </div>
            <h2 className="text-2xl font-bold text-white">CyberSphere Intelligence Assistant</h2>
            <p className="text-slate-400 text-sm mt-2 max-w-md">
              Select a previous analysis from the sidebar, or create a brand new specialized session to run automated vulnerability scans and exploit checks.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-6 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium transition"
            >
              Start First Workflow
            </button>
          </div>
        ) : (
          <>
            <header className="p-4 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white font-mono">{activeSession.title}</h2>
                <p className="text-xs text-slate-500">
                  Status: <span className={`uppercase font-bold text-[10px] ${isCurrentSessionActive ? 'text-green-400' : 'text-amber-500'}`}>
                    {isCurrentSessionActive ? 'Active' : 'Completed'}
                  </span>
                </p>
              </div>

              {isCurrentSessionActive && (
                <button
                  onClick={handleEndSession}
                  disabled={loading}
                  className="bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-red-400 text-xs px-3 py-1.5 rounded-xl transition font-medium disabled:opacity-40"
                >
                  🔒 Close Chat
                </button>
              )}
            </header>

            {error && (
              <div className="m-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                ⚠️ {error}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.length === 0 ? (
                <div className="text-center text-slate-600 mt-12 italic text-sm">
                  No messages in this workflow yet. Send a query below to start.
                </div>
              ) : (
                messages.map((message, index) => {
                  const isAI = message.role?.toLowerCase() === 'assistant'
                  return (
                    <div key={message.id || index} className={`flex w-full ${isAI ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-3xl rounded-2xl p-4 shadow-md ${
                        isAI 
                          ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none' 
                          : 'bg-cyan-600 text-white rounded-tr-none'
                      }`}>
                        <div className="flex items-center justify-between gap-8 mb-1 opacity-60">
                          <span className="text-[10px] font-bold tracking-wider uppercase">
                            {isAI ? '🛡️ CYBER_AI' : '👤 YOU'}
                          </span>
                          <span className="text-[9px] font-mono">
                            {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                        
                        {isAI && (message.latencyMs || message.tokensUsed) && (
                          <div className="mt-2 pt-2 border-t border-slate-800 flex gap-3 text-[9px] text-slate-500 font-mono">
                            {message.latencyMs && <span>⏱️ Latency: {message.latencyMs}ms</span>}
                            {message.tokensUsed && <span>🪙 Tokens: {message.tokensUsed}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <footer className="p-4 bg-slate-900/40 border-t border-slate-800/80">
              <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={loading || !isCurrentSessionActive}
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
                  placeholder={isCurrentSessionActive ? "Type a follow-up query..." : "This workflow is completed (Read-Only Archive)"}
                />
                <button
                  type="submit"
                  disabled={loading || !chatInput.trim() || !isCurrentSessionActive}
                  className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition disabled:opacity-40"
                >
                  {loading ? 'Thinking...' : 'Send'}
                </button>
              </form>
            </footer>
          </>
        )}
      </section>

      {/* Pop-up Dialog Modal Layout */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-xl font-bold text-white">New AI Security Session</h3>
              <p className="text-xs text-slate-400 mt-1">Specify your targets, scan profiles, or custom intelligence prompts.</p>
            </div>
            
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Session Title</label>
                <input
                  type="text"
                  value={newSessionTitle}
                  onChange={(e) => setNewSessionTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
                  placeholder="e.g., Nmap Vulnerability Assessment"
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Initial Prompt / Scope</label>
                <textarea
                  value={newSessionPrompt}
                  onChange={(e) => setNewSessionPrompt(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-500 resize-none"
                  placeholder="Describe what you want the AI to analyze..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition disabled:opacity-50"
                >
                  {loading ? 'Initializing...' : 'Launch Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}