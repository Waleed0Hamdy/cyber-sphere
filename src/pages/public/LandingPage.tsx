import React from 'react'
import { Link } from 'react-router-dom'
import CardGrid from '../../components/CardGrid'
import { DASHBOARD_CARDS } from '../../constants/cardData'

export default function LandingPage() {
  return (
    <div className="bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.15),_transparent_40%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <main className="mx-auto flex max-w-7xl flex-col justify-center px-6 py-16 lg:px-8">
        <div className="mb-16 max-w-3xl space-y-6">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Cyber security reimagined</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Welcome to <span className="text-cyan-300">CyberSphere</span>
          </h1>
          <p className="text-lg leading-8 text-slate-300">
            Scan, analyze, sandbox, and secure your digital assets with the next-generation cybersecurity marketplace and AI-powered tooling platform.
          </p>
          <div className="grid gap-4 sm:max-w-fit sm:grid-cols-2">
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
            >
              Login
            </Link>
          </div>
        </div>

        <div>
          <h2 className="mb-8 text-2xl font-semibold text-white">Available Tools & Features</h2>
          <CardGrid cards={DASHBOARD_CARDS} isClickable={false} />
        </div>
      </main>
    </div>
  )
}
