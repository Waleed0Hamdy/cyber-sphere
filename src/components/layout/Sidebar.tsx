import React from 'react'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'My Tools', href: '/tools' },
  { label: 'AI Assistant', href: '/ai-assistant' },
  { label: 'Notifications', href: '/notifications' },
]

export default function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white/90 p-6 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 xl:block">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Navigation</p>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="block rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </aside>
  )
}
