import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute = 'top' | 'search' | 'detail';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateSearch: () => void;
}

export function Header({
  currentRoute,
  onNavigateHome,
  onNavigateSearch,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-white text-[#1E2530] border-b border-[#E5E9EF]">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-4">
        {/* Zone 1: Single text element wordmark with crisp studio box mark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(() => onNavigateHome());
          }}
          className="md:justify-self-start inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#0077AD] whitespace-nowrap shrink-0 rounded transition-opacity hover:opacity-85"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-6 h-6 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M3.5 9.5L12 3.5L20.5 9.5V19.5C20.5 20.0523 20.0523 20.5 19.5 20.5H4.5C3.94772 20.5 3.5 20.0523 3.5 19.5V9.5Z"
              fill="#E8F6FC"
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
        </a>

        {/* Zone 2: Centered clean single-line text navigation links */}
        <nav
          aria-label="メインナビゲーション"
          className="hidden md:flex md:justify-self-center items-center gap-8 text-[14px] font-medium text-[#5A6472]"
        >
          <a
            href="#/search"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(onNavigateSearch);
            }}
            className={`relative py-1 hover:text-[#0077AD] transition-colors whitespace-nowrap shrink-0 ${
              currentRoute === 'search'
                ? 'text-[#0077AD] font-semibold after:content-[""] after:absolute after:inset-x-0 after:-bottom-[1.15rem] after:h-[2.5px] after:bg-[#0077AD]'
                : ''
            }`}
          >
            スペース一覧
          </a>
          <a
            href="#how-to-use"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(() => onNavigateHome('how-to-use'));
            }}
            className="py-1 hover:text-[#0077AD] transition-colors whitespace-nowrap shrink-0"
          >
            ご利用方法
          </a>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(() => onNavigateHome('features'));
            }}
            className="py-1 hover:text-[#0077AD] transition-colors whitespace-nowrap shrink-0"
          >
            選ばれる理由
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="md:justify-self-end flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick(onNavigateSearch)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-[13px] font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            条件で探す
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCE3EC] text-[#1E2530] hover:bg-[#F6F8FA] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="モバイルナビゲーション"
          className="md:hidden border-t border-[#E5E9EF] bg-white px-4 py-3 space-y-1 shadow-lg"
        >
          <a
            href="#/search"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(onNavigateSearch);
            }}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1E2530] hover:bg-[#E8F6FC] hover:text-[#0077AD]"
          >
            スペース一覧・地図検索
          </a>
          <a
            href="#how-to-use"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(() => onNavigateHome('how-to-use'));
            }}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#5A6472] hover:bg-[#E8F6FC] hover:text-[#0077AD]"
          >
            ご利用方法
          </a>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(() => onNavigateHome('features'));
            }}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#5A6472] hover:bg-[#E8F6FC] hover:text-[#0077AD]"
          >
            HakoSagashiが選ばれる理由
          </a>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNavClick(onNavigateSearch)}
              className="w-full py-2.5 px-4 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-lg transition-colors cursor-pointer"
            >
              条件で探す
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
