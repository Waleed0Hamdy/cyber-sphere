import React, { useEffect, useState } from 'react'
import { 
  getMarketplaceTools, 
  getMarketplaceCategories, 
  getToolDetails,
  MarketplaceTool, 
  MarketplaceCategory, 
  GetToolsResponse,
  ToolDetails 
} from '../../api/marketplace.api'
import axios from 'axios' // لاستدعاء API أدوات المطور مباشرة إذا لم تكن في ملف الـ API

export default function MarketplacePage() {
  const [marketplaceData, setMarketplaceData] = useState<GetToolsResponse | null>(null)
  const [categories, setCategories] = useState<MarketplaceCategory[]>([])
  const [selectedTool, setSelectedTool] = useState<ToolDetails | null>(null)
  const [ownerTools, setOwnerTools] = useState<MarketplaceTool[]>([])

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [difficulty, setDifficulty] = useState<string>('')
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [page, setPage] = useState<number>(1)
  const [pageSize] = useState<number>(12)

  const sortMap: Record<string, number> = {
    createdAt: 0,
    usageCount: 1,
    averageRating: 2,
    relevance: 3,
  }

  const difficultyMap: Record<string, number> = {
    Easy: 0,
    Medium: 1,
    Hard: 2,
  }

  const [loading, setLoading] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getMarketplaceCategories()
        setCategories(data)
      } catch (err: any) {
        console.error('Failed to load categories', err)
      }
    }

    loadCategories()
  }, [])

  const fetchTools = async (
    pageNumber: number,
    pageSizeNumber: number,
    categoryId: string | null,
    difficultyLevel: number | null
  ) => {
    setLoading(true)
    setError(null)

    try {
      const queryParams: Record<string, string | number> = {
        page: Number(pageNumber),
        pageSize: Number(pageSizeNumber),
        sortBy: sortMap[sortBy] ?? 0,
      }

      if (debouncedSearch.trim()) {
        queryParams.search = debouncedSearch.trim()
      }

      if (categoryId) {
        queryParams.categoryId = categoryId
      }

      if (difficultyLevel !== null && difficultyLevel !== undefined) {
        queryParams.difficultyLevel = Number(difficultyLevel)
      }

      const data = await getMarketplaceTools(queryParams)
      setMarketplaceData(data)
    } catch (err: any) {
      console.error('Marketplace fetch error:', err.response?.data || err)
      setError(err?.response?.data?.message || err?.message || 'Failed to load tools from marketplace.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const handler = window.setTimeout(() => {
      setDebouncedSearch(search)
    }, 400)

    return () => window.clearTimeout(handler)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, selectedCategory, difficulty, sortBy])

  useEffect(() => {
    const difficultyValue = difficulty ? difficultyMap[difficulty] ?? null : null

    fetchTools(
      page,
      pageSize,
      selectedCategory || null,
      difficultyValue
    )
  }, [page, pageSize, selectedCategory, difficulty, debouncedSearch, sortBy])

  const handleOpenToolDetails = async (toolId: string) => {
    setModalLoading(true)
    setSelectedTool(null)
    setOwnerTools([])

    try {
      const details = await getToolDetails(toolId)
      setSelectedTool(details)

      if (details.owner && details.id) {
        try {
          const ownerId = details.owner.id || details.owner.userName
          const response = await axios.get(`/api/marketplace/tools/by-owner/${ownerId}`, { withCredentials: true })
          const filteredOwnerTools = (response.data || []).filter((t: any) => t.id !== toolId)
          setOwnerTools(filteredOwnerTools)
        } catch (ownerErr) {
          console.error('Failed to load owner additional tools', ownerErr)
        }
      }
    } catch (err: any) {
      console.error('Tool detail fetch error:', err.response?.data || err)
      alert('Could not fetch tool details.')
    } finally {
      setModalLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#030712] text-slate-100 font-sans p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent font-mono tracking-wider">
            🛡️ CyberSphere Marketplace
          </h1>
          <p className="text-xs text-slate-400 mt-1">Explore, filter, and deploy specialized security tools and workflows.</p>
        </div>
        <div className="text-xs font-mono text-slate-400 bg-[#0b0f19] px-3 py-2 rounded-xl border border-slate-800/60 self-start sm:self-center">
          Total Tools Available: <span className="text-cyan-400 font-bold">{marketplaceData?.totalCount ?? 0}</span>
        </div>
      </div>

      <div className="bg-[#0b0f19] border border-slate-800/60 rounded-2xl p-4 flex flex-col md:grid md:grid-cols-2 xl:flex xl:flex-row items-center gap-4 w-full">
        <div className="relative w-full xl:flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scripts, assessment tools, subfinders..."
            className="w-full bg-[#030712] border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500/50 transition-all"
          />
        </div>

        <div className="w-full xl:w-64 shrink-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-[#030712] border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-cyan-500/50 transition-all cursor-pointer font-mono"
          >
            <option value="">📁 All Categories</option>
            {categories.map((cat: any) => {
              const catIdentifier = cat.id || cat.slug || cat.name
              return (
                <option key={catIdentifier} value={catIdentifier}>
                  ({cat.toolCount || 0}) {cat.name}
                </option>
              )
            })}
          </select>
        </div>

        <div className="w-full xl:w-52 shrink-0">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full bg-[#030712] border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-cyan-500/50 transition-all cursor-pointer font-mono"
          >
            <option value="">📊 All Difficulties</option>
            <option value="Easy">Easy Level</option>
            <option value="Medium">Medium Level</option>
            <option value="Hard">Hard Level</option>
          </select>
        </div>

        <div className="w-full xl:w-48 shrink-0">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-[#030712] border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-cyan-500/50 transition-all cursor-pointer font-mono"
          >
            <option value="createdAt">🕒 Newest Tools</option>
            <option value="usageCount">⚙️ Most Runs</option>
            <option value="averageRating">⭐ Top Rated</option>
          </select>
        </div>
      </div>

      <div className="w-full">
        {error && (
          <div className="p-4 mb-6 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-mono">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-400 text-xs font-mono animate-pulse tracking-wide">
            ⚡ Syncing CyberSphere Tools Infrastructure...
          </div>
        ) : !marketplaceData?.items?.length ? (
          <div className="text-center p-16 bg-[#0b0f19]/20 rounded-2xl border border-slate-800/40 border-dashed">
            <p className="text-slate-400 text-sm">No security tools match your filtration criteria.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
              {marketplaceData.items.map((tool) => (
                <div
                  key={tool.id}
                  onClick={() => handleOpenToolDetails(tool.id)}
                  className="bg-[#0b0f19] border border-slate-800/50 rounded-2xl p-5 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-950/10 transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[220px] w-full group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-[#030712] text-cyan-400 font-mono px-2 py-0.5 rounded border border-slate-800/60">
                        {tool.categoryName}
                      </span>
                      <span className={`text-[10px] font-bold font-mono uppercase tracking-wider ${
                        tool.difficultyLevel?.toLowerCase() === 'easy' ? 'text-emerald-400' : 
                        tool.difficultyLevel?.toLowerCase() === 'medium' ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {tool.difficultyLevel}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white font-mono tracking-tight group-hover:text-cyan-400 transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {tool.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {tool.tags?.map(t => (
                        <span key={t} className="bg-[#030712] border border-slate-800/40 text-slate-500 text-[9px] px-2 py-0.5 rounded font-mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-800/60 pt-4 mt-4 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2 max-w-[60%]">
                      <div className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-[9px] font-bold text-cyan-400 font-mono shrink-0">
                        {tool.owner?.userName?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <span className="text-slate-300 truncate">{tool.owner?.userName}</span>
                    </div>

                    <div className="flex items-center gap-2.5 font-mono text-[10px] shrink-0">
                      <span>⚙️ {tool.usageCount || 0}</span>
                      <span className="text-amber-400">⭐ {tool.averageRating?.toFixed(1) || '0.0'} <span className="text-slate-500 text-[9px]">({tool.ratingCount || 0})</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {marketplaceData.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 pt-4 border-t border-slate-800/40 font-mono">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                  className="px-3 py-1.5 rounded-xl bg-[#0b0f19] border border-slate-800/80 text-xs disabled:opacity-40 hover:border-cyan-500/40 transition-all"
                >
                  ◀ Previous
                </button>
                <span className="text-xs text-slate-400 px-2">
                  Page <span className="text-cyan-400 font-bold">{marketplaceData.page}</span> of {marketplaceData.totalPages}
                </span>
                <button
                  disabled={page === marketplaceData.totalPages}
                  onClick={() => setPage(p => Math.min(p + 1, marketplaceData.totalPages))}
                  className="px-3 py-1.5 rounded-xl bg-[#0b0f19] border border-slate-800/80 text-xs disabled:opacity-40 hover:border-cyan-500/40 transition-all"
                >
                  Next ▶
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedTool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0f19] border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 bg-[#030712] border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded-md">{selectedTool.categoryName}</span>
                  <span className="text-xs font-mono text-cyan-400">⭐ {selectedTool.averageRating} ({selectedTool.ratingCount} reviews)</span>
                </div>
                <h2 className="text-xl font-bold text-white font-mono mt-2">{selectedTool.name}</h2>
                <p className="text-xs text-slate-400 mt-1">{selectedTool.description}</p>
              </div>
              <button onClick={() => setSelectedTool(null)} className="bg-[#0b0f19] border border-slate-800 hover:bg-slate-800 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs transition-all font-mono">
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#030712]/50 border border-slate-800/60 rounded-xl p-4 text-xs font-mono">
                <div className="space-y-1">
                  <p className="text-slate-500 font-bold uppercase text-[9px]">Developer</p>
                  <p className="text-slate-200">{selectedTool.owner?.userName}</p>
                  <p className="text-slate-400 italic text-[11px] font-sans">{selectedTool.owner?.bio || 'No bio.'}</p>
                </div>
                <div className="space-y-1 sm:text-right">
                  <p className="text-slate-500 font-bold uppercase text-[9px]">Repository</p>
                  <a href={selectedTool.gitHubUrl} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline inline-block truncate max-w-xs">
                    {selectedTool.gitHubUrl ? 'GitHub Link ↗' : 'No Repository Linked'}
                  </a>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">⚙️ Operational Commands</h3>
                {(!selectedTool.commands || selectedTool.commands.length === 0) ? (
                  <p className="text-xs italic text-slate-500">No commands listed for this module.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedTool.commands.map((cmd, idx) => (
                      <div key={idx} className="bg-[#030712] border border-slate-800/80 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <h4 className="text-xs font-bold text-cyan-400 font-mono">{cmd.name}</h4>
                          <span className="text-[11px] text-slate-400">{cmd.description}</span>
                        </div>
                        <div className="space-y-2">
                          <div className="bg-[#0b0f19] rounded-lg p-2.5 border border-slate-800/50 font-mono text-xs text-emerald-400 select-all relative">
                            <span className="text-[8px] text-slate-600 absolute right-2 top-1 uppercase font-sans">Syntax</span>
                            <code>{cmd.syntax}</code>
                          </div>
                          {cmd.example && (
                            <div className="bg-[#0b0f19]/50 rounded-lg p-2.5 border border-slate-850 font-mono text-xs text-slate-300 select-all relative">
                              <span className="text-[8px] text-slate-600 absolute right-2 top-1 uppercase font-sans">Example</span>
                              <code>{cmd.example}</code>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {ownerTools.length > 0 && (
                <div className="space-y-3 border-t border-slate-800/60 pt-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">🗂️ More Tools by {selectedTool.owner?.userName}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ownerTools.map((oTool) => (
                      <div 
                        key={oTool.id}
                        onClick={() => handleOpenToolDetails(oTool.id)}
                        className="p-3 bg-[#030712] border border-slate-850 rounded-xl hover:border-cyan-500/30 transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] text-cyan-400 font-mono">{oTool.categoryName}</span>
                            <span className="text-[9px] text-amber-400 font-mono">⭐ {oTool.averageRating}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-200 font-mono mt-1 truncate">{oTool.name}</h4>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
