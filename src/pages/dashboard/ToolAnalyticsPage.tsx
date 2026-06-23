import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/axios'

interface RatingBreakdown {
  [rating: string]: number
}

interface ToolStats {
  usageCount: number
  averageRating: number
  ratingCount: number
  ratingBreakdown: RatingBreakdown
  last30Days?: Array<{ label: string; value: number }>
  [key: string]: any
}

export default function ToolAnalyticsPage() {
  const { id } = useParams<{ id: string }>()
  const [stats, setStats] = useState<ToolStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const loadStats = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await api.get<ToolStats>(`/tools/${id}/stats`)
        setStats(response.data)
      } catch (err: any) {
        console.error('Failed to load tool stats:', err.response?.data ?? err)
        setError(err.response?.data?.message || 'Unable to load analytics for this tool.')
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [id])

  const renderBreakdownBars = () => {
    if (!stats?.ratingBreakdown) return null
    const entries = Object.entries(stats.ratingBreakdown).sort(([a], [b]) => Number(b) - Number(a))
    const maxCount = Math.max(...entries.map(([, count]) => count), 1)

    return entries.map(([rating, count]) => {
      const percent = Math.round((count / maxCount) * 100)
      return (
        <div key={rating} className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>{rating} star</span>
            <span>{count}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-800">
            <div
              className="h-3 rounded-full bg-cyan-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )
    })
  }

  return (
    <div className="min-h-screen bg-[#030712] px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Tool Analytics</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Performance Overview</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Live analytics for your tool. Monitor usage, ratings, and performance trends from one dashboard.
              </p>
            </div>
            <Link
              to="/tools"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60 hover:text-white"
            >
              Back to Developer Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-10 text-center text-slate-400">
            Loading analytics...
          </div>
        ) : stats ? (
          <div className="grid gap-8">
            <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-lg shadow-slate-950/20">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-slate-800 bg-[#0b0f19] p-6">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Usage Count</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{stats.usageCount ?? 0}</p>
                </div>
                <div className="rounded-3xl border border-slate-800 bg-[#0b0f19] p-6">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Average Rating</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{stats.averageRating?.toFixed(1) ?? '0.0'}</p>
                </div>
                <div className="rounded-3xl border border-slate-800 bg-[#0b0f19] p-6">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Rating Count</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{stats.ratingCount ?? 0}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-[#0b0f19] p-6">
                <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-300">Rating Breakdown</h2>
                <div className="mt-6 space-y-4">{renderBreakdownBars()}</div>
              </div>

              {stats.last30Days && stats.last30Days.length > 0 && (
                <div className="rounded-3xl border border-slate-800 bg-[#0b0f19] p-6">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-300">Last 30 Days</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {stats.last30Days.map((row) => (
                      <div key={row.label} className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{row.label}</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{row.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-10 text-center text-slate-400">
            No analytics available for this tool.
          </div>
        )}
      </div>
    </div>
  )
}
