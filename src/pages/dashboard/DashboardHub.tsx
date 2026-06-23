import React from 'react'
import CardGrid from '../../components/CardGrid'
import { DASHBOARD_CARDS } from '../../constants/cardData'

export default function DashboardHub() {
  return (
    <div className="px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 space-y-2">
          <h1 className="text-4xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Welcome back. Select a feature to get started.</p>
        </div>

        <CardGrid cards={DASHBOARD_CARDS} isClickable={true} />
      </div>
    </div>
  )
}
