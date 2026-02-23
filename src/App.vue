<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import {
  Search, ChevronLeft, ChevronRight, X, Zap, Shield, Swords, Star, Info, ArrowUp
} from 'lucide-vue-next'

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

// Constants
const FEATURED_DIGIMON = [
  { id: 1, name: 'Agumon', description: '亞古獸是一隻小型的爬蟲型數碼寶貝，也是最經典的數碼寶貝之一。' },
  { id: 16, name: 'Gabumon', description: '加布獸是一隻爬蟲型數碼寶貝，身上披著加魯魯獸的毛皮。' },
  { id: 98, name: 'Patamon', description: '巴達獸是一隻哺乳類型數碼寶貝，擁有橙色的翅膀般耳朵。' },
  { id: 85, name: 'Tentomon', description: '甲蟲獸是一隻昆蟲型數碼寶貝，性格好奇且聰明。' },
]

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

const PAGE_SIZE = 20

// State
const digimonList = ref<DigimonListItem[]>([])
const selectedDigimon = ref<DigimonDetail | null>(null)
const loading = ref(false)
const detailLoading = ref(false)
const searchTerm = ref('')
const currentPage = ref(0)
const pagination = ref<PaginationInfo>({ currentPage: 0, totalPages: 0, totalElements: 0 })
const featuredImages = ref<Record<number, string>>({})
const showScrollTop = ref(false)
const activeTab = ref<'info' | 'skills' | 'evolution'>('info')

// Fetch digimon list
async function fetchDigimonList(page: number, search?: string) {
  loading.value = true
  try {
    let url = `https://digi-api.com/api/v1/digimon?page=${page}&pageSize=${PAGE_SIZE}`
    if (search) {
      url += `&name=${encodeURIComponent(search)}`
    }
    const res = await fetch(url)
    const data = await res.json()
    digimonList.value = data.content || []
    pagination.value = {
      currentPage: data.pageable?.currentPage ?? 0,
      totalPages: data.pageable?.totalPages ?? 0,
      totalElements: data.pageable?.totalElements ?? 0,
    }
  } catch (err) {
    console.error('Failed to fetch digimon list:', err)
  } finally {
    loading.value = false
  }
}

// Fetch digimon detail
async function fetchDigimonDetail(id: number) {
  detailLoading.value = true
  activeTab.value = 'info'
  try {
    const res = await fetch(`https://digi-api.com/api/v1/digimon/${id}`)
    const data = await res.json()
    selectedDigimon.value = data
  } catch (err) {
    console.error('Failed to fetch digimon detail:', err)
  } finally {
    detailLoading.value = false
  }
}

// Search handler
function handleSearch() {
  currentPage.value = 0
  fetchDigimonList(0, searchTerm.value)
}

// Clear search
function clearSearch() {
  searchTerm.value = ''
  currentPage.value = 0
  fetchDigimonList(0)
}

// Page change
function handlePageChange(newPage: number) {
  currentPage.value = newPage
  fetchDigimonList(newPage, searchTerm.value)
  document.getElementById('digimon-list')?.scrollIntoView({ behavior: 'smooth' })
}

// Get description in preferred language
function getDescription(descriptions: DigimonDetail['descriptions']) {
  const jaDesc = descriptions.find(d => d.language === 'jap')
  const enDesc = descriptions.find(d => d.language === 'en_us')
  return jaDesc?.description || enDesc?.description || descriptions[0]?.description || '暫無描述'
}

// Get level color
function getLevelColor(level: string) {
  return LEVEL_COLORS[level] || 'bg-gray-100 text-gray-800'
}

// Image error fallback
function onImgError(e: Event, fallbackText: string, size = '200x200') {
  const target = e.target as HTMLImageElement
  target.src = `https://placehold.co/${size}/1e1b4b/818cf8?text=${fallbackText}`
}

function onFieldImgError(e: Event) {
  const target = e.target as HTMLImageElement
  target.style.display = 'none'
}

function onGalleryImgError(e: Event) {
  const target = e.target as HTMLImageElement
  if (target.parentElement) {
    target.parentElement.style.display = 'none'
  }
}

// Computed: pagination page numbers
const pageNumbers = computed(() => {
  const total = pagination.value.totalPages
  const current = currentPage.value
  const count = Math.min(5, total)
  const pages: number[] = []
  for (let i = 0; i < count; i++) {
    let pageNum: number
    if (total <= 5) {
      pageNum = i
    } else if (current < 3) {
      pageNum = i
    } else if (current > total - 4) {
      pageNum = total - 5 + i
    } else {
      pageNum = current - 2 + i
    }
    pages.push(pageNum)
  }
  return pages
})

// Scroll handler
function handleScroll() {
  showScrollTop.value = window.scrollY > 400
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Close modal
function closeModal() {
  if (!detailLoading.value) {
    selectedDigimon.value = null
  }
}

// Lifecycle
onMounted(() => {
  fetchDigimonList(0)

  // Fetch featured images
  FEATURED_DIGIMON.forEach(async (d) => {
    try {
      const res = await fetch(`https://digi-api.com/api/v1/digimon/${d.id}`)
      const data = await res.json()
      if (data.images && data.images.length > 0) {
        featuredImages.value = { ...featuredImages.value, [d.id]: data.images[0].href }
      }
    } catch (err) {
      console.error('Failed to fetch featured digimon:', err)
    }
  })

  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-white">
    <!-- Hero Section -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900" />
      <div class="absolute inset-0 opacity-10" style="background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 50px 50px;" />

      <div class="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <div class="text-center mb-16">
          <div class="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 rounded-full px-4 py-2 mb-6">
            <Zap class="w-4 h-4 text-indigo-400" />
            <span class="text-sm text-indigo-300">數碼世界百科全書</span>
          </div>
          <h1 class="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Digimon 數碼寶貝
          </h1>
          <p class="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            探索數碼世界中的所有數碼寶貝！查看每隻數碼寶貝的詳細資料、技能、進化路線等完整資訊。
          </p>
          <p class="text-sm text-slate-400">
            收錄超過 <span class="text-indigo-400 font-bold">{{ pagination.totalElements || 1400 }}+</span> 隻數碼寶貝資料
          </p>
        </div>

        <!-- Featured Digimon -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <button
            v-for="d in FEATURED_DIGIMON"
            :key="d.id"
            @click="fetchDigimonDetail(d.id)"
            class="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 hover:bg-white/10 hover:border-indigo-500/50 transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <div class="w-24 h-24 mx-auto mb-3">
              <img
                :src="featuredImages[d.id] || `https://digi-api.com/images/digimon/w/${d.name}.png`"
                :alt="d.name"
                class="w-full h-full object-contain drop-shadow-lg group-hover:drop-shadow-2xl transition-all"
                @error="(e: Event) => onImgError(e, d.name)"
              />
            </div>
            <h3 class="font-bold text-white group-hover:text-indigo-300 transition-colors">{{ d.name }}</h3>
            <p class="text-xs text-slate-400 mt-1 line-clamp-2">{{ d.description }}</p>
          </button>
        </div>
      </div>
    </section>

    <!-- Search & List Section -->
    <section id="digimon-list" class="max-w-7xl mx-auto px-4 py-16">
      <!-- Search Bar -->
      <div class="flex items-center gap-3 mb-8">
        <div class="relative flex-1 max-w-lg">
          <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            v-model="searchTerm"
            type="text"
            placeholder="搜尋數碼寶貝名稱..."
            class="w-full pl-12 pr-10 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            @keydown.enter="handleSearch"
          />
          <button
            v-if="searchTerm"
            @click="clearSearch"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
        <button
          @click="handleSearch"
          class="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors"
        >
          搜尋
        </button>
      </div>

      <!-- Results info -->
      <div class="flex items-center justify-between mb-6">
        <p class="text-slate-400 text-sm">
          共找到 <span class="text-white font-medium">{{ pagination.totalElements }}</span> 隻數碼寶貝
          <span v-if="searchTerm">（搜尋：{{ searchTerm }}）</span>
        </p>
        <p class="text-slate-400 text-sm">
          第 {{ pagination.currentPage + 1 }} / {{ pagination.totalPages }} 頁
        </p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>

      <!-- Digimon Grid -->
      <div v-else-if="digimonList.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <button
          v-for="d in digimonList"
          :key="d.id"
          @click="fetchDigimonDetail(d.id)"
          class="group bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all duration-300 hover:scale-105 cursor-pointer text-left"
        >
          <div class="aspect-square w-full mb-3 bg-slate-900/50 rounded-lg flex items-center justify-center overflow-hidden">
            <img
              :src="d.image"
              :alt="d.name"
              class="w-4/5 h-4/5 object-contain group-hover:scale-110 transition-transform duration-300"
              @error="(e: Event) => onImgError(e, d.name)"
            />
          </div>
          <h3 class="font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">{{ d.name }}</h3>
          <p class="text-xs text-slate-500">#{{ d.id }}</p>
        </button>
      </div>

      <!-- Empty state -->
      <div v-else class="text-center py-20">
        <p class="text-slate-400 text-lg">找不到符合條件的數碼寶貝</p>
        <button
          @click="clearSearch"
          class="mt-4 text-indigo-400 hover:text-indigo-300 underline"
        >
          清除搜尋條件
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-center gap-2 mt-10">
        <button
          @click="handlePageChange(currentPage - 1)"
          :disabled="currentPage === 0"
          class="flex items-center gap-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
        >
          <ChevronLeft class="w-4 h-4" />
          上一頁
        </button>
        <div class="flex items-center gap-1">
          <button
            v-for="pageNum in pageNumbers"
            :key="pageNum"
            @click="handlePageChange(pageNum)"
            :class="[
              'w-10 h-10 rounded-lg text-sm font-medium transition-colors',
              pageNum === currentPage
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
            ]"
          >
            {{ pageNum + 1 }}
          </button>
        </div>
        <button
          @click="handlePageChange(currentPage + 1)"
          :disabled="currentPage >= pagination.totalPages - 1"
          class="flex items-center gap-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
        >
          下一頁
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </section>

    <!-- Detail Modal -->
    <div v-if="selectedDigimon || detailLoading" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="closeModal" />
      <div class="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">
        <!-- Loading -->
        <div v-if="detailLoading" class="flex items-center justify-center py-32">
          <div class="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>

        <!-- Content -->
        <template v-else-if="selectedDigimon">
          <!-- Modal Header -->
          <div class="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-6 py-4 flex items-center justify-between">
            <h2 class="text-2xl font-bold text-white">{{ selectedDigimon.name }}</h2>
            <button
              @click="selectedDigimon = null"
              class="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <!-- Image + Basic Info -->
            <div class="flex flex-col md:flex-row gap-6 mb-8">
              <div class="w-full md:w-1/3 aspect-square bg-gradient-to-br from-indigo-900/50 to-purple-900/50 rounded-xl flex items-center justify-center border border-slate-700">
                <img
                  :src="selectedDigimon.images?.[0]?.href || `https://digi-api.com/images/digimon/w/${selectedDigimon.name}.png`"
                  :alt="selectedDigimon.name"
                  class="w-4/5 h-4/5 object-contain drop-shadow-2xl"
                  @error="(e: Event) => onImgError(e, selectedDigimon!.name, '400x400')"
                />
              </div>
              <div class="flex-1 space-y-4">
                <div>
                  <h3 class="text-lg font-semibold text-indigo-400 mb-2 flex items-center gap-2">
                    <Info class="w-4 h-4" />
                    基本資料
                  </h3>
                  <div class="grid grid-cols-1 gap-3">
                    <!-- Level -->
                    <div v-if="selectedDigimon.levels?.length" class="flex items-center gap-2">
                      <Star class="w-4 h-4 text-yellow-400" />
                      <span class="text-slate-400 text-sm">等級：</span>
                      <div class="flex flex-wrap gap-1">
                        <span
                          v-for="l in selectedDigimon.levels"
                          :key="l.id"
                          :class="['px-2 py-0.5 rounded-full text-xs font-medium', getLevelColor(l.level)]"
                        >
                          {{ l.level }}
                        </span>
                      </div>
                    </div>
                    <!-- Type -->
                    <div v-if="selectedDigimon.types?.length" class="flex items-center gap-2">
                      <Shield class="w-4 h-4 text-blue-400" />
                      <span class="text-slate-400 text-sm">類型：</span>
                      <div class="flex flex-wrap gap-1">
                        <span
                          v-for="t in selectedDigimon.types"
                          :key="t.id"
                          class="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-900/50 text-blue-300 border border-blue-700/50"
                        >
                          {{ t.type }}
                        </span>
                      </div>
                    </div>
                    <!-- Attribute -->
                    <div v-if="selectedDigimon.attributes?.length" class="flex items-center gap-2">
                      <Zap class="w-4 h-4 text-green-400" />
                      <span class="text-slate-400 text-sm">屬性：</span>
                      <div class="flex flex-wrap gap-1">
                        <span
                          v-for="a in selectedDigimon.attributes"
                          :key="a.id"
                          class="px-2 py-0.5 rounded-full text-xs font-medium bg-green-900/50 text-green-300 border border-green-700/50"
                        >
                          {{ a.attribute }}
                        </span>
                      </div>
                    </div>
                    <!-- Fields -->
                    <div v-if="selectedDigimon.fields?.length" class="flex items-start gap-2">
                      <Swords class="w-4 h-4 text-purple-400 mt-1" />
                      <span class="text-slate-400 text-sm">領域：</span>
                      <div class="flex flex-wrap gap-2">
                        <div
                          v-for="f in selectedDigimon.fields"
                          :key="f.id"
                          class="flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-900/50 border border-purple-700/50"
                        >
                          <img :src="f.image" :alt="f.field" class="w-4 h-4" @error="onFieldImgError" />
                          <span class="text-xs text-purple-300">{{ f.field }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Description -->
                <div v-if="selectedDigimon.descriptions?.length" class="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                  <p class="text-sm text-slate-300 leading-relaxed">
                    {{ getDescription(selectedDigimon.descriptions) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Tabs -->
            <div class="flex gap-1 mb-6 bg-slate-800/50 rounded-lg p-1">
              <button
                v-for="tab in (['info', 'skills', 'evolution'] as const)"
                :key="tab"
                @click="activeTab = tab"
                :class="[
                  'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors',
                  activeTab === tab
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                ]"
              >
                {{ tab === 'info' ? '更多圖片' : tab === 'skills' ? '技能' : '進化路線' }}
              </button>
            </div>

            <!-- Tab Content: Images -->
            <div v-if="activeTab === 'info'">
              <div v-if="selectedDigimon.images && selectedDigimon.images.length > 1" class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div
                  v-for="(img, idx) in selectedDigimon.images.slice(1)"
                  :key="idx"
                  class="aspect-square bg-slate-800/50 rounded-lg border border-slate-700/50 flex items-center justify-center overflow-hidden"
                >
                  <img
                    :src="img.href"
                    :alt="`${selectedDigimon.name} variant ${idx + 1}`"
                    class="w-full h-full object-contain p-2"
                    @error="onGalleryImgError"
                  />
                </div>
              </div>
              <p v-else class="text-center text-slate-500 py-8">暫無更多圖片</p>
            </div>

            <!-- Tab Content: Skills -->
            <div v-if="activeTab === 'skills'">
              <div v-if="selectedDigimon.skills?.length" class="space-y-3">
                <div
                  v-for="s in selectedDigimon.skills"
                  :key="s.id"
                  class="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4"
                >
                  <div class="flex items-center gap-2 mb-1">
                    <Swords class="w-4 h-4 text-orange-400" />
                    <h4 class="font-semibold text-white">{{ s.skill }}</h4>
                    <span v-if="s.translation" class="text-xs text-slate-400">({{ s.translation }})</span>
                  </div>
                  <p v-if="s.description" class="text-sm text-slate-400 ml-6">{{ s.description }}</p>
                </div>
              </div>
              <p v-else class="text-center text-slate-500 py-8">暫無技能資料</p>
            </div>

            <!-- Tab Content: Evolution -->
            <div v-if="activeTab === 'evolution'" class="space-y-8">
              <!-- Prior Evolutions -->
              <div v-if="selectedDigimon.priorEvolutions?.length">
                <h4 class="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">退化自（前一階段）</h4>
                <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  <button
                    v-for="evo in selectedDigimon.priorEvolutions"
                    :key="evo.id"
                    @click="fetchDigimonDetail(evo.id)"
                    class="group bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer"
                  >
                    <div class="aspect-square mb-2 flex items-center justify-center">
                      <img
                        :src="evo.image"
                        :alt="evo.digimon"
                        class="w-full h-full object-contain group-hover:scale-110 transition-transform"
                        @error="(e: Event) => onImgError(e, evo.digimon, '100x100')"
                      />
                    </div>
                    <p class="text-xs text-center text-white group-hover:text-indigo-300 truncate">{{ evo.digimon }}</p>
                    <p v-if="evo.condition" class="text-xs text-center text-slate-500 mt-1 line-clamp-2">{{ evo.condition }}</p>
                  </button>
                </div>
              </div>

              <!-- Next Evolutions -->
              <div v-if="selectedDigimon.nextEvolutions?.length">
                <h4 class="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">進化為（下一階段）</h4>
                <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  <button
                    v-for="evo in selectedDigimon.nextEvolutions"
                    :key="evo.id"
                    @click="fetchDigimonDetail(evo.id)"
                    class="group bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer"
                  >
                    <div class="aspect-square mb-2 flex items-center justify-center">
                      <img
                        :src="evo.image"
                        :alt="evo.digimon"
                        class="w-full h-full object-contain group-hover:scale-110 transition-transform"
                        @error="(e: Event) => onImgError(e, evo.digimon, '100x100')"
                      />
                    </div>
                    <p class="text-xs text-center text-white group-hover:text-indigo-300 truncate">{{ evo.digimon }}</p>
                    <p v-if="evo.condition" class="text-xs text-center text-slate-500 mt-1 line-clamp-2">{{ evo.condition }}</p>
                  </button>
                </div>
              </div>

              <!-- No evolution data -->
              <p
                v-if="(!selectedDigimon.priorEvolutions || selectedDigimon.priorEvolutions.length === 0) && (!selectedDigimon.nextEvolutions || selectedDigimon.nextEvolutions.length === 0)"
                class="text-center text-slate-500 py-8"
              >
                暫無進化路線資料
              </p>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Scroll to top -->
    <button
      v-if="showScrollTop"
      @click="scrollToTop"
      class="fixed bottom-6 right-6 z-40 w-12 h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
    >
      <ArrowUp class="w-5 h-5" />
    </button>

    <!-- Footer -->
    <footer class="border-t border-slate-800 py-8 text-center">
      <p class="text-slate-500 text-sm">
        Digimon 數碼寶貝資訊站 | 資料來源：
        <a href="https://digi-api.com" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:text-indigo-300 ml-1">
          Digi-API
        </a>
      </p>
      <p class="text-slate-600 text-xs mt-2">
        數碼寶貝及相關商標為 Bandai 和 Toei Animation 所有
      </p>
    </footer>
  </div>
</template>
