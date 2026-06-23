import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { tools } from '../../api/tools.api'

interface DeveloperTool {
  id: string
  name: string
  description: string
  status: 'Pending' | 'Approved' | 'Rejected' | string
  categoryName?: string
  difficultyLevel?: string
  updatedAt?: string
  usageCount?: number
  averageRating?: number
}

type StatusMessage = {
  type: 'success' | 'error'
  text: string
} | null

export default function DeveloperToolsDashboard() {
  const [toolList, setToolList] = useState<DeveloperTool[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedTool, setSelectedTool] = useState<DeveloperTool | null>(null)
  const [editPayload, setEditPayload] = useState({ name: '', description: '' })
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadTools = async () => {
      setLoading(true)
      setStatusMessage(null)
      try {
        const response = await tools.mine()
        setToolList(response.data || [])
      } catch (error: any) {
        console.error('Failed to load developer tools:', error.response?.data ?? error)
        setStatusMessage({
          type: 'error',
          text: error.response?.data?.message || 'Unable to load your tools at this time.',
        })
      } finally {
        setLoading(false)
      }
    }

    loadTools()
  }, [])

  const refreshTools = async () => {
    setLoading(true)
    try {
      const response = await tools.mine()
      setToolList(response.data || [])
    } catch (error: any) {
      console.error('Failed to refresh tools:', error.response?.data ?? error)
      setStatusMessage({
        type: 'error',
        text: error.response?.data?.message || 'Unable to refresh your tools right now.',
      })
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (tool: DeveloperTool) => {
    setSelectedTool(tool)
    setEditPayload({ name: tool.name, description: tool.description || '' })
    setFieldError(null)
    setStatusMessage(null)
  }

  const closeEditModal = () => {
    setSelectedTool(null)
    setEditPayload({ name: '', description: '' })
    setFieldError(null)
  }

  const saveToolUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedTool) return

    if (!editPayload.name.trim()) {
      setFieldError('Tool name cannot be empty.')
      return
    }

    setSaving(true)
    setFieldError(null)
    setStatusMessage(null)

    try {
      await tools.update(selectedTool.id, {
        name: editPayload.name.trim(),
        description: editPayload.description.trim(),
      })
      setStatusMessage({ type: 'success', text: 'Tool updated successfully.' })
      closeEditModal()
      await refreshTools()
    } catch (error: any) {
      console.error('Tool update failed:', error.response?.data ?? error)
      setFieldError(
        error.response?.data?.errors?.name ||
        error.response?.data?.message ||
        'Unable to save changes. Please try again.'
      )
      setStatusMessage({
        type: 'error',
        text: error.response?.data?.message || 'Tool update failed.',
      })
    } finally {
      setSaving(false)
    }
  }

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
      case 'rejected':
        return 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
      default:
        return 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
    }
  }

  return (
    <div className="min-h-screen bg-[#030712] px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Developer Dashboard</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Manage Your Tools</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                View the current status of your submissions, edit tool details, and jump to analytics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={refreshTools}
                className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60 hover:text-white"
              >
                Refresh List
              </button>
              <Link
                to="/tools/submit"
                className="rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Submit New Tool
              </Link>
            </div>
          </div>
        </header>

        {statusMessage && (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm ${
              statusMessage.type === 'success'
                ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/20 bg-rose-500/10 text-rose-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 shadow-lg shadow-slate-950/20 overflow-hidden">
          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] text-xs uppercase tracking-[0.22em] text-slate-500 border-b border-slate-800">
            <span className="font-semibold">Tool</span>
            <span className="hidden sm:inline">Category</span>
            <span className="hidden md:inline">Difficulty</span>
            <span className="hidden xl:inline">Updated</span>
            <span className="text-right">Status</span>
          </div>
          <div className="divide-y divide-slate-800">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-400">Loading your tools...</div>
            ) : toolList.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">No tools found. Submit a new tool to get started.</div>
            ) : (
              toolList.map((tool) => (
                <div key={tool.id} className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] items-center text-sm text-slate-200 hover:bg-slate-900/60 transition">
                  <div className="space-y-2">
                    <p className="font-semibold text-white">{tool.name}</p>
                    <p className="text-slate-400 line-clamp-2">{tool.description || 'No description provided.'}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => openEditModal(tool)}
                        className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => navigate(`/tools/${tool.id}/stats`)} // عدّلنا هنا من analytics إلى stats
                        className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-white"
                        >
                        Analytics
                      </button>
                    </div>
                  </div>
                  <div className="hidden sm:block text-slate-300">{tool.categoryName || 'General'}</div>
                  <div className="hidden md:block text-slate-300">{tool.difficultyLevel || 'Unknown'}</div>
                  <div className="hidden xl:block text-slate-300">{tool.updatedAt ? new Date(tool.updatedAt).toLocaleDateString() : '—'}</div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(tool.status)}`}>
                      {tool.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selectedTool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6">
          <div className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Edit Tool</h2>
                <p className="mt-1 text-sm text-slate-400">Update the tool details and save your changes.</p>
              </div>
              <button
                onClick={closeEditModal}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 transition hover:border-rose-500/40 hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={saveToolUpdate} className="mt-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300">Tool Name</label>
                <input
                  value={editPayload.name}
                  onChange={(event) => setEditPayload((prev) => ({ ...prev, name: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300">Description</label>
                <textarea
                  rows={4}
                  value={editPayload.description}
                  onChange={(event) => setEditPayload((prev) => ({ ...prev, description: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-500"
                />
              </div>

              {fieldError && <p className="text-sm text-rose-400">{fieldError}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-2xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
