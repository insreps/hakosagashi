import {
  Building2,
  Drama,
  Drum,
  Heart,
  Landmark,
  LayoutGrid,
  Mic,
  Music,
  Music2,
  SlidersHorizontal,
  Sun,
  Zap,
} from 'lucide-react';
import { PurposeType } from '../types/facility';

export type CategoryTabKey =
  | 'all'
  | PurposeType
  | 'public'
  | 'private'
  | 'no_reg'
  | 'favorites';

interface CategoryItem {
  key: CategoryTabKey;
  label: string;
  icon: typeof LayoutGrid;
}

const CATEGORY_ITEMS: CategoryItem[] = [
  { key: 'all', label: 'すべて', icon: LayoutGrid },
  { key: 'ダンス', label: 'ダンス', icon: Music },
  { key: 'バンド', label: 'バンド', icon: Drum },
  { key: '吹奏楽・管弦楽', label: '吹奏楽・管弦楽', icon: Music2 },
  { key: 'ピアノ・声楽', label: 'ピアノ・声楽', icon: Mic },
  { key: '演劇', label: '演劇', icon: Drama },
  { key: 'ヨガ', label: 'ヨガ', icon: Sun },
  { key: 'public', label: '公共施設', icon: Landmark },
  { key: 'private', label: '民間スタジオ', icon: Building2 },
  { key: 'no_reg', label: '登録不要', icon: Zap },
  { key: 'favorites', label: 'お気に入り', icon: Heart },
];

interface CategoryStripProps {
  activeKey: CategoryTabKey;
  onSelectCategory: (key: CategoryTabKey) => void;
  activeFilterCount?: number;
  onOpenFilters?: () => void;
  rightSlot?: React.ReactNode;
  variant?: 'compact' | 'showcase';
}

export function CategoryStrip({
  activeKey,
  onSelectCategory,
  activeFilterCount = 0,
  onOpenFilters,
  rightSlot,
  variant = 'compact',
}: CategoryStripProps) {
  if (variant === 'showcase') {
    return (
      <section className="bg-white border-b border-[#E5E9EF] py-9 sm:py-11">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#1E2530] tracking-tight">
                利用目的・種別から探す
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6472] mt-0.5">
                掲載されている練習場所をカテゴリ別に絞り込みできます
              </p>
            </div>
            {onOpenFilters && (
              <button
                type="button"
                onClick={onOpenFilters}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#1E2530] bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] hover:border-[#0077AD] rounded-lg transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
              >
                <SlidersHorizontal
                  className="w-3.5 h-3.5 text-[#0077AD]"
                  aria-hidden="true"
                />
                <span>詳細フィルター</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#0077AD] text-white text-[10px] font-bold tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="施設・利用目的カテゴリー"
            className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2 sm:gap-3"
          >
            {CATEGORY_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(key)}
                  className={`group flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#E8F6FC] border-[#0077AD] text-[#0077AD]'
                      : 'bg-white border-transparent hover:bg-[#F5FAFD] hover:border-[#D6EFFB] text-[#1E2530]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#0077AD] text-white'
                        : 'bg-[#EBF7FD] text-[#0077AD] group-hover:bg-[#D6EFFB]'
                    }`}
                  >
                    <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-[11px] leading-tight text-center whitespace-nowrap ${
                      isActive ? 'font-bold text-[#0077AD]' : 'font-medium text-[#1E2530]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-white border-b border-[#E5E9EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="relative flex-1 min-w-0">
          <div
            role="tablist"
            aria-label="施設・利用目的カテゴリー"
            className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 pr-6"
          >
            {CATEGORY_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(key)}
                  className={`group relative flex flex-col items-center gap-1.5 py-2 px-1 border-b-[2.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#0077AD] text-[#0077AD]'
                      : 'border-transparent text-[#5A6472] hover:text-[#1E2530] hover:border-[#C8D1DC]'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 stroke-[1.75] transition-transform duration-150 group-hover:scale-105 ${
                      isActive
                        ? 'text-[#0077AD]'
                        : 'text-[#5A6472] group-hover:text-[#1E2530]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[11.5px] leading-none ${
                      isActive ? 'font-bold text-[#0077AD]' : 'font-medium'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent"
          />
        </div>

        {(onOpenFilters || rightSlot) && (
          <div className="flex items-center gap-2.5 shrink-0 py-2">
            {onOpenFilters && (
              <button
                type="button"
                onClick={onOpenFilters}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#1E2530] bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] hover:border-[#0077AD] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal
                  className="w-3.5 h-3.5 text-[#0077AD]"
                  aria-hidden="true"
                />
                <span>詳細フィルター</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#0077AD] text-white text-[10px] font-bold tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}
            {rightSlot}
          </div>
        )}
      </div>
    </div>
  );
}
