import { useEffect, useState } from 'react';
import { Map as MapIcon } from 'lucide-react';
import {
  DEFAULT_FILTERS,
  RoomRecord,
  SearchFilters,
} from '../types/facility';
import { CategoryStrip, CategoryTabKey } from './CategoryStrip';
import { SafeRoomImage } from './SafeRoomImage';
import { TopSearchForm } from './TopSearchForm';

interface TopPageProps {
  rooms: RoomRecord[];
  compareIds: string[];
  onSubmitSearch: (filters: SearchFilters) => void;
  onViewAllRooms: () => void;
}

function categoryKeyToFilters(key: CategoryTabKey): SearchFilters {
  switch (key) {
    case 'public':
      return { ...DEFAULT_FILTERS, facilityCategory: 'public' };
    case 'private':
      return { ...DEFAULT_FILTERS, facilityCategory: 'private' };
    case 'no_reg':
      return { ...DEFAULT_FILTERS, noGroupRegOnly: true };
    case 'favorites':
      return { ...DEFAULT_FILTERS, favoritesOnly: true };
    case 'all':
      return DEFAULT_FILTERS;
    default:
      return { ...DEFAULT_FILTERS, purposes: [key] };
  }
}

export function TopPage({
  rooms,
  compareIds,
  onSubmitSearch,
  onViewAllRooms,
}: TopPageProps) {
  const [showFloatingMap, setShowFloatingMap] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingMap(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hasCompareBar = compareIds.length > 0;

  return (
    <div className="bg-[#F6F8FA]">
      {/* 1. Instabase Centered Airy Sky-Blue Dome Hero */}
      <section className="relative bg-gradient-to-b from-[#E1F3FC] via-[#EEF9FE] to-white border-b border-[#E5E9EF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-x-0 -bottom-24 h-44 bg-white rounded-t-[100%] scale-x-125 opacity-80" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-9 sm:pt-11 sm:pb-12 text-center space-y-5">
          <div className="max-w-3xl mx-auto space-y-2">
            <p className="text-xs sm:text-sm font-bold text-[#0077AD]">
              練習場所探しに、もう困らない。
            </p>
            <h1 className="font-display inline-flex items-center justify-center gap-2.5 sm:gap-3 text-3xl sm:text-4xl lg:text-[2.625rem] font-extrabold text-[#0077AD] tracking-tight leading-none">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-8 h-8 sm:w-10 sm:h-10 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M3.5 9.5L12 3.5L20.5 9.5V19.5C20.5 20.0523 20.0523 20.5 19.5 20.5H4.5C3.94772 20.5 3.5 20.0523 3.5 19.5V9.5Z"
                  fill="#FFFFFF"
                  stroke="#0077AD"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 20.5V13.5H15V20.5"
                  stroke="#0077AD"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>HakoSagashi</span>
            </h1>
          </div>

          <TopSearchForm onSubmitSearch={onSubmitSearch} />

          <p className="text-xs sm:text-sm font-medium text-[#5A6472] tabular-nums">
            大阪市内{' '}
            <span className="font-bold text-[#1E2530] text-sm sm:text-base">
              {rooms.length}
            </span>{' '}
            室の公共施設・民間スタジオを横断掲載中
          </p>
        </div>
      </section>

      {/* 2. Instabase Duotone Icon Category Showcase */}
      <CategoryStrip
        variant="showcase"
        activeKey="all"
        onSelectCategory={(key) => onSubmitSearch(categoryKeyToFilters(key))}
        onOpenFilters={onViewAllRooms}
      />

      {/* 3. 「ご利用方法」 3-Step Visual Photo Cards */}
      <section
        id="how-to-use"
        className="bg-[#F6F8FA] py-12 lg:py-16 border-b border-[#E5E9EF]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1E2530] tracking-tight">
              ご利用方法
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6472]">
              初めての方でも簡単にご利用できます
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-xs flex flex-col">
              <div className="bg-[#EBF7FD] p-5 flex items-start gap-3.5 flex-1">
                <span className="font-display text-3xl font-extrabold text-[#0077AD]/35 leading-none tabular-nums shrink-0">
                  01
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0077AD]">
                    スペースを検索する
                  </h3>
                  <p className="text-xs text-[#1E2530] leading-relaxed">
                    駅名や利用目的、壁面鏡やドラムなどの設備条件から、候補となる練習場所を探しましょう。
                  </p>
                </div>
              </div>
              <div className="h-36 overflow-hidden bg-[#F6F8FA]">
                <SafeRoomImage
                  src="/src/assets/images/hero_civic_arts_1795140072242.jpg"
                  alt="大阪の練習スペースを検索するステップ"
                  fallbackTitle="スペースを検索する"
                  className="w-full h-full object-cover"
                />
              </div>
            </article>

            <article className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-xs flex flex-col">
              <div className="bg-[#EBF7FD] p-5 flex items-start gap-3.5 flex-1">
                <span className="font-display text-3xl font-extrabold text-[#0077AD]/35 leading-none tabular-nums shrink-0">
                  02
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0077AD]">
                    割り勘・ルールを比較する
                  </h3>
                  <p className="text-xs text-[#1E2530] leading-relaxed">
                    利用時間・人数ごとの割り勘試算と事前登録・音出し制限を確認し、最大3室を比較できます。
                  </p>
                </div>
              </div>
              <div className="h-36 overflow-hidden bg-[#F6F8FA]">
                <SafeRoomImage
                  src="/src/assets/images/room_dance_mirror_1794981330503.jpg"
                  alt="設備とルールを比較するステップ"
                  fallbackTitle="割り勘・ルールを比較する"
                  className="w-full h-full object-cover"
                />
              </div>
            </article>

            <article className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-xs flex flex-col">
              <div className="bg-[#EBF7FD] p-5 flex items-start gap-3.5 flex-1">
                <span className="font-display text-3xl font-extrabold text-[#0077AD]/35 leading-none tabular-nums shrink-0">
                  03
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0077AD]">
                    公式予約ページで申し込む
                  </h3>
                  <p className="text-xs text-[#1E2530] leading-relaxed">
                    予約解禁日をカレンダーに登録し、公式予約ページへ進んでスムーズに予約を完了しましょう。
                  </p>
                </div>
              </div>
              <div className="h-36 overflow-hidden bg-[#F6F8FA]">
                <SafeRoomImage
                  src="/src/assets/images/room_piano_hall_1794981332300.jpg"
                  alt="公式窓口から予約するステップ"
                  fallbackTitle="公式予約ページで申し込む"
                  className="w-full h-full object-cover"
                />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6. 「HakoSagashiが選ばれる理由」 4-Column Duotone Illustration Grid */}
      <section id="features" className="bg-white py-12 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1E2530] tracking-tight">
              HakoSagashiが選ばれる理由
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6472]">
              検索からルール確認まで、どの練習場所も迷わず比較できます
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3 text-center sm:text-left">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="w-16 h-16 mx-auto sm:mx-0"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="28" fill="#EBF7FD" />
                <rect
                  x="16"
                  y="18"
                  width="32"
                  height="28"
                  rx="4"
                  fill="#FFFFFF"
                  stroke="#0077AD"
                  strokeWidth="2.2"
                />
                <path
                  d="M22 27H42M22 33H36M22 39H31"
                  stroke="#0077AD"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="44" cy="40" r="7" fill="#D6EFFB" stroke="#0077AD" strokeWidth="2.2" />
                <path d="M41.5 40L43.2 41.7L46.8 38.2" stroke="#0077AD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h3 className="text-sm font-bold text-[#1E2530]">
                部屋単位の設備を横断検索
              </h3>
              <p className="text-xs text-[#5A6472] leading-relaxed">
                壁面鏡・レッスンバー・床材・ピアノやドラム可否まで、施設ごとではなく部屋単位で比較できます。
              </p>
            </div>

            <div className="space-y-3 text-center sm:text-left">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="w-16 h-16 mx-auto sm:mx-0"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="28" fill="#EBF7FD" />
                <path
                  d="M32 15L46 21V32C46 40.5 39.8 47.6 32 50C24.2 47.6 18 40.5 18 32V21L32 15Z"
                  fill="#FFFFFF"
                  stroke="#0077AD"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M27 32L30.5 35.5L38 27.5"
                  stroke="#0077AD"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h3 className="text-sm font-bold text-[#1E2530]">
                事前登録・制限ルールを明記
              </h3>
              <p className="text-xs text-[#5A6472] leading-relaxed">
                団体登録不要のスタジオか、窓口手続きや抽選受付が必要か、予約前の見落としやすい条件を整理しています。
              </p>
            </div>

            <div className="space-y-3 text-center sm:text-left">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="w-16 h-16 mx-auto sm:mx-0"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="28" fill="#EBF7FD" />
                <circle cx="28" cy="30" r="11" fill="#FFFFFF" stroke="#0077AD" strokeWidth="2.2" />
                <circle cx="40" cy="38" r="9" fill="#D6EFFB" stroke="#0077AD" strokeWidth="2.2" />
                <path
                  d="M24.5 27.5L28 31.5L31.5 27.5M28 31.5V35.5M25.5 32.5H30.5"
                  stroke="#0077AD"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h3 className="text-sm font-bold text-[#1E2530]">
                公共 × 民間を割り勘で比較
              </h3>
              <p className="text-xs text-[#5A6472] leading-relaxed">
                低コストな区民センターと設備充実の民間スタジオを、1時間単価と人数割り勘額で並べて比べられます。
              </p>
            </div>

            <div className="space-y-3 text-center sm:text-left">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="w-16 h-16 mx-auto sm:mx-0"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="28" fill="#EBF7FD" />
                <rect
                  x="17"
                  y="20"
                  width="30"
                  height="26"
                  rx="4"
                  fill="#FFFFFF"
                  stroke="#0077AD"
                  strokeWidth="2.2"
                />
                <path
                  d="M17 28H47M25 16V22M39 16V22"
                  stroke="#0077AD"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <rect x="23" y="33" width="6" height="6" rx="1.5" fill="#D6EFFB" />
                <rect x="33" y="33" width="8" height="6" rx="1.5" fill="#0077AD" />
              </svg>
              <h3 className="text-sm font-bold text-[#1E2530]">
                予約解禁日のリマインド対応
              </h3>
              <p className="text-xs text-[#5A6472] leading-relaxed">
                抽選・窓口申込の開始日を自動計算してカレンダー登録（.ics）でき、公式予約サイトへすぐ移動できます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Map Pill (appears once scrolled past top hero) */}
      {showFloatingMap && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-30 transition-all duration-200 ${
            hasCompareBar ? 'hidden md:block bottom-18' : 'bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={onViewAllRooms}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1E2530] hover:bg-[#0077AD] text-white text-xs sm:text-sm font-bold shadow-[0_6px_20px_rgba(30,37,48,0.28)] hover:scale-[1.02] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>地図を表示</span>
            <MapIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
