import React from 'react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/90 px-4 py-6 text-sm text-slate-400 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} CyberSphere. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-4 text-slate-500">
          <a className="transition hover:text-slate-100" href="#">Privacy</a>
          <a className="transition hover:text-slate-100" href="#">Terms</a>
          <a className="transition hover:text-slate-100" href="#">Support</a>
        </div>
      </div>
    </footer>
  )
}
