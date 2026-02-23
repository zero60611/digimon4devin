import { useState, useEffect, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, X, Zap, Shield, Swords, Star, Info, ArrowUp } from 'lucide-react'
import './App.css'

// Types
interface DigimonListItem {
  id: number
  name: string
  href: string
  image: string
}

interface DigimonDetail {
  id: number
  name: string
  images: { href: string; transparent: boolean }[]
  levels: { id: number; level: string }[]
  types: { id: number; type: string }[]
  attributes: { id: number; attribute: string }[]
  fields: { id: number; field: string; image: string }[]
  descriptions: { origin: string; language: string; description: string }[]
  skills: { id: number; skill: string; translation: string; description: string }[]
  priorEvolutions: { id: number; digimon: string; condition: string; image: string; url: string }[]
  nextEvolutions: { id: number; digimon: string; condition: string; image: string; url: string }[]
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalElements: number
}

// Featured Digimon for hero section
const FEATURED_DIGIMON = [
  { id: 1, name: 'Agumon', description: '亞古獸是一隻小型的爬蟲型數碼寶貝，也是最經典的數碼寶貝之一。' },
  { id: 16, name: 'Gabumon', description: '加布獸是一隻爬蟲型數碼寶貝，身上披著加魯魯獸的毛皮。' },
  { id: 98, name: 'Patamon', description: '巴達獸是一隻哺乳類型數碼寶貝，擁有橙色的翅膀般耳朵。' },
  { id: 85, name: 'Tentomon', description: '甲蟲獸是一隻昆蟲型數碼寶貝，性格好奇且聰明。' },
]

// Level color mapping
const LEVEL_COLORS: Record<string, string> = {
  'Fresh': 'bg-green-100 text-green-800',
  'In Training': 'bg-lime-100 text-lime-800',
  'Baby I': 'bg-green-100 text-green-800',
  'Baby II': 'bg-lime-100 text-lime-800',
  'Rookie': 'bg-blue-100 text-blue-800',
  'Child': 'bg-blue-100 text-blue-800',
  'Champion': 'bg-yellow-100 text-yellow-800',
  'Adult': 'bg-yellow-100 text-yellow-800',
  'Ultimate': 'bg-orange-100 text-orange-800',
  'Perfect': 'bg-orange-100 text-orange-800',
  'Mega': 'bg-red-100 text-red-800',
  'Armor': 'bg-purple-100 text-purple-800',
  'Ultra': 'bg-pink-100 text-pink-800',
}

function App() {
  const [digimonList, setDigimonList] = useState<DigimonListItem[]>([])
  const [selectedDigimon, setSelectedDigimon] = useState<DigimonDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [pagination, setPagination] = useState<PaginationInfo>({ currentPage: 0, totalPages: 0, totalElements: 0 })
  const [featuredImages, setFeaturedImages] = useState<Record<number, string>>({})
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'skills' | 'evolution'>('info')
  const PAGE_SIZE = 20

  // Fetch digimon list
  const fetchDigimonList = useCallback(async (page: number, search?: string) => {
    setLoading(true)
    try {
      let url = `https://digi-api.com/api/v1/digimon?page=${page}&pageSize=${PAGE_SIZE}`
      if (search) {
        url += `&name=${encodeURIComponent(search)}`
      }
      const res = await fetch(url)
      const data = await res.json()
      setDigimonList(data.content || [])
      setPagination({
        currentPage: data.pageable?.currentPage ?? 0,
        totalPages: data.pageable?.totalPages ?? 0,
        totalElements: data.pageable?.totalElements ?? 0,
      })
    } catch (err) {
      console.error('Failed to fetch digimon list:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch digimon detail
  const fetchDigimonDetail = async (id: number) => {
    setDetailLoading(true)
    setActiveTab('info')
    try {
      const res = await fetch(`https://digi-api.com/api/v1/digimon/${id}`)
      const data = await res.json()
      setSelectedDigimon(data)
    } catch (err) {
      console.error('Failed to fetch digimon detail:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  // Fetch featured images
  useEffect(() => {
    FEATURED_DIGIMON.forEach(async (d) => {
      try {
        const res = await fetch(`https://digi-api.com/api/v1/digimon/${d.id}`)
        const data = await res.json()
        if (data.images && data.images.length > 0) {
          setFeaturedImages(prev => ({ ...prev, [d.id]: data.images[0].href }))
        }
      } catch (err) {
        console.error('Failed to fetch featured digimon:', err)
      }
    })
  }, [])

  // Initial load
  useEffect(() => {
    fetchDigimonList(0)
  }, [fetchDigimonList])

  // Scroll to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Search handler
  const handleSearch = () => {
    setCurrentPage(0)
    fetchDigimonList(0, searchTerm)
  }

  // Page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    fetchDigimonList(newPage, searchTerm)
    document.getElementById('digimon-list')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Get description in preferred language
  const getDescription = (descriptions: DigimonDetail['descriptions']) => {
    const jaDesc = descriptions.find(d => d.language === 'jap')
    const enDesc = descriptions.find(d => d.language === 'en_us')
    return jaDesc?.description || enDesc?.description || descriptions[0]?.description || '暫無描述'
  }

  const getLevelColor = (level: string) => {
    return LEVEL_COLORS[level] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900" />
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(99, 102, 241, 0.3) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(168, 85, 247, 0.3) 0%, transparent 50%)',
        }} />
        {/* Animated grid */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 rounded-full px-4 py-2 mb-6">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span className="text-sm text-indigo-300">數碼世界百科全書</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Digimon 數碼寶貝
            </h1>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
              探索數碼世界中的所有數碼寶貝！查看每隻數碼寶貝的詳細資料、技能、進化路線等完整資訊。
            </p>
            <p className="text-sm text-slate-400">
              收錄超過 <span className="text-indigo-400 font-bold">{pagination.totalElements || 1400}+</span> 隻數碼寶貝資料
            </p>
          </div>

          {/* Featured Digimon */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {FEATURED_DIGIMON.map((d) => (
              <button
                key={d.id}
                onClick={() => fetchDigimonDetail(d.id)}
                className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 hover:bg-white/10 hover:border-indigo-500/50 transition-all duration-300 hover:scale-105 cursor-pointer"
              >
                <div className="w-24 h-24 mx-auto mb-3">
                  <img
                    src={featuredImages[d.id] || `https://digi-api.com/images/digimon/w/${d.name}.png`}
                    alt={d.name}
                    className="w-full h-full object-contain drop-shadow-lg group-hover:drop-shadow-2xl transition-all"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200/1e1b4b/818cf8?text=' + d.name }}
                  />
                </div>
                <h3 className="font-bold text-white group-hover:text-indigo-300 transition-colors">{d.name}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{d.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search & List Section */}
      <section id="digimon-list" className="max-w-7xl mx-auto px-4 py-16">
        {/* Search Bar */}
        <div className="flex items-center gap-3 mb-8">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜尋數碼寶貝名稱..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => { setSearchTerm(''); setCurrentPage(0); fetchDigimonList(0) }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors"
          >
            搜尋
          </button>
        </div>

        {/* Results info */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-slate-400 text-sm">
            共找到 <span className="text-white font-medium">{pagination.totalElements}</span> 隻數碼寶貝
            {searchTerm && <span>（搜尋：{searchTerm}）</span>}
          </p>
          <p className="text-slate-400 text-sm">
            第 {pagination.currentPage + 1} / {pagination.totalPages} 頁
          </p>
        </div>

        {/* Digimon Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {digimonList.map((d) => (
              <button
                key={d.id}
                onClick={() => fetchDigimonDetail(d.id)}
                className="group bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all duration-300 hover:scale-105 cursor-pointer text-left"
              >
                <div className="aspect-square w-full mb-3 bg-slate-900/50 rounded-lg flex items-center justify-center overflow-hidden">
                  <img
                    src={d.image}
                    alt={d.name}
                    className="w-4/5 h-4/5 object-contain group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200/1e1b4b/818cf8?text=' + d.name }}
                  />
                </div>
                <h3 className="font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">{d.name}</h3>
                <p className="text-xs text-slate-500">#{d.id}</p>
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && digimonList.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">找不到符合條件的數碼寶貝</p>
            <button
              onClick={() => { setSearchTerm(''); setCurrentPage(0); fetchDigimonList(0) }}
              className="mt-4 text-indigo-400 hover:text-indigo-300 underline"
            >
              清除搜尋條件
            </button>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
              className="flex items-center gap-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              上一頁
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum: number
                if (pagination.totalPages <= 5) {
                  pageNum = i
                } else if (currentPage < 3) {
                  pageNum = i
                } else if (currentPage > pagination.totalPages - 4) {
                  pageNum = pagination.totalPages - 5 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                      pageNum === currentPage
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {pageNum + 1}
                  </button>
                )
              })}
            </div>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages - 1}
              className="flex items-center gap-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
            >
              下一頁
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Detail Modal */}
      {(selectedDigimon || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !detailLoading && setSelectedDigimon(null)} />
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">
            {detailLoading ? (
              <div className="flex items-center justify-center py-32">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : selectedDigimon && (
              <>
                {/* Modal Header */}
                <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-6 py-4 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">{selectedDigimon.name}</h2>
                  <button
                    onClick={() => setSelectedDigimon(null)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                  {/* Image + Basic Info */}
                  <div className="flex flex-col md:flex-row gap-6 mb-8">
                    <div className="w-full md:w-1/3 aspect-square bg-gradient-to-br from-indigo-900/50 to-purple-900/50 rounded-xl flex items-center justify-center border border-slate-700">
                      <img
                        src={selectedDigimon.images?.[0]?.href || `https://digi-api.com/images/digimon/w/${selectedDigimon.name}.png`}
                        alt={selectedDigimon.name}
                        className="w-4/5 h-4/5 object-contain drop-shadow-2xl"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x400/1e1b4b/818cf8?text=' + selectedDigimon.name }}
                      />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-indigo-400 mb-2 flex items-center gap-2">
                          <Info className="w-4 h-4" />
                          基本資料
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                          {selectedDigimon.levels?.length > 0 && (
                            <div className="flex items-center gap-2">
                              <Star className="w-4 h-4 text-yellow-400" />
                              <span className="text-slate-400 text-sm">等級：</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedDigimon.levels.map((l) => (
                                  <span key={l.id} className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelColor(l.level)}`}>
                                    {l.level}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selectedDigimon.types?.length > 0 && (
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4 text-blue-400" />
                              <span className="text-slate-400 text-sm">類型：</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedDigimon.types.map((t) => (
                                  <span key={t.id} className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-900/50 text-blue-300 border border-blue-700/50">
                                    {t.type}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selectedDigimon.attributes?.length > 0 && (
                            <div className="flex items-center gap-2">
                              <Zap className="w-4 h-4 text-green-400" />
                              <span className="text-slate-400 text-sm">屬性：</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedDigimon.attributes.map((a) => (
                                  <span key={a.id} className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-900/50 text-green-300 border border-green-700/50">
                                    {a.attribute}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selectedDigimon.fields?.length > 0 && (
                            <div className="flex items-start gap-2">
                              <Swords className="w-4 h-4 text-purple-400 mt-1" />
                              <span className="text-slate-400 text-sm">領域：</span>
                              <div className="flex flex-wrap gap-2">
                                {selectedDigimon.fields.map((f) => (
                                  <div key={f.id} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-900/50 border border-purple-700/50">
                                    <img src={f.image} alt={f.field} className="w-4 h-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                                    <span className="text-xs text-purple-300">{f.field}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      {/* Description */}
                      {selectedDigimon.descriptions?.length > 0 && (
                        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {getDescription(selectedDigimon.descriptions)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-1 mb-6 bg-slate-800/50 rounded-lg p-1">
                    {(['info', 'skills', 'evolution'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                          activeTab === tab
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                        }`}
                      >
                        {tab === 'info' ? '更多圖片' : tab === 'skills' ? '技能' : '進化路線'}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'info' && selectedDigimon.images && selectedDigimon.images.length > 1 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {selectedDigimon.images.slice(1).map((img, idx) => (
                        <div key={idx} className="aspect-square bg-slate-800/50 rounded-lg border border-slate-700/50 flex items-center justify-center overflow-hidden">
                          <img
                            src={img.href}
                            alt={`${selectedDigimon.name} variant ${idx + 1}`}
                            className="w-full h-full object-contain p-2"
                            onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  {activeTab === 'info' && (!selectedDigimon.images || selectedDigimon.images.length <= 1) && (
                    <p className="text-center text-slate-500 py-8">暫無更多圖片</p>
                  )}

                  {activeTab === 'skills' && (
                    <div className="space-y-3">
                      {selectedDigimon.skills?.length > 0 ? (
                        selectedDigimon.skills.map((s) => (
                          <div key={s.id} className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-1">
                              <Swords className="w-4 h-4 text-orange-400" />
                              <h4 className="font-semibold text-white">{s.skill}</h4>
                              {s.translation && (
                                <span className="text-xs text-slate-400">({s.translation})</span>
                              )}
                            </div>
                            {s.description && (
                              <p className="text-sm text-slate-400 ml-6">{s.description}</p>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-slate-500 py-8">暫無技能資料</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'evolution' && (
                    <div className="space-y-8">
                      {/* Prior Evolutions */}
                      {selectedDigimon.priorEvolutions?.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">退化自（前一階段）</h4>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                            {selectedDigimon.priorEvolutions.map((evo) => (
                              <button
                                key={evo.id}
                                onClick={() => fetchDigimonDetail(evo.id)}
                                className="group bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer"
                              >
                                <div className="aspect-square mb-2 flex items-center justify-center">
                                  <img
                                    src={evo.image}
                                    alt={evo.digimon}
                                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100x100/1e1b4b/818cf8?text=' + evo.digimon }}
                                  />
                                </div>
                                <p className="text-xs text-center text-white group-hover:text-indigo-300 truncate">{evo.digimon}</p>
                                {evo.condition && (
                                  <p className="text-xs text-center text-slate-500 mt-1 line-clamp-2">{evo.condition}</p>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Next Evolutions */}
                      {selectedDigimon.nextEvolutions?.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">進化為（下一階段）</h4>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                            {selectedDigimon.nextEvolutions.map((evo) => (
                              <button
                                key={evo.id}
                                onClick={() => fetchDigimonDetail(evo.id)}
                                className="group bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer"
                              >
                                <div className="aspect-square mb-2 flex items-center justify-center">
                                  <img
                                    src={evo.image}
                                    alt={evo.digimon}
                                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100x100/1e1b4b/818cf8?text=' + evo.digimon }}
                                  />
                                </div>
                                <p className="text-xs text-center text-white group-hover:text-indigo-300 truncate">{evo.digimon}</p>
                                {evo.condition && (
                                  <p className="text-xs text-center text-slate-500 mt-1 line-clamp-2">{evo.condition}</p>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {(!selectedDigimon.priorEvolutions || selectedDigimon.priorEvolutions.length === 0) &&
                       (!selectedDigimon.nextEvolutions || selectedDigimon.nextEvolutions.length === 0) && (
                        <p className="text-center text-slate-500 py-8">暫無進化路線資料</p>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Scroll to top */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center">
        <p className="text-slate-500 text-sm">
          Digimon 數碼寶貝資訊站 | 資料來源：
          <a href="https://digi-api.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 ml-1">
            Digi-API
          </a>
        </p>
        <p className="text-slate-600 text-xs mt-2">
          數碼寶貝及相關商標為 Bandai 和 Toei Animation 所有
        </p>
      </footer>
    </div>
  )
}

export default App
