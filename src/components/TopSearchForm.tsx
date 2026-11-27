import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Drama,
  Drum,
  Landmark,
  LocateFixed,
  MapPin,
  Mic,
  Music,
  Music2,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  ALL_EQUIPMENT_KEYS,
  DEFAULT_FILTERS,
  EQUIPMENT_LABELS,
  EquipmentKey,
  FacilityCategory,
  PurposeType,
  SearchFilters,
} from '../types/facility';
import { findNearestOsakaArea } from '../utils/mapGeometry';

interface TopSearchFormProps {
  onSubmitSearch: (filters: SearchFilters) => void;
  initialFilters?: Partial<SearchFilters>;
  compact?: boolean;
}

const POPULAR_AREAS = ['梅田', 'なんば', '心斎橋', '天王寺', '新大阪', '京橋', '旭区'];

interface PurposeModalOption {
  id: string;
  label: string;
  kind: 'purpose' | 'category';
  purposeValue?: PurposeType;
  categoryValue?: FacilityCategory;
  icon: typeof Music;
}

const PURPOSE_MODAL_OPTIONS: PurposeModalOption[] = [
  { id: 'dance', label: 'ダンス', kind: 'purpose', purposeValue: 'ダンス', icon: Music },
  { id: 'band', label: 'バンド', kind: 'purpose', purposeValue: 'バンド', icon: Drum },
  {
    id: 'brass',
    label: '吹奏楽・管弦楽',
    kind: 'purpose',
    purposeValue: '吹奏楽・管弦楽',
    icon: Music2,
  },
  {
    id: 'piano',
    label: 'ピアノ・声楽',
    kind: 'purpose',
    purposeValue: 'ピアノ・声楽',
    icon: Mic,
  },
  { id: 'theater', label: '演劇', kind: 'purpose', purposeValue: '演劇', icon: Drama },
  { id: 'yoga', label: 'ヨガ', kind: 'purpose', purposeValue: 'ヨガ', icon: Sun },
  {
    id: 'public',
    label: '公共施設',
    kind: 'category',
    categoryValue: 'public',
    icon: Landmark,
  },
  {
    id: 'private',
    label: '民間スタジオ',
    kind: 'category',
    categoryValue: 'private',
    icon: Building2,
  },
];

const CAPACITY_OPTIONS = [
  { value: '', label: '指定なし' },
  { value: '3', label: '〜3名' },
  { value: '5', label: '5名以上' },
  { value: '10', label: '10名以上' },
  { value: '20', label: '20名以上' },
  { value: '35', label: '35名以上' },
];

const BUDGET_OPTIONS = [
  { value: '', label: '上限なし' },
  { value: '1000', label: '¥1,000以下' },
  { value: '1500', label: '¥1,500以下' },
  { value: '2500', label: '¥2,500以下' },
  { value: '3500', label: '¥3,500以下' },
];

export function TopSearchForm({
  onSubmitSearch,
  initialFilters,
}: TopSearchFormProps) {
  const [keyword, setKeyword] = useState(initialFilters?.keyword ?? '');
  const [purpose, setPurpose] = useState<PurposeType | ''>(
    initialFilters?.purposes?.[0] ?? ''
  );
  const [facilityCategory, setFacilityCategory] = useState<FacilityCategory | 'all'>(
    initialFilters?.facilityCategory ?? 'all'
  );
  const [minCapacity, setMinCapacity] = useState<string>(
    initialFilters?.minCapacity ? String(initialFilters.minCapacity) : ''
  );
  const [maxBudget, setMaxBudget] = useState<string>(
    initialFilters?.maxBudget ? String(initialFilters.maxBudget) : ''
  );
  const [equipment, setEquipment] = useState<EquipmentKey[]>(
    initialFilters?.equipment ?? []
  );
  const [noGroupRegOnly, setNoGroupRegOnly] = useState(
    initialFilters?.noGroupRegOnly ?? false
  );

  // 1. Inline Dropdowns matching Screenshot 1 (場所 / 人数 / 予算)
  const [activeDropdown, setActiveDropdown] = useState<
    'area' | 'capacity' | 'budget' | null
  >(null);
  const [locatingCurrent, setLocatingCurrent] = useState(false);
  const searchBarRef = useRef<HTMLDivElement>(null);

  // 2. Purpose / Type Icon Grid Modal (Screenshot 2)
  const [purposeModalOpen, setPurposeModalOpen] = useState(false);
  const purposeDialogRef = useRef<HTMLDialogElement>(null);

  // 3. Dedicated Equipment & Rules Modal
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const equipmentDialogRef = useRef<HTMLDialogElement>(null);

  // Draft values inside Equipment modal so "適用する" commits cleanly
  const [draftEquipment, setDraftEquipment] = useState<EquipmentKey[]>([]);
  const [draftNoGroupReg, setDraftNoGroupReg] = useState<boolean>(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBarRef.current &&
        !searchBarRef.current.contains(event.target as Node)
      ) {
        setActiveDropdown(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    const dialog = purposeDialogRef.current;
    if (!dialog) return;
    if (purposeModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!purposeModalOpen && dialog.open) {
      dialog.close();
    }
  }, [purposeModalOpen]);

  useEffect(() => {
    const dialog = equipmentDialogRef.current;
    if (!dialog) return;
    if (equipmentModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!equipmentModalOpen && dialog.open) {
      dialog.close();
    }
  }, [equipmentModalOpen]);

  const openEquipmentModal = () => {
    setActiveDropdown(null);
    setDraftEquipment(equipment);
    setDraftNoGroupReg(noGroupRegOnly);
    setEquipmentModalOpen(true);
  };

  const applyEquipmentModal = () => {
    setEquipment(draftEquipment);
    setNoGroupRegOnly(draftNoGroupReg);
    setEquipmentModalOpen(false);
  };

  const toggleDraftEquipment = (key: EquipmentKey) => {
    setDraftEquipment((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setKeyword('梅田');
      setActiveDropdown(null);
      return;
    }
    setLocatingCurrent(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const area = findNearestOsakaArea({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setKeyword(area);
        setLocatingCurrent(false);
        setActiveDropdown(null);
      },
      () => {
        setKeyword('梅田');
        setLocatingCurrent(false);
        setActiveDropdown(null);
      },
      { timeout: 3500 }
    );
  };

  const purposeDisplayText = purpose
    ? purpose
    : facilityCategory === 'public'
      ? '公共施設'
      : facilityCategory === 'private'
        ? '民間スタジオ'
        : 'すべての用途';

  const capacityDisplayText =
    CAPACITY_OPTIONS.find((opt) => opt.value === minCapacity)?.label ?? '指定なし';

  const budgetDisplayText =
    BUDGET_OPTIONS.find((opt) => opt.value === maxBudget)?.label ?? '上限なし';

  const selectedConditionLabels = [
    ...equipment.map((key) => EQUIPMENT_LABELS[key]),
    ...(noGroupRegOnly ? ['団体登録不要'] : []),
  ];

  const conditionSummaryText =
    selectedConditionLabels.length === 0
      ? '指定なし'
      : selectedConditionLabels.length === 1
        ? selectedConditionLabels[0]
        : `${selectedConditionLabels[0]} 他${selectedConditionLabels.length - 1}件`;

  const hasDraftEquipmentChanges =
    draftEquipment.length > 0 ||
    draftNoGroupReg ||
    draftEquipment.length !== equipment.length ||
    draftNoGroupReg !== noGroupRegOnly;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveDropdown(null);
    onSubmitSearch({
      ...DEFAULT_FILTERS,
      keyword: keyword.trim(),
      facilityCategory,
      purposes: purpose ? [purpose] : [],
      equipment,
      minCapacity: minCapacity ? Number(minCapacity) : null,
      maxBudget: maxBudget ? Number(maxBudget) : null,
      noGroupRegOnly,
    });
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        aria-label="施設・部屋条件検索フォーム"
        className="w-full max-w-6xl mx-auto"
      >
        <div
          ref={searchBarRef}
          className="bg-white border border-[#DCE6F0] rounded-2xl p-2 shadow-[0_10px_30px_rgba(0,119,173,0.12)] flex flex-col lg:flex-row items-stretch gap-2"
        >
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12">
            {/* Tile 1: 場所 (Dropdown below with 現在地 + 人気のエリア) */}
            <div className="relative sm:col-span-2 lg:col-span-3 px-3.5 py-2 rounded-xl lg:rounded-r-none transition-colors text-left border-b border-[#E5E9EF] lg:border-b-0 lg:border-r">
              <label
                htmlFor="hero-keyword"
                className="block text-[11px] font-bold text-[#0077AD] tracking-wide mb-0.5"
              >
                場所（エリア・駅）
              </label>
              <input
                id="hero-keyword"
                type="text"
                value={keyword}
                onFocus={() => setActiveDropdown('area')}
                onClick={() => setActiveDropdown('area')}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="場所を入力する"
                autoComplete="off"
                className={`w-full text-[14px] font-semibold bg-white text-[#1E2530] placeholder:text-[#9AA5B1] placeholder:font-normal focus:outline-none truncate rounded-sm transition-all ${
                  activeDropdown === 'area'
                    ? 'border border-[#009CE6] px-2 py-0.5 -mx-2'
                    : 'border border-transparent py-0.5'
                }`}
              />

              {activeDropdown === 'area' && (
                <div
                  role="region"
                  aria-label="エリア候補"
                  className="absolute left-0 top-full mt-1.5 w-full sm:w-72 bg-white border border-[#E5E9EF] rounded-lg shadow-[0_14px_34px_rgba(30,37,48,0.16)] py-1.5 z-40 text-left"
                >
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-sm font-medium text-[#1E2530] hover:bg-[#F5FAFD] transition-colors cursor-pointer text-left"
                  >
                    <LocateFixed
                      className="w-4 h-4 text-[#8C98A4] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{locatingCurrent ? '現在地を取得中…' : '現在地'}</span>
                  </button>

                  <div className="my-1 border-t border-[#F1F4F7]" />

                  <p className="px-4 pt-2 pb-1.5 text-xs font-bold text-[#1E2530]">
                    人気のエリア
                  </p>

                  <div className="divide-y divide-[#F6F8FA]">
                    {POPULAR_AREAS.map((area) => {
                      const isSelected = keyword === area;
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => {
                            setKeyword(isSelected ? '' : area);
                            setActiveDropdown(null);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center gap-3 text-sm transition-colors cursor-pointer text-left ${
                            isSelected
                              ? 'bg-[#EBF7FD] text-[#0077AD] font-semibold'
                              : 'text-[#1E2530] hover:bg-[#F5FAFD]'
                          }`}
                        >
                          <MapPin
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-[#0077AD]' : 'text-[#8C98A4]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{area}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Tile 2: 利用目的 (opens Icon-Grid Modal) */}
            <div className="lg:col-span-2 px-3.5 py-2 hover:bg-[#F5FAFD] transition-colors text-left border-b border-[#E5E9EF] sm:border-r lg:border-b-0">
              <span
                id="hero-purpose-label"
                className="block text-[11px] font-bold text-[#0077AD] tracking-wide mb-0.5"
              >
                利用目的
              </span>
              <button
                type="button"
                aria-labelledby="hero-purpose-label"
                aria-haspopup="dialog"
                aria-expanded={purposeModalOpen}
                onClick={() => {
                  setActiveDropdown(null);
                  setPurposeModalOpen(true);
                }}
                className="w-full py-0.5 flex items-center justify-between gap-1.5 text-left text-[14px] font-semibold bg-transparent focus:outline-none cursor-pointer"
              >
                <span
                  className={`truncate ${
                    purpose || facilityCategory !== 'all'
                      ? 'text-[#0077AD]'
                      : 'text-[#1E2530]'
                  }`}
                >
                  {purposeDisplayText}
                </span>
                <ChevronDown
                  className="w-4 h-4 text-[#5A6472] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Tile 3: 人数 (Inline Dropdown below tile, same style as 場所) */}
            <div className="relative lg:col-span-2 px-3.5 py-2 hover:bg-[#F5FAFD] transition-colors text-left border-b border-[#E5E9EF] lg:border-b-0 lg:border-r">
              <span
                id="hero-capacity-label"
                className="block text-[11px] font-bold text-[#0077AD] tracking-wide mb-0.5"
              >
                人数
              </span>
              <button
                type="button"
                aria-labelledby="hero-capacity-label"
                aria-haspopup="listbox"
                aria-expanded={activeDropdown === 'capacity'}
                onClick={() =>
                  setActiveDropdown((prev) =>
                    prev === 'capacity' ? null : 'capacity'
                  )
                }
                className={`flex items-center justify-between gap-1.5 text-left text-[14px] font-semibold bg-white rounded-sm focus:outline-none cursor-pointer transition-colors ${
                  activeDropdown === 'capacity'
                    ? 'border border-[#009CE6] px-2 py-0.5 -mx-2 w-[calc(100%+1rem)]'
                    : 'w-full border border-transparent py-0.5'
                }`}
              >
                <span
                  className={`truncate ${
                    minCapacity ? 'text-[#0077AD]' : 'text-[#1E2530]'
                  }`}
                >
                  {capacityDisplayText}
                </span>
                {activeDropdown === 'capacity' ? (
                  <ChevronUp
                    className="w-4 h-4 text-[#009CE6] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="w-4 h-4 text-[#5A6472] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>

              {activeDropdown === 'capacity' && (
                <div
                  role="listbox"
                  aria-label="利用人数を選択"
                  className="absolute left-0 top-full mt-1.5 w-full sm:w-52 bg-white border border-[#E5E9EF] rounded-lg shadow-[0_14px_34px_rgba(30,37,48,0.16)] py-1.5 z-40 text-left"
                >
                  <p className="px-4 pt-1.5 pb-1.5 text-xs font-bold text-[#1E2530] border-b border-[#F1F4F7]">
                    利用人数
                  </p>
                  <div className="divide-y divide-[#F6F8FA]">
                    {CAPACITY_OPTIONS.map((opt) => {
                      const isSelected = minCapacity === opt.value;
                      return (
                        <button
                          key={opt.value || 'any-cap'}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setMinCapacity(opt.value);
                            setActiveDropdown(null);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer text-left ${
                            isSelected
                              ? 'bg-[#EBF7FD] text-[#0077AD] font-semibold'
                              : 'text-[#1E2530] hover:bg-[#F5FAFD]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <Check
                              className="w-4 h-4 text-[#009CE6] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Tile 4: 予算（1時間） (Inline Dropdown below tile, same style as 場所) */}
            <div className="relative lg:col-span-2 px-3.5 py-2 hover:bg-[#F5FAFD] transition-colors text-left border-b sm:border-b-0 sm:border-r border-[#E5E9EF]">
              <span
                id="hero-budget-label"
                className="block text-[11px] font-bold text-[#0077AD] tracking-wide mb-0.5"
              >
                予算（1時間）
              </span>
              <button
                type="button"
                aria-labelledby="hero-budget-label"
                aria-haspopup="listbox"
                aria-expanded={activeDropdown === 'budget'}
                onClick={() =>
                  setActiveDropdown((prev) =>
                    prev === 'budget' ? null : 'budget'
                  )
                }
                className={`flex items-center justify-between gap-1.5 text-left text-[14px] font-semibold bg-white rounded-sm focus:outline-none cursor-pointer transition-colors ${
                  activeDropdown === 'budget'
                    ? 'border border-[#009CE6] px-2 py-0.5 -mx-2 w-[calc(100%+1rem)]'
                    : 'w-full border border-transparent py-0.5'
                }`}
              >
                <span
                  className={`truncate ${
                    maxBudget ? 'text-[#0077AD]' : 'text-[#1E2530]'
                  }`}
                >
                  {budgetDisplayText}
                </span>
                {activeDropdown === 'budget' ? (
                  <ChevronUp
                    className="w-4 h-4 text-[#009CE6] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="w-4 h-4 text-[#5A6472] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>

              {activeDropdown === 'budget' && (
                <div
                  role="listbox"
                  aria-label="1時間あたりの予算を選択"
                  className="absolute left-0 top-full mt-1.5 w-full sm:w-56 bg-white border border-[#E5E9EF] rounded-lg shadow-[0_14px_34px_rgba(30,37,48,0.16)] py-1.5 z-40 text-left"
                >
                  <p className="px-4 pt-1.5 pb-1.5 text-xs font-bold text-[#1E2530] border-b border-[#F1F4F7]">
                    1時間あたりの予算上限
                  </p>
                  <div className="divide-y divide-[#F6F8FA]">
                    {BUDGET_OPTIONS.map((opt) => {
                      const isSelected = maxBudget === opt.value;
                      return (
                        <button
                          key={opt.value || 'any-budget'}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setMaxBudget(opt.value);
                            setActiveDropdown(null);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer text-left ${
                            isSelected
                              ? 'bg-[#EBF7FD] text-[#0077AD] font-semibold'
                              : 'text-[#1E2530] hover:bg-[#F5FAFD]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <Check
                              className="w-4 h-4 text-[#009CE6] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Tile 5: 設備・条件 (opens Dedicated Equipment & Rules Modal) */}
            <div className="lg:col-span-3 px-3.5 py-2 hover:bg-[#F5FAFD] rounded-xl lg:rounded-l-none transition-colors text-left">
              <span
                id="hero-equipment-label"
                className="block text-[11px] font-bold text-[#0077AD] tracking-wide mb-0.5"
              >
                設備・条件
              </span>
              <button
                type="button"
                aria-labelledby="hero-equipment-label"
                aria-haspopup="dialog"
                aria-expanded={equipmentModalOpen}
                onClick={openEquipmentModal}
                className="w-full py-0.5 flex items-center justify-between gap-1.5 text-left text-[14px] font-semibold bg-transparent focus:outline-none cursor-pointer"
              >
                <span
                  className={`truncate ${
                    selectedConditionLabels.length > 0
                      ? 'text-[#0077AD]'
                      : 'text-[#1E2530]'
                  }`}
                >
                  {conditionSummaryText}
                </span>
                <ChevronDown
                  className="w-4 h-4 text-[#5A6472] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Primary Search CTA */}
          <button
            type="submit"
            aria-label="この条件で検索する"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 lg:py-0 rounded-xl bg-[#0077AD] hover:bg-[#005D87] text-white text-sm font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Search className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
            <span>検索する</span>
          </button>
        </div>
      </form>

      {/* Modal 1: 「利用目的を選ぶ」 (Icon-Grid Modal) */}
      <dialog
        ref={purposeDialogRef}
        onClose={() => setPurposeModalOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPurposeModalOpen(false);
        }}
        aria-labelledby="purpose-modal-title"
        className="m-auto max-w-2xl w-[calc(100%-1.5rem)] rounded-2xl border border-[#E5E9EF] bg-white p-0 shadow-2xl backdrop:bg-[#1E2530]/45"
      >
        {purposeModalOpen && (
          <div className="flex flex-col">
            <div className="px-6 py-4 border-b border-[#E5E9EF] flex items-center justify-between">
              <button
                type="button"
                aria-label="利用目的モーダルを閉じる"
                onClick={() => setPurposeModalOpen(false)}
                className="p-1.5 -ml-1.5 rounded-full text-[#009CE6] hover:bg-[#EBF7FD] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
              <h2
                id="purpose-modal-title"
                className="text-base font-bold text-[#1E2530]"
              >
                利用目的を選ぶ
              </h2>
              <button
                type="button"
                onClick={() => {
                  setPurpose('');
                  setFacilityCategory('all');
                  setPurposeModalOpen(false);
                }}
                className="text-sm font-semibold text-[#009CE6] hover:text-[#0077AD] hover:underline cursor-pointer"
              >
                クリア
              </button>
            </div>

            <div className="p-6 sm:p-7 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {PURPOSE_MODAL_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected =
                  (option.kind === 'purpose' &&
                    purpose === option.purposeValue) ||
                  (option.kind === 'category' &&
                    facilityCategory === option.categoryValue &&
                    !purpose);

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (option.kind === 'purpose' && option.purposeValue) {
                        setPurpose(option.purposeValue);
                        setFacilityCategory('all');
                      } else if (
                        option.kind === 'category' &&
                        option.categoryValue
                      ) {
                        setPurpose('');
                        setFacilityCategory(option.categoryValue);
                      }
                      setPurposeModalOpen(false);
                    }}
                    className={`group flex flex-col items-center justify-center gap-2.5 py-4 px-2 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#EBF7FD] border-[#009CE6] text-[#0077AD]'
                        : 'bg-white border-transparent hover:bg-[#F5FAFD] hover:border-[#D6EFFB] text-[#1E2530]'
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#0077AD] text-white'
                          : 'bg-[#EBF7FD] text-[#009CE6] group-hover:bg-[#D6EFFB]'
                      }`}
                    >
                      <Icon className="w-6 h-6 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-center leading-tight">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </dialog>

      {/* Modal 2: Dedicated 「設備・利用条件を選ぶ」 Modal */}
      <dialog
        ref={equipmentDialogRef}
        onClose={() => setEquipmentModalOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setEquipmentModalOpen(false);
        }}
        aria-labelledby="equipment-modal-title"
        className="m-auto max-w-2xl w-[calc(100%-1.5rem)] rounded-2xl border border-[#E5E9EF] bg-white p-0 shadow-2xl backdrop:bg-[#1E2530]/45"
      >
        {equipmentModalOpen && (
          <div className="flex flex-col">
            <div className="px-6 py-4 border-b border-[#E5E9EF] flex items-center justify-between">
              <button
                type="button"
                aria-label="設備・利用条件モーダルを閉じる"
                onClick={() => setEquipmentModalOpen(false)}
                className="p-1.5 -ml-1.5 rounded-full text-[#009CE6] hover:bg-[#EBF7FD] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
              <h2
                id="equipment-modal-title"
                className="text-base font-bold text-[#1E2530]"
              >
                設備・利用条件を選ぶ
              </h2>
              <button
                type="button"
                onClick={() => {
                  setDraftEquipment([]);
                  setDraftNoGroupReg(false);
                }}
                className="text-sm font-semibold text-[#009CE6] hover:text-[#0077AD] hover:underline cursor-pointer"
              >
                クリア
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              {/* Left Boxed Panel: Equipment Checkboxes */}
              <div className="border border-[#E5E9EF] rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-bold text-[#1E2530]">
                  必須設備・音出し条件（複数選択可）
                </p>
                <div className="space-y-1.5">
                  {ALL_EQUIPMENT_KEYS.map((key) => {
                    const checked = draftEquipment.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleDraftEquipment(key)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                          checked
                            ? 'bg-[#EBF7FD] text-[#0077AD] font-semibold'
                            : 'text-[#1E2530] hover:bg-[#F6F8FA]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#0077AD] border-[#0077AD] text-white'
                              : 'bg-white border-[#B9C4D0] text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                        </span>
                        <span>{EQUIPMENT_LABELS[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Panel: Registration / Booking Barrier */}
              <div className="space-y-3 py-1">
                <p className="text-xs font-bold text-[#1E2530]">
                  予約手続き・利用ルール
                </p>
                <button
                  type="button"
                  aria-pressed={draftNoGroupReg}
                  onClick={() => setDraftNoGroupReg((prev) => !prev)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer text-left ${
                    draftNoGroupReg
                      ? 'bg-[#EBF7FD] border-[#009CE6] text-[#0077AD] font-semibold'
                      : 'bg-white border-[#E5E9EF] text-[#1E2530] hover:border-[#009CE6]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      draftNoGroupReg
                        ? 'bg-[#0077AD] border-[#0077AD] text-white'
                        : 'bg-white border-[#B9C4D0] text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span>団体登録不要・WEB即時予約のみ</span>
                </button>
                <p className="text-xs text-[#5A6472] leading-relaxed">
                  事前審査や窓口での団体登録なしに、WEBからそのまま申し込める民間のスタジオ・練習室に絞り込みます。
                </p>
              </div>
            </div>

            {/* Centered Pill CTA Footer */}
            <div className="px-6 pb-6 pt-1 flex items-center justify-center">
              <button
                type="button"
                onClick={applyEquipmentModal}
                className={`px-14 py-3 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                  hasDraftEquipmentChanges
                    ? 'bg-[#0077AD] hover:bg-[#005D87] text-white shadow-xs'
                    : 'bg-[#E5E9EF] hover:bg-[#D5DCE4] text-[#5A6472]'
                }`}
              >
                適用する
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
