import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  LayoutList,
  Map as MapIcon,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_EQUIPMENT_KEYS,
  ALL_FLOOR_CATEGORIES,
  ALL_PURPOSES,
  ALL_SOUNDPROOF_TIERS,
  DEFAULT_FILTERS,
  EQUIPMENT_LABELS,
  EquipmentKey,
  FacilityCategory,
  FLOOR_CATEGORY_LABELS,
  FloorCategory,
  PurposeType,
  RoomRecord,
  SearchFilters,
  SortOption,
  SOUNDPROOF_TIER_LABELS,
  SoundproofTier,
} from '../types/facility';
import { getFacilityKey } from '../utils/mapGeometry';
import { countActiveFilters } from '../utils/searchFilter';
import { CategoryStrip, CategoryTabKey } from './CategoryStrip';
import { FacilitySearchMap } from './FacilitySearchMap';
import { RoomCard } from './RoomCard';
import { SearchFilterSidebar } from './SearchFilterSidebar';

type SearchViewMode = 'list' | 'split' | 'map';

interface SavedSearchPreset {
  id: string;
  name: string;
  filters: SearchFilters;
}

const PRESETS_STORAGE_KEY = 'hakosagashi_saved_presets_v1';

function loadSavedPresets(): SavedSearchPreset[] {
  try {
    const raw = window.localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 5);
  } catch {
    return [];
  }
}

interface SearchPageProps {
  allRooms: RoomRecord[];
  filteredRooms: RoomRecord[];
  filters: SearchFilters;
  compareIds: string[];
  favoriteIds: string[];
  quotaExceeded: boolean;
  onToggleCompare: (roomId: string) => void;
  onToggleFavorite: (roomId: string) => void;
  onUpdateFilters: (next: SearchFilters) => void;
  onSelectRoom: (roomId: string) => void;
}

export function SearchPage({
  allRooms,
  filteredRooms,
  filters,
  compareIds,
  favoriteIds,
  quotaExceeded,
  onToggleCompare,
  onToggleFavorite,
  onUpdateFilters,
  onSelectRoom,
}: SearchPageProps) {
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const filterDialogRef = useRef<HTMLDialogElement>(null);
  const [viewMode, setViewMode] = useState<SearchViewMode>('list');
  const [selectedFacilityKey, setSelectedFacilityKey] = useState<string | null>(
    null
  );
  const [savedPresets, setSavedPresets] = useState<SavedSearchPreset[]>(() =>
    loadSavedPresets()
  );
  const [presetFormOpen, setPresetFormOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [showFloatingMap, setShowFloatingMap] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingMap(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = filterDialogRef.current;
    if (!dialog) return;
    if (filterModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!filterModalOpen && dialog.open) {
      dialog.close();
    }
  }, [filterModalOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(savedPresets));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPresets]);

  const handleLocateOnMap = (room: RoomRecord) => {
    const key = getFacilityKey(room.facilityName, room.address);
    setSelectedFacilityKey(key);
    setViewMode(
      typeof window !== 'undefined' && window.innerWidth < 1024 ? 'map' : 'split'
    );
    requestAnimationFrame(() => {
      mapContainerRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  const activeCount = countActiveFilters(filters);
  const publicCount = allRooms.filter((r) => r.facilityCategory === 'public').length;
  const privateCount = allRooms.filter((r) => r.facilityCategory === 'private').length;
  const hasCompareBar = compareIds.length > 0;

  const activeCategoryKey = useMemo<CategoryTabKey>(() => {
    if (filters.favoritesOnly) return 'favorites';
    if (
      filters.noGroupRegOnly &&
      filters.purposes.length === 0 &&
      filters.facilityCategory === 'all'
    ) {
      return 'no_reg';
    }
    if (filters.facilityCategory === 'public' && filters.purposes.length === 0) {
      return 'public';
    }
    if (filters.facilityCategory === 'private' && filters.purposes.length === 0) {
      return 'private';
    }
    if (filters.purposes.length === 1) {
      return filters.purposes[0];
    }
    return 'all';
  }, [filters]);

  const activeHeadingText = useMemo(() => {
    const tokens: string[] = [];
    if (filters.keyword.trim()) tokens.push(`「${filters.keyword.trim()}」`);
    if (filters.purposes.length > 0) tokens.push(filters.purposes.join('・'));
    if (filters.facilityCategory === 'public') tokens.push('公共施設');
    if (filters.facilityCategory === 'private') tokens.push('民間スタジオ');
    if (filters.favoritesOnly) tokens.push('お気に入り');
    if (tokens.length === 0) return '大阪市内の練習場所・スタジオ一覧';
    return `大阪市内の${tokens.join(' / ')}スペース`;
  }, [filters]);

  const breadcrumbLeafText = useMemo(() => {
    if (filters.purposes.length === 1) return filters.purposes[0];
    if (filters.keyword.trim()) return filters.keyword.trim();
    if (filters.facilityCategory === 'public') return '公共施設';
    if (filters.facilityCategory === 'private') return '民間スタジオ';
    if (filters.favoritesOnly) return 'お気に入り';
    return null;
  }, [filters]);

  const handleCategorySelect = (key: CategoryTabKey) => {
    if (key === 'all') {
      onUpdateFilters({
        ...filters,
        facilityCategory: 'all',
        purposes: [],
        noGroupRegOnly: false,
        favoritesOnly: false,
      });
      return;
    }
    if (key === 'public' || key === 'private') {
      onUpdateFilters({
        ...filters,
        facilityCategory: key,
        purposes: [],
        favoritesOnly: false,
      });
      return;
    }
    if (key === 'no_reg') {
      onUpdateFilters({
        ...filters,
        facilityCategory: 'all',
        purposes: [],
        noGroupRegOnly: true,
        favoritesOnly: false,
      });
      return;
    }
    if (key === 'favorites') {
      onUpdateFilters({
        ...filters,
        facilityCategory: 'all',
        purposes: [],
        favoritesOnly: true,
      });
      return;
    }
    onUpdateFilters({
      ...filters,
      facilityCategory: 'all',
      purposes: [key],
      favoritesOnly: false,
    });
  };

  const togglePurpose = (purpose: PurposeType) => {
    const next = filters.purposes.includes(purpose)
      ? filters.purposes.filter((p) => p !== purpose)
      : [...filters.purposes, purpose];
    onUpdateFilters({ ...filters, purposes: next });
  };

  const toggleEquipment = (key: EquipmentKey) => {
    const next = filters.equipment.includes(key)
      ? filters.equipment.filter((k) => k !== key)
      : [...filters.equipment, key];
    onUpdateFilters({ ...filters, equipment: next });
  };

  const toggleFloor = (floor: FloorCategory) => {
    const next = filters.floorCategories.includes(floor)
      ? filters.floorCategories.filter((f) => f !== floor)
      : [...filters.floorCategories, floor];
    onUpdateFilters({ ...filters, floorCategories: next });
  };

  const toggleSoundproof = (tier: SoundproofTier) => {
    const next = filters.soundproofTiers.includes(tier)
      ? filters.soundproofTiers.filter((s) => s !== tier)
      : [...filters.soundproofTiers, tier];
    onUpdateFilters({ ...filters, soundproofTiers: next });
  };

  const resetAllFilters = () => {
    onUpdateFilters({ ...DEFAULT_FILTERS, sort: filters.sort });
  };

  const setCategory = (facilityCategory: FacilityCategory | 'all') => {
    onUpdateFilters({ ...filters, facilityCategory });
  };

  const handleSavePreset = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    const newPreset: SavedSearchPreset = {
      id: `preset-${Date.now()}`,
      name: trimmed,
      filters: { ...filters },
    };
    setSavedPresets((prev) => [newPreset, ...prev].slice(0, 5));
    setPresetName('');
    setPresetFormOpen(false);
  };

  const handleDeletePreset = (id: string) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="bg-[#F6F8FA] min-h-full">
      {/* 1. Instabase Breadcrumb + Compact Sky-Blue Search Bar */}
      <div className="bg-white border-b border-[#E5E9EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <nav
            aria-label="パンくずリスト"
            className="flex items-center gap-1.5 text-xs text-[#5A6472] overflow-x-auto whitespace-nowrap"
          >
            <a href="#/" className="hover:text-[#0077AD] hover:underline">
              トップ
            </a>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#98A4B3]" aria-hidden="true" />
            <button
              type="button"
              onClick={resetAllFilters}
              className="hover:text-[#0077AD] hover:underline cursor-pointer"
            >
              大阪市内のスペース一覧
            </button>
            {breadcrumbLeafText && (
              <>
                <ChevronRight
                  className="w-3.5 h-3.5 shrink-0 text-[#98A4B3]"
                  aria-hidden="true"
                />
                <span className="font-semibold text-[#1E2530]">
                  {breadcrumbLeafText}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Instabase Light Sky Search Bar Strip */}
      <section className="bg-[#EBF7FD] border-b border-[#DCE6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="bg-white border border-[#DCE6F0] rounded-xl p-1.5 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-1.5 items-stretch">
            {/* Keyword */}
            <div className="lg:col-span-5 relative flex items-center px-3 py-1.5 rounded-lg hover:bg-[#F5FAFD] border-b sm:border-b-0 sm:border-r border-[#EEF2F6]">
              <Search
                className="w-4 h-4 text-[#0077AD] shrink-0 mr-2.5"
                aria-hidden="true"
              />
              <label htmlFor="search-keyword-bar" className="sr-only">
                場所（エリア・駅名・施設名）
              </label>
              <input
                id="search-keyword-bar"
                type="text"
                value={filters.keyword}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, keyword: e.target.value })
                }
                placeholder="場所・駅名・施設名（例：梅田、なんば）"
                className="w-full text-sm font-semibold bg-transparent text-[#1E2530] placeholder:text-[#7B8694] placeholder:font-normal focus:outline-none pr-6"
              />
              {filters.keyword && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, keyword: '' })}
                  aria-label="キーワードをクリア"
                  className="p-1 rounded-full text-[#5A6472] hover:text-[#1E2530] hover:bg-[#F6F8FA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Quick Purpose */}
            <div className="lg:col-span-3 px-3 py-1.5 rounded-lg hover:bg-[#F5FAFD] border-b sm:border-b-0 lg:border-r border-[#EEF2F6]">
              <label
                htmlFor="search-bar-purpose"
                className="block text-[10px] font-bold text-[#0077AD]"
              >
                利用目的
              </label>
              <select
                id="search-bar-purpose"
                value={filters.purposes.length === 1 ? filters.purposes[0] : ''}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    purposes: e.target.value ? [e.target.value as PurposeType] : [],
                  })
                }
                className="w-full text-xs sm:text-sm font-semibold bg-transparent text-[#1E2530] focus:outline-none cursor-pointer"
              >
                <option value="">
                  {filters.purposes.length > 1
                    ? `${filters.purposes.length}件選択中`
                    : 'すべての用途'}
                </option>
                {ALL_PURPOSES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Capacity */}
            <div className="lg:col-span-2 px-3 py-1.5 rounded-lg hover:bg-[#F5FAFD] border-b sm:border-b-0 sm:border-r border-[#EEF2F6]">
              <label
                htmlFor="search-bar-capacity"
                className="block text-[10px] font-bold text-[#0077AD]"
              >
                人数
              </label>
              <select
                id="search-bar-capacity"
                value={filters.minCapacity ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    minCapacity: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full text-xs sm:text-sm font-semibold bg-transparent text-[#1E2530] focus:outline-none cursor-pointer"
              >
                <option value="">指定なし</option>
                <option value="3">〜3名</option>
                <option value="5">5名以上</option>
                <option value="10">10名以上</option>
                <option value="20">20名以上</option>
                <option value="35">35名以上</option>
              </select>
            </div>

            {/* Quick Budget */}
            <div className="lg:col-span-2 px-3 py-1.5 rounded-lg hover:bg-[#F5FAFD]">
              <label
                htmlFor="search-bar-budget"
                className="block text-[10px] font-bold text-[#0077AD]"
              >
                予算（1時間）
              </label>
              <select
                id="search-bar-budget"
                value={filters.maxBudget ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    maxBudget: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full text-xs sm:text-sm font-semibold bg-transparent text-[#1E2530] focus:outline-none cursor-pointer"
              >
                <option value="">上限なし</option>
                <option value="1000">¥1,000以下</option>
                <option value="1500">¥1,500以下</option>
                <option value="2500">¥2,500以下</option>
                <option value="3500">¥3,500以下</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Instabase Icon Category Strip */}
      <CategoryStrip
        activeKey={activeCategoryKey}
        onSelectCategory={handleCategorySelect}
      />

      {/* 3. Main Instabase Directory Layout: Left Sidebar + Right Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div
          className={`flex flex-col ${
            viewMode === 'list' ? 'lg:flex-row' : ''
          } gap-6 items-start`}
        >
          {/* Left Filter Sidebar (visible on lg+ in list mode) */}
          {viewMode === 'list' && (
            <div className="hidden lg:block w-[272px] shrink-0">
              <SearchFilterSidebar
                filters={filters}
                totalCount={allRooms.length}
                publicCount={publicCount}
                privateCount={privateCount}
                favoriteCount={favoriteIds.length}
                activeFilterCount={activeCount}
                onUpdateFilters={onUpdateFilters}
                onResetFilters={resetAllFilters}
                onOpenMapView={() => setViewMode('split')}
              />
            </div>
          )}

          {/* Right Results Column */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* Results Header Bar: Heading + Count + View Toggle + Sort */}
            <div className="bg-white border border-[#E5E9EF] rounded-xl px-4 py-3.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#1E2530] leading-snug">
                  {activeHeadingText}
                </h1>
                <p className="text-xs text-[#5A6472] mt-0.5 tabular-nums">
                  検索結果{' '}
                  <span className="text-sm font-extrabold text-[#0077AD]">
                    {filteredRooms.length}
                  </span>{' '}
                  件（全 {allRooms.length} 室中）
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {/* Mobile / Non-Sidebar Filter Modal Trigger */}
                <button
                  type="button"
                  onClick={() => setFilterModalOpen(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                    viewMode === 'list' ? 'lg:hidden' : ''
                  } bg-white border-[#C8D1DC] hover:border-[#0077AD] text-[#1E2530]`}
                >
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 text-[#0077AD]"
                    aria-hidden="true"
                  />
                  <span>絞り込み</span>
                  {activeCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#0077AD] text-white text-[10px] font-bold tabular-nums">
                      {activeCount}
                    </span>
                  )}
                </button>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="sort-select"
                    className="text-xs font-semibold text-[#5A6472] whitespace-nowrap"
                  >
                    並び替え：
                  </label>
                  <select
                    id="sort-select"
                    value={filters.sort}
                    onChange={(e) =>
                      onUpdateFilters({
                        ...filters,
                        sort: e.target.value as SortOption,
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-bold bg-white border border-[#C8D1DC] rounded-lg text-[#1E2530] focus:outline-none focus:border-[#0077AD] cursor-pointer"
                  >
                    <option value="recommended">おすすめ順</option>
                    <option value="price_asc">料金が安い順</option>
                    <option value="area_desc">広い順</option>
                    <option value="capacity_desc">定員が多い順</option>
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div
                  role="group"
                  aria-label="表示形式の切り替え"
                  className="inline-flex items-center gap-0.5 p-0.5 bg-[#F2F5F8] border border-[#DCE3EC] rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-pressed={viewMode === 'list'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-[#0077AD] shadow-2xs'
                        : 'text-[#5A6472] hover:text-[#1E2530]'
                    }`}
                  >
                    <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>一覧</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('split')}
                    aria-pressed={viewMode === 'split'}
                    className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'split'
                        ? 'bg-white text-[#0077AD] shadow-2xs'
                        : 'text-[#5A6472] hover:text-[#1E2530]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>地図＋一覧</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('map')}
                    aria-pressed={viewMode === 'map'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'map'
                        ? 'bg-white text-[#0077AD] shadow-2xs'
                        : 'text-[#5A6472] hover:text-[#1E2530]'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>地図</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters, Save Preset & Saved Presets */}
            {(activeCount > 0 || savedPresets.length > 0 || presetFormOpen) && (
              <div className="space-y-2.5">
                {activeCount > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {filters.facilityCategory !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setCategory('all')}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>
                          種別:{' '}
                          {filters.facilityCategory === 'public'
                            ? '公共施設'
                            : '民間スタジオ'}
                        </span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.favoritesOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, favoritesOnly: false })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-[#E8F6FC] hover:bg-[#D6EFFB] border border-[#9FDDF6] text-[#1E2530] font-semibold rounded-full cursor-pointer"
                      >
                        <span>お気に入りのみ</span>
                        <X className="w-3 h-3 text-[#0077AD]" aria-hidden="true" />
                      </button>
                    )}
                    {filters.keyword && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, keyword: '' })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>キーワード: {filters.keyword}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.purposes.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePurpose(p)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-[#0077AD] hover:bg-[#005D87] text-white font-semibold rounded-full cursor-pointer"
                      >
                        <span>用途: {p}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ))}
                    {filters.equipment.map((eq) => (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => toggleEquipment(eq)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-[#0077AD] hover:bg-[#005D87] text-white font-semibold rounded-full cursor-pointer"
                      >
                        <span>{EQUIPMENT_LABELS[eq]}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ))}
                    {filters.floorCategories.map((fl) => (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => toggleFloor(fl)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>床材: {FLOOR_CATEGORY_LABELS[fl]}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ))}
                    {filters.soundproofTiers.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleSoundproof(st)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>防音: {SOUNDPROOF_TIER_LABELS[st]}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ))}
                    {filters.maxBudget !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, maxBudget: null })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>¥{filters.maxBudget.toLocaleString()}以下</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.minCapacity !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, minCapacity: null })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>
                          {filters.minCapacity === 3
                            ? '〜3名'
                            : `${filters.minCapacity}名以上`}
                        </span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.minAreaSqm !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, minAreaSqm: null })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>{filters.minAreaSqm}㎡以上</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.outsideWardOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, outsideWardOnly: false })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>区外利用可</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.individualOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, individualOnly: false })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>個人利用可</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {filters.noGroupRegOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ ...filters, noGroupRegOnly: false })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] text-[#1E2530] font-medium rounded-full cursor-pointer"
                      >
                        <span>団体登録不要</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}

                    {!presetFormOpen && (
                      <button
                        type="button"
                        onClick={() => setPresetFormOpen(true)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-[#0077AD] bg-[#EBF7FD] hover:bg-[#D6EFFB] rounded-full transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>この条件を保存</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#5A6472] hover:text-[#1E2530] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>すべてクリア</span>
                    </button>
                  </div>
                )}

                {presetFormOpen && (
                  <form
                    onSubmit={handleSavePreset}
                    className="flex flex-wrap items-center gap-2 p-3 bg-white border border-[#E5E9EF] rounded-xl shadow-xs"
                  >
                    <label htmlFor="preset-name-input" className="sr-only">
                      保存する検索条件の名前
                    </label>
                    <input
                      id="preset-name-input"
                      type="text"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      placeholder="例：月曜ダンス用・梅田バンド練習"
                      maxLength={30}
                      className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#F6F8FA]/60 border border-[#C8D1DC] rounded-lg text-[#161616] focus:outline-none focus:border-[#0077AD]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-lg cursor-pointer"
                    >
                      保存する
                    </button>
                    <button
                      type="button"
                      onClick={() => setPresetFormOpen(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#5A6472] hover:bg-[#F6F8FA] rounded-lg cursor-pointer"
                    >
                      キャンセル
                    </button>
                  </form>
                )}

                {savedPresets.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-[#5A6472] font-semibold">
                      <Bookmark
                        className="w-3.5 h-3.5 text-[#0077AD]"
                        aria-hidden="true"
                      />
                      <span>保存済み条件：</span>
                    </span>
                    {savedPresets.map((preset) => (
                      <div
                        key={preset.id}
                        className="inline-flex items-center bg-white border border-[#C8D1DC] rounded-full overflow-hidden shadow-2xs"
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateFilters(preset.filters)}
                          className="px-3 py-1 text-[#1E2530] hover:bg-[#E8F6FC] font-semibold cursor-pointer"
                        >
                          {preset.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(preset.id)}
                          aria-label={`保存済み条件「${preset.name}」を削除`}
                          className="px-2 py-1 text-[#5A6472] hover:text-[#E70866] border-l border-[#E5E9EF] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Empty State or Instabase List / Split / Map View */}
            {filteredRooms.length === 0 ? (
              <div
                data-testid="empty-results"
                className="bg-white border border-[#E5E9EF] rounded-xl p-10 text-center space-y-4 shadow-2xs"
              >
                <p className="text-base font-bold text-[#1E2530]">
                  指定された条件に一致する部屋が見つかりませんでした
                </p>
                <p className="text-sm text-[#5A6472] max-w-md mx-auto leading-relaxed">
                  予算の上限や広さ、必須設備の条件を少し緩めるか、すべての条件をリセットして再度お試しください。
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>条件をすべてクリアする</span>
                </button>
              </div>
            ) : viewMode === 'list' ? (
              <div data-testid="search-results-grid" className="space-y-4">
                {filteredRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    variant="horizontal"
                    onSelectRoom={onSelectRoom}
                    isCompared={compareIds.includes(room.id)}
                    canAddCompare={compareIds.length < 3}
                    onToggleCompare={onToggleCompare}
                    isFavorite={favoriteIds.includes(room.id)}
                    onToggleFavorite={onToggleFavorite}
                    isMapSelected={
                      selectedFacilityKey ===
                      getFacilityKey(room.facilityName, room.address)
                    }
                    onLocateOnMap={handleLocateOnMap}
                  />
                ))}
              </div>
            ) : viewMode === 'split' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div
                  data-testid="search-results-grid"
                  className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
                >
                  {filteredRooms.map((room) => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      variant="vertical"
                      onSelectRoom={onSelectRoom}
                      isCompared={compareIds.includes(room.id)}
                      canAddCompare={compareIds.length < 3}
                      onToggleCompare={onToggleCompare}
                      isFavorite={favoriteIds.includes(room.id)}
                      onToggleFavorite={onToggleFavorite}
                      isMapSelected={
                        selectedFacilityKey ===
                        getFacilityKey(room.facilityName, room.address)
                      }
                      onLocateOnMap={handleLocateOnMap}
                    />
                  ))}
                </div>

                <div
                  ref={mapContainerRef}
                  className="lg:col-span-5 lg:sticky lg:top-24"
                >
                  <FacilitySearchMap
                    filteredRooms={filteredRooms}
                    selectedFacilityKey={selectedFacilityKey}
                    onSelectFacilityKey={setSelectedFacilityKey}
                    onSelectRoom={onSelectRoom}
                    quotaExceeded={quotaExceeded}
                    splitSidebarLayout
                  />
                </div>
              </div>
            ) : (
              <div ref={mapContainerRef}>
                <FacilitySearchMap
                  filteredRooms={filteredRooms}
                  selectedFacilityKey={selectedFacilityKey}
                  onSelectFacilityKey={setSelectedFacilityKey}
                  onSelectRoom={onSelectRoom}
                  quotaExceeded={quotaExceeded}
                  expandedHeight
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Floating Map/List Toggle Pill (appears once scrolled) */}
      {filteredRooms.length > 0 && viewMode !== 'split' && showFloatingMap && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-30 lg:hidden transition-all duration-200 ${
            hasCompareBar ? 'bottom-18' : 'bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1E2530] hover:bg-[#0077AD] text-white text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(5,32,60,0.28)] transition-all cursor-pointer whitespace-nowrap"
          >
            {viewMode === 'list' ? (
              <>
                <span>地図を表示</span>
                <MapIcon className="w-4 h-4" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>一覧を表示</span>
                <LayoutList className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Detailed Filters Modal (Mobile / Split / Map view) */}
      <dialog
        ref={filterDialogRef}
        onClose={() => setFilterModalOpen(false)}
        aria-labelledby="filters-modal-title"
        className="m-auto max-w-2xl w-[calc(100%-1.5rem)] max-h-[88vh] rounded-2xl border border-[#E5E9EF] bg-white p-0 shadow-2xl backdrop:bg-[#1E2530]/60"
      >
        {filterModalOpen && (
          <div className="flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 border-b border-[#E5E9EF] flex items-center justify-between gap-4 shrink-0">
              <button
                type="button"
                aria-label="フィルターを閉じる"
                onClick={() => setFilterModalOpen(false)}
                className="p-2 -ml-2 rounded-full text-[#1E2530] hover:bg-[#F6F8FA] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
              <h2
                id="filters-modal-title"
                className="text-base font-bold text-[#1E2530]"
              >
                詳細フィルター
              </h2>
              <span className="w-8" aria-hidden="true" />
            </div>

            <div className="overflow-y-auto p-6 space-y-6 flex-1">
              <fieldset className="space-y-3">
                <legend className="text-sm font-bold text-[#1E2530]">
                  利用目的（複数選択可）
                </legend>
                <div className="flex flex-wrap gap-2">
                  {ALL_PURPOSES.map((purpose) => {
                    const checked = filters.purposes.includes(purpose);
                    return (
                      <button
                        key={purpose}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => togglePurpose(purpose)}
                        className={`px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#0077AD] border-[#0077AD] text-white'
                            : 'bg-white border-[#C8D1DC] text-[#1E2530] hover:border-[#0077AD]'
                        }`}
                      >
                        {purpose}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="pt-5 border-t border-[#E5E9EF] space-y-3">
                <legend className="text-sm font-bold text-[#1E2530]">
                  必須設備・音出し条件
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ALL_EQUIPMENT_KEYS.map((key) => {
                    const checked = filters.equipment.includes(key);
                    return (
                      <label
                        key={key}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                            : 'border-[#E5E9EF] hover:border-[#0077AD]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEquipment(key)}
                          className="w-4 h-4 accent-[#0077AD] rounded"
                        />
                        <span>{EQUIPMENT_LABELS[key]}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="pt-5 border-t border-[#E5E9EF] space-y-3">
                <legend className="text-sm font-bold text-[#1E2530]">
                  床材の種類
                </legend>
                <div className="flex flex-wrap gap-2">
                  {ALL_FLOOR_CATEGORIES.map((floor) => {
                    const checked = filters.floorCategories.includes(floor);
                    return (
                      <button
                        key={floor}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleFloor(floor)}
                        className={`px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#0077AD] border-[#0077AD] text-white'
                            : 'bg-white border-[#C8D1DC] text-[#1E2530] hover:border-[#0077AD]'
                        }`}
                      >
                        {FLOOR_CATEGORY_LABELS[floor]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="pt-5 border-t border-[#E5E9EF] space-y-3">
                <legend className="text-sm font-bold text-[#1E2530]">
                  防音レベル
                </legend>
                <div className="space-y-2">
                  {ALL_SOUNDPROOF_TIERS.map((tier) => {
                    const checked = filters.soundproofTiers.includes(tier);
                    return (
                      <label
                        key={tier}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                            : 'border-[#E5E9EF] hover:border-[#0077AD]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSoundproof(tier)}
                          className="w-4 h-4 accent-[#0077AD] rounded"
                        />
                        <span>{SOUNDPROOF_TIER_LABELS[tier]}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pt-5 border-t border-[#E5E9EF] grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="modal-budget"
                    className="block text-xs font-bold text-[#1E2530] mb-1.5"
                  >
                    予算上限 / 1時間
                  </label>
                  <select
                    id="modal-budget"
                    value={filters.maxBudget ?? ''}
                    onChange={(e) =>
                      onUpdateFilters({
                        ...filters,
                        maxBudget: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8D1DC] rounded-xl text-[#161616] focus:outline-none focus:border-[#0077AD]"
                  >
                    <option value="">指定なし</option>
                    <option value="800">800円以下 / 時間</option>
                    <option value="1000">1,000円以下 / 時間</option>
                    <option value="1500">1,500円以下 / 時間</option>
                    <option value="2500">2,500円以下 / 時間</option>
                    <option value="3500">3,500円以下 / 時間</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-capacity"
                    className="block text-xs font-bold text-[#1E2530] mb-1.5"
                  >
                    利用人数（定員）
                  </label>
                  <select
                    id="modal-capacity"
                    value={filters.minCapacity ?? ''}
                    onChange={(e) =>
                      onUpdateFilters({
                        ...filters,
                        minCapacity: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8D1DC] rounded-xl text-[#161616] focus:outline-none focus:border-[#0077AD]"
                  >
                    <option value="">指定なし</option>
                    <option value="3">〜3名</option>
                    <option value="5">5名以上</option>
                    <option value="10">10名以上</option>
                    <option value="20">20名以上</option>
                    <option value="30">30名以上</option>
                    <option value="50">50名以上</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-area"
                    className="block text-xs font-bold text-[#1E2530] mb-1.5"
                  >
                    広さ（床面積）
                  </label>
                  <select
                    id="modal-area"
                    value={filters.minAreaSqm ?? ''}
                    onChange={(e) =>
                      onUpdateFilters({
                        ...filters,
                        minAreaSqm: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8D1DC] rounded-xl text-[#161616] focus:outline-none focus:border-[#0077AD]"
                  >
                    <option value="">指定なし</option>
                    <option value="30">30㎡以上</option>
                    <option value="60">60㎡以上</option>
                    <option value="90">90㎡以上</option>
                    <option value="120">120㎡以上</option>
                  </select>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5E9EF] space-y-2.5">
                <p className="text-sm font-bold text-[#1E2530]">
                  利用ルール・お気に入り
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                      filters.outsideWardOnly
                        ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                        : 'border-[#E5E9EF] hover:border-[#0077AD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.outsideWardOnly}
                      onChange={(e) =>
                        onUpdateFilters({
                          ...filters,
                          outsideWardOnly: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0077AD] rounded"
                    />
                    <span>区外利用可能のみ</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                      filters.individualOnly
                        ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                        : 'border-[#E5E9EF] hover:border-[#0077AD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.individualOnly}
                      onChange={(e) =>
                        onUpdateFilters({
                          ...filters,
                          individualOnly: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0077AD] rounded"
                    />
                    <span>個人利用可能のみ</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                      filters.noGroupRegOnly
                        ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                        : 'border-[#E5E9EF] hover:border-[#0077AD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.noGroupRegOnly}
                      onChange={(e) =>
                        onUpdateFilters({
                          ...filters,
                          noGroupRegOnly: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0077AD] rounded"
                    />
                    <span>団体登録不要のみ</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm text-[#161616] cursor-pointer transition-colors ${
                      filters.favoritesOnly
                        ? 'border-[#0077AD] bg-[#E8F6FC]/60 font-semibold'
                        : 'border-[#E5E9EF] hover:border-[#0077AD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.favoritesOnly}
                      onChange={(e) =>
                        onUpdateFilters({
                          ...filters,
                          favoritesOnly: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0077AD] rounded"
                    />
                    <span>お気に入りのみ（{favoriteIds.length}）</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E5E9EF] flex items-center justify-between gap-4 shrink-0 bg-white">
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-sm font-bold text-[#0077AD] hover:text-[#005D87] hover:underline cursor-pointer"
              >
                すべてクリア
              </button>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="px-6 py-3 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors cursor-pointer tabular-nums"
              >
                {filteredRooms.length} 件のスペースを表示
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
