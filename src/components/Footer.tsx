import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ALL_PURPOSES, DEFAULT_FILTERS, SearchFilters } from '../types/facility';

interface FooterProps {
  hasCompareBar?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateSearch: (filters?: SearchFilters) => void;
}

const FOOTER_AREAS = ['梅田', 'なんば', '心斎橋', '天王寺', '新大阪', '旭区'];

export function Footer({
  hasCompareBar = false,
  onNavigateHome,
  onNavigateSearch,
}: FooterProps) {
  const [policyOpen, setPolicyOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (policyOpen && !dialog.open) {
      dialog.showModal();
    } else if (!policyOpen && dialog.open) {
      dialog.close();
    }
  }, [policyOpen]);

  return (
    <footer
      className={`bg-[#F2F5F8] text-[#1E2530] border-t border-[#E5E9EF] ${
        hasCompareBar ? 'pb-16' : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Instabase Directory Rows */}
        <div className="space-y-6 pb-8 border-b border-[#DCE3EC]">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#1E2530]">
              利用目的から探す
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5A6472]">
              {ALL_PURPOSES.map((purpose) => (
                <button
                  key={purpose}
                  type="button"
                  onClick={() =>
                    onNavigateSearch({ ...DEFAULT_FILTERS, purposes: [purpose] })
                  }
                  className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
                >
                  {purpose}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({ ...DEFAULT_FILTERS, facilityCategory: 'public' })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                公共施設
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({ ...DEFAULT_FILTERS, facilityCategory: 'private' })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                民間スタジオ
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#1E2530]">
              人気のエリアから探す
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5A6472]">
              {FOOTER_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() =>
                    onNavigateSearch({ ...DEFAULT_FILTERS, keyword: area })
                  }
                  className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#1E2530]">
              こだわり条件から探す
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5A6472]">
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({ ...DEFAULT_FILTERS, noGroupRegOnly: true })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                団体登録不要・即時予約
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({ ...DEFAULT_FILTERS, maxBudget: 1000 })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                1時間1,000円以下
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({
                    ...DEFAULT_FILTERS,
                    equipment: ['wall_mirror'],
                  })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                壁面鏡あり
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({
                    ...DEFAULT_FILTERS,
                    equipment: ['drums'],
                  })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                ドラム使用可能
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateSearch({
                    ...DEFAULT_FILTERS,
                    equipment: ['piano'],
                  })
                }
                className="hover:text-[#0077AD] hover:underline transition-colors cursor-pointer"
              >
                ピアノ常設スタジオ
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#1E2530]">
              HakoSagashiについて
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5A6472]">
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="hover:text-[#0077AD] hover:underline transition-colors"
              >
                トップページ
              </a>
              <a
                href="#/search"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSearch();
                }}
                className="hover:text-[#0077AD] hover:underline transition-colors"
              >
                施設・部屋を検索
              </a>
              <a
                href="#how-to-use"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('how-to-use');
                }}
                className="hover:text-[#0077AD] hover:underline transition-colors"
              >
                ご利用方法
              </a>
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('features');
                }}
                className="hover:text-[#0077AD] hover:underline transition-colors"
              >
                選ばれる理由
              </a>
              <button
                type="button"
                onClick={() => setPolicyOpen(true)}
                className="hover:text-[#0077AD] hover:underline transition-colors text-left cursor-pointer"
              >
                掲載基準・データ出典について
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-[#5A6472]">
          <div className="space-y-1.5 leading-relaxed">
            <p>
              ※ 掲載している施設・部屋情報は各施設の公式サイト等の公開情報をもとに整理しています。最新の空き状況・料金改定・利用規約は各施設の公式サイトをご確認ください。
            </p>
            <p>
              ※ 地図および周辺駅機能には Google Maps Platform を利用しており、
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0077AD]"
              >
                Google マップ追加利用規約
              </a>
              および
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0077AD]"
              >
                Google プライバシーポリシー
              </a>
              が適用されます。
            </p>
          </div>
          <p className="whitespace-nowrap shrink-0 font-mono-num text-[11px] text-[#5A6472]">
            © 2026 HakoSagashi
          </p>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setPolicyOpen(false)}
        aria-labelledby="policy-dialog-title"
        className="m-auto max-w-lg w-[calc(100%-2rem)] rounded-2xl border border-[#E5E9EF] bg-white p-6 shadow-2xl backdrop:bg-[#1E2530]/50 text-[#1E2530]"
      >
        {policyOpen && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="policy-dialog-title"
                className="font-display text-base font-bold text-[#1E2530]"
              >
                掲載基準・データ出典について
              </h2>
              <button
                type="button"
                aria-label="閉じる"
                onClick={() => setPolicyOpen(false)}
                className="p-1.5 rounded-full text-[#5A6472] hover:text-[#1E2530] hover:bg-[#F6F8FA] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#5A6472] leading-relaxed">
              <p>
                HakoSagashiは、練習場所の検索から予約前のルール確認までを部屋単位で完結させることを目的としたサービスです。
              </p>
              <div className="bg-[#F6F8FA] border border-[#E5E9EF] rounded-xl p-4 text-xs space-y-1.5 text-[#1E2530]">
                <p className="font-bold">掲載データの出典・更新について</p>
                <p className="text-[#5A6472]">
                  現在掲載している大阪市内の公共施設および民間レンタルスタジオの情報は、各施設の公式サイト・利用案内・料金表などの一次情報をもとに整理しています。すべての部屋詳細ページに「最終確認日」と「情報の出典」を明記しています。
                </p>
              </div>
              <p className="text-xs text-[#5A6472]">
                料金区分や抽選日程、付帯設備の利用条件は改定される場合があります。実際のご予約にあたっては、必ず各部屋ページのリンク先にある公式サイトで最新情報をご確認ください。
              </p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setPolicyOpen(false)}
                className="px-5 py-2.5 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-lg transition-colors cursor-pointer"
              >
                閉じる
              </button>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
