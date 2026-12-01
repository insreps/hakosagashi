import { MapPin, RotateCcw } from 'lucide-react';
import {
  ALL_EQUIPMENT_KEYS,
  ALL_FLOOR_CATEGORIES,
  ALL_PURPOSES,
  ALL_SOUNDPROOF_TIERS,
  EQUIPMENT_LABELS,
  EquipmentKey,
  FacilityCategory,
  FLOOR_CATEGORY_LABELS,
  FloorCategory,
  PurposeType,
  SearchFilters,
  SOUNDPROOF_TIER_LABELS,
  SoundproofTier,
} from '../types/facility';

interface SearchFilterSidebarProps {
  filters: SearchFilters;
  totalCount: number;
  publicCount: number;
  privateCount: number;
  favoriteCount: number;
  activeFilterCount: number;
  onUpdateFilters: (next: SearchFilters) => void;
  onResetFilters: () => void;
  onOpenMapView: () => void;
}

export function SearchFilterSidebar({
  filters,
  totalCount,
  publicCount,
  privateCount,
  favoriteCount,
  activeFilterCount,
  onUpdateFilters,
  onResetFilters,
  onOpenMapView,
}: SearchFilterSidebarProps) {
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

  const setCategory = (facilityCategory: FacilityCategory | 'all') => {
    onUpdateFilters({ ...filters, facilityCategory });
  };

  return (
    <aside
      aria-label="検索条件の絞り込み"
      className="space-y-4"
    >
      {/* Instabase Map Promo Card */}
      <div className="bg-white border border-[#E5E9EF] rounded-xl p-4 shadow-2xs space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#1E2530]">
          <MapPin className="w-4 h-4 text-[#0077AD]" aria-hidden="true" />
          <span>地図・最寄り駅から探す</span>
        </div>
        <p className="text-[11.5px] text-[#5A6472] leading-relaxed">
          施設の位置や沿線ごとの料金相場をマップ上で一覧できます。
        </p>
        <button
          type="button"
          onClick={onOpenMapView}
          className="w-full py-2 px-3 rounded-lg bg-[#EBF7FD] hover:bg-[#D6EFFB] border border-[#BFE6F9] text-xs font-bold text-[#0077AD] transition-colors cursor-pointer"
        >
          地図で場所を確認する
        </button>
      </div>

      {/* Instabase White Filter Card */}
      <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-2xs divide-y divide-[#EEF2F6]">
        {/* Header */}
        <div className="px-4 py-3.5 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E2530]">条件で絞り込む</h2>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0077AD] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>リセット</span>
            </button>
          )}
        </div>

        {/* Facility Category */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">施設種別</legend>
          <div className="space-y-1.5 text-xs">
            {(
              [
                { value: 'all', label: `すべて（${totalCount}）` },
                { value: 'public', label: `公共施設（${publicCount}）` },
                { value: 'private', label: `民間スタジオ（${privateCount}）` },
              ] as const
            ).map((option) => {
              const checked = filters.facilityCategory === option.value;
              return (
                <label
                  key={option.value}
                  className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]"
                >
                  <input
                    type="radio"
                    name="sidebar-facility-category"
                    checked={checked}
                    onChange={() => setCategory(option.value)}
                    className="w-4 h-4 accent-[#0077AD] cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#0077AD]' : ''}>
                    {option.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Purpose */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">利用目的</legend>
          <div className="space-y-1.5 text-xs">
            {ALL_PURPOSES.map((purpose) => {
              const checked = filters.purposes.includes(purpose);
              return (
                <label
                  key={purpose}
                  className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePurpose(purpose)}
                    className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#0077AD]' : ''}>
                    {purpose}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Budget / Capacity / Area */}
        <div className="p-4 space-y-3.5">
          <div>
            <label
              htmlFor="sidebar-budget"
              className="block text-xs font-bold text-[#1E2530] mb-1.5"
            >
              予算上限（1時間）
            </label>
            <select
              id="sidebar-budget"
              value={filters.maxBudget ?? ''}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  maxBudget: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#C8D1DC] rounded-lg text-[#1E2530] focus:outline-none focus:border-[#0077AD] cursor-pointer"
            >
              <option value="">指定なし</option>
              <option value="800">¥800以下 / 時間</option>
              <option value="1000">¥1,000以下 / 時間</option>
              <option value="1500">¥1,500以下 / 時間</option>
              <option value="2500">¥2,500以下 / 時間</option>
              <option value="3500">¥3,500以下 / 時間</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sidebar-capacity"
              className="block text-xs font-bold text-[#1E2530] mb-1.5"
            >
              利用人数（定員）
            </label>
            <select
              id="sidebar-capacity"
              value={filters.minCapacity ?? ''}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  minCapacity: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#C8D1DC] rounded-lg text-[#1E2530] focus:outline-none focus:border-[#0077AD] cursor-pointer"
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
              htmlFor="sidebar-area"
              className="block text-xs font-bold text-[#1E2530] mb-1.5"
            >
              広さ（床面積）
            </label>
            <select
              id="sidebar-area"
              value={filters.minAreaSqm ?? ''}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  minAreaSqm: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#C8D1DC] rounded-lg text-[#1E2530] focus:outline-none focus:border-[#0077AD] cursor-pointer"
            >
              <option value="">指定なし</option>
              <option value="30">30㎡以上</option>
              <option value="60">60㎡以上</option>
              <option value="90">90㎡以上</option>
              <option value="120">120㎡以上</option>
            </select>
          </div>
        </div>

        {/* Equipment */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">必須設備・音出し</legend>
          <div className="space-y-1.5 text-xs">
            {ALL_EQUIPMENT_KEYS.map((key) => {
              const checked = filters.equipment.includes(key);
              return (
                <label
                  key={key}
                  className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEquipment(key)}
                    className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#0077AD]' : ''}>
                    {EQUIPMENT_LABELS[key]}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Floor Material */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">床材</legend>
          <div className="space-y-1.5 text-xs">
            {ALL_FLOOR_CATEGORIES.map((floor) => {
              const checked = filters.floorCategories.includes(floor);
              return (
                <label
                  key={floor}
                  className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFloor(floor)}
                    className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#0077AD]' : ''}>
                    {FLOOR_CATEGORY_LABELS[floor]}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Soundproofing */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">防音レベル</legend>
          <div className="space-y-1.5 text-xs">
            {ALL_SOUNDPROOF_TIERS.map((tier) => {
              const checked = filters.soundproofTiers.includes(tier);
              return (
                <label
                  key={tier}
                  className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSoundproof(tier)}
                    className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#0077AD]' : ''}>
                    {SOUNDPROOF_TIER_LABELS[tier]}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Usage Rules */}
        <fieldset className="p-4 space-y-2.5">
          <legend className="text-xs font-bold text-[#1E2530]">利用ルール・お気に入り</legend>
          <div className="space-y-1.5 text-xs">
            <label className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]">
              <input
                type="checkbox"
                checked={filters.noGroupRegOnly}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    noGroupRegOnly: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
              />
              <span className={filters.noGroupRegOnly ? 'font-bold text-[#0077AD]' : ''}>
                団体登録不要のみ
              </span>
            </label>
            <label className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]">
              <input
                type="checkbox"
                checked={filters.individualOnly}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    individualOnly: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
              />
              <span className={filters.individualOnly ? 'font-bold text-[#0077AD]' : ''}>
                個人利用可能のみ
              </span>
            </label>
            <label className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]">
              <input
                type="checkbox"
                checked={filters.outsideWardOnly}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    outsideWardOnly: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
              />
              <span className={filters.outsideWardOnly ? 'font-bold text-[#0077AD]' : ''}>
                区外利用可能のみ
              </span>
            </label>
            <label className="flex items-center gap-2.5 py-1 text-[#1E2530] cursor-pointer hover:text-[#0077AD]">
              <input
                type="checkbox"
                checked={filters.favoritesOnly}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    favoritesOnly: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#0077AD] rounded cursor-pointer"
              />
              <span className={filters.favoritesOnly ? 'font-bold text-[#0077AD]' : ''}>
                お気に入りのみ（{favoriteCount}）
              </span>
            </label>
          </div>
        </fieldset>
      </div>
    </aside>
  );
}
