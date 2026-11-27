import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flag,
  Heart,
  Info,
  MapPin,
  MinusCircle,
  X,
} from 'lucide-react';
import { REGISTRATION_BARRIER_LABELS, RoomRecord } from '../types/facility';
import {
  buildBookingReminderIcs,
  calculateReservationOpenDate,
} from '../utils/icsGenerator';
import {
  estimateRoomSessionCost,
  SESSION_DAY_TYPE_LABELS,
  SessionDayType,
} from '../utils/priceCalculator';
import { formatRoomShareText, getRelatedRooms } from '../utils/searchFilter';
import { RoomAccessMap } from './RoomAccessMap';
import { RoomCard } from './RoomCard';
import { SafeRoomImage } from './SafeRoomImage';

interface RoomDetailPageProps {
  room: RoomRecord | undefined;
  allRooms: RoomRecord[];
  compareIds: string[];
  favoriteIds: string[];
  quotaExceeded: boolean;
  onToggleCompare: (roomId: string) => void;
  onToggleFavorite: (roomId: string) => void;
  onSelectRoom: (roomId: string) => void;
  onBackToSearch: () => void;
}

function getDefaultPracticeDateIso(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 3);
  return d.toISOString().slice(0, 10);
}

function isVerificationStale(lastVerifiedAt: string): boolean {
  const verifiedTime = Date.parse(lastVerifiedAt);
  if (Number.isNaN(verifiedTime)) return false;
  const daysElapsed = (Date.now() - verifiedTime) / (1000 * 60 * 60 * 24);
  return daysElapsed > 120;
}

export function RoomDetailPage({
  room,
  allRooms,
  compareIds,
  favoriteIds,
  quotaExceeded,
  onToggleCompare,
  onToggleFavorite,
  onSelectRoom,
  onBackToSearch,
}: RoomDetailPageProps) {
  const [copied, setCopied] = useState(false);

  // Cost Simulator State
  const [dayType, setDayType] = useState<SessionDayType>('weekend_day');
  const [hours, setHours] = useState<number>(3);
  const [participants, setParticipants] = useState<number>(8);
  const [commercialEvent, setCommercialEvent] = useState<boolean>(false);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);

  // Calendar Reminder State
  const [practiceDateIso, setPracticeDateIso] = useState<string>(() =>
    getDefaultPracticeDateIso()
  );

  // Report Correction Dialog State
  const [reportOpen, setReportOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState('料金・時間区分の改定');
  const [reportNote, setReportNote] = useState('');
  const [reportCopied, setReportCopied] = useState(false);
  const reportDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setCopied(false);
    setSelectedOptionIds([]);
    setCommercialEvent(false);
    if (room) {
      setParticipants(Math.min(8, room.capacity));
    }
  }, [room?.id, room?.capacity]);

  useEffect(() => {
    const dialog = reportDialogRef.current;
    if (!dialog) return;
    if (reportOpen && !dialog.open) {
      dialog.showModal();
    } else if (!reportOpen && dialog.open) {
      dialog.close();
    }
  }, [reportOpen]);

  const costEstimate = useMemo(() => {
    if (!room) return null;
    return estimateRoomSessionCost(room, {
      dayType,
      hours,
      participants,
      commercialEvent,
      selectedOptionIds,
    });
  }, [room, dayType, hours, participants, commercialEvent, selectedOptionIds]);

  const bookingOpenEstimate = useMemo(() => {
    if (!room) return null;
    return calculateReservationOpenDate(practiceDateIso, room.reservationLeadMeta);
  }, [room, practiceDateIso]);

  if (!room) {
    return (
      <div className="bg-[#F6F8FA] min-h-[70vh] py-16 px-4">
        <div className="max-w-2xl mx-auto bg-white border border-[#E5E9EF] rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-xs">
          <p className="text-xs font-bold text-[#0077AD]">部屋情報が見つかりません</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E2530]">
            指定された部屋情報が見つかりませんでした
          </h1>
          <p className="text-sm text-[#5A6472] leading-relaxed">
            URLが変更されたか、該当する部屋IDが存在しない可能性があります。一覧ページから条件に合う部屋をお探しください。
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>施設検索ページへ戻る</span>
            </button>
            <a
              href="#/"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-[#1E2530] bg-white hover:bg-[#F6F8FA] border border-[#C8D1DC] rounded-xl transition-colors"
            >
              トップページへ
            </a>
          </div>
        </div>
      </div>
    );
  }

  const categoryLabel =
    room.facilityCategory === 'public' ? '公共施設' : '民間スタジオ';
  const isCompared = compareIds.includes(room.id);
  const canAddCompare = compareIds.length < 3;
  const isFavorite = favoriteIds.includes(room.id);
  const relatedRooms = getRelatedRooms(room, allRooms, 3);
  const sameOfficialUrl = room.officialBookingUrl === room.officialSiteUrl;
  const staleCheck = isVerificationStale(room.lastVerifiedAt);

  const handleCopyShare = async () => {
    const shareText = formatRoomShareText(room, window.location.href);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadIcs = () => {
    if (!bookingOpenEstimate) return;
    const icsContent = buildBookingReminderIcs(
      room,
      practiceDateIso,
      bookingOpenEstimate.openDateIso,
      window.location.href
    );
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hakosagashi-${room.id}-${bookingOpenEstimate.openDateIso}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyReport = async (e: FormEvent) => {
    e.preventDefault();
    const text = [
      '【HakoSagashi 情報修正・更新リクエスト】',
      `対象施設: ${room.facilityName}`,
      `対象部屋: ${room.roomName} (ID: ${room.id})`,
      `種別: ${reportCategory}`,
      `内容: ${reportNote.trim() || '（未記入）'}`,
      `確認日: ${new Date().toISOString().slice(0, 10)}`,
      `ページURL: ${window.location.href}`,
    ].join('\n');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 3000);
    } catch {
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 3000);
    }
  };

  const toggleOption = (optionId: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const quickChecks = [
    { label: '壁面鏡', ok: room.mirror.available, value: room.mirror.available ? 'あり' : 'なし' },
    { label: 'ドラム・打楽器', ok: room.drumsAllowed, value: room.drumsAllowed ? '使用可' : '使用不可' },
    { label: 'ピアノ', ok: room.piano.available, value: room.piano.available ? 'あり' : 'なし' },
    { label: '区外利用', ok: room.outsideWardAllowed, value: room.outsideWardAllowed ? '可能' : '区内限定' },
    { label: '個人利用', ok: room.individualAllowed, value: room.individualAllowed ? '可能' : '団体のみ' },
    { label: '団体登録', ok: !room.groupRegistrationRequired, value: room.groupRegistrationRequired ? '事前登録要' : '不要' },
  ];

  return (
    <div className="bg-[#F6F8FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-10 space-y-8">
        {/* Skyscanner Top Action & Title Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E2530] hover:text-[#0077AD] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>検索結果に戻る</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E2530] bg-white hover:bg-[#E8F6FC] border border-[#E5E9EF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0077AD]" aria-hidden="true" />
                    <span className="text-[#0077AD]">共有用テキストをコピー済</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>共有・コピー</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(room.id)}
                aria-pressed={isFavorite}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  isFavorite
                    ? 'bg-[#FFF0F6] border-[#F9C6DC] text-[#E70866]'
                    : 'bg-white border-[#E5E9EF] text-[#1E2530] hover:bg-[#E8F6FC]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current text-[#E70866]' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? '保存済み' : '保存'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(room.id)}
                aria-pressed={isCompared}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  isCompared
                    ? 'bg-[#1E2530] text-white border-[#1E2530]'
                    : canAddCompare
                      ? 'bg-white text-[#1E2530] border-[#C8D1DC] hover:border-[#0077AD] hover:text-[#0077AD]'
                      : 'bg-[#F6F8FA] text-[#5A6472] border-[#E5E9EF]'
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
                    <span>比較リストに追加済</span>
                  </>
                ) : (
                  <>
                    <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{canAddCompare ? '比較に追加' : '比較上限（3室）'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E5E9EF] rounded-2xl p-5 sm:p-6 space-y-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A6472]">
              <span className="font-bold text-[#0077AD]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{room.ward}</span>
              <span aria-hidden="true">·</span>
              <span>{room.facilityName}</span>
              <span aria-hidden="true">·</span>
              <span>{REGISTRATION_BARRIER_LABELS[room.registrationBarrier]}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E2530] tracking-tight text-balance">
              {room.roomName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#5A6472]">
              <span className="inline-flex items-center gap-1 text-[#1E2530] font-semibold">
                <MapPin className="w-3.5 h-3.5 text-[#0077AD]" aria-hidden="true" />
                {room.nearestStation}
              </span>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('access-map-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-xs font-bold text-[#0077AD] hover:text-[#005D87] hover:underline cursor-pointer"
              >
                周辺マップを見る
              </button>
            </div>
          </div>
        </div>

        {/* Hero Photo Showcase */}
        <div className="space-y-2">
          <div className="aspect-[16/9] max-h-[430px] w-full rounded-2xl overflow-hidden bg-white border border-[#E5E9EF] shadow-xs">
            <SafeRoomImage
              src={room.imageUrl}
              alt={`${room.facilityName} ${room.roomName}の設備種別イメージ`}
              fallbackTitle={`${room.facilityName} / ${room.roomName}`}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-[11px] text-[#5A6472]">
            ※ 写真は設備種別のイメージです。実際の室内の広さ・備品配置は公式サイトをご確認ください。
          </p>
        </div>

        {/* 2-Column PDP Split: Left Dossier Card / Right Sticky Booking & Cost Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 bg-white border border-[#E5E9EF] rounded-2xl p-6 sm:p-7 space-y-8 shadow-xs">
            {/* Room Summary Line */}
            <div className="pb-6 border-b border-[#E5E9EF] space-y-2">
              <h2 className="font-display text-xl font-bold text-[#1E2530]">
                {room.facilityName}（{categoryLabel}）
              </h2>
              <p className="text-sm text-[#161616] tabular-nums">
                {room.areaSqm}㎡ · 定員 {room.capacity}名 · {room.flooring} · {room.purposes.join(' / ')}
              </p>
              <div
                className={`pt-2 flex items-start gap-2 text-xs ${
                  staleCheck ? 'text-[#B45309]' : 'text-[#5A6472]'
                }`}
              >
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0077AD]" aria-hidden="true" />
                <p className="leading-relaxed">
                  最終確認日：<span className="font-bold text-[#1E2530] tabular-nums">{room.lastVerifiedAt}</span>
                  {staleCheck ? '（確認から日数が経過しているため再確認ください）' : '（公式サイト公開情報をもとに確認済）'}
                </p>
              </div>
            </div>

            {/* Quick Condition Checklist */}
            <section aria-label="設備・利用条件の早見表" className="pb-6 border-b border-[#E5E9EF] space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1E2530]">
                この部屋の設備・利用ルール早見表
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {quickChecks.map((item) => (
                  <div key={item.label} className="flex items-start gap-2.5">
                    {item.ok ? (
                      <CheckCircle2
                        className="w-5 h-5 text-[#0077AD] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <MinusCircle
                        className="w-5 h-5 text-[#C8D1DC] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-xs text-[#5A6472]">{item.label}</p>
                      <p className="text-sm font-bold text-[#1E2530]">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Prominent Cautions Callout */}
            <section
              aria-labelledby="cautions-heading"
              className="bg-[#FFFBEB] border border-[#F5D67B] rounded-xl p-5 sm:p-6 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-[#78350F]">
                <AlertTriangle
                  className="w-5 h-5 text-[#B45309] shrink-0"
                  aria-hidden="true"
                />
                <h2 id="cautions-heading" className="text-base font-bold">
                  利用制限・重要な注意事項
                </h2>
              </div>
              <ul className="space-y-2 text-sm text-[#78350F] leading-relaxed list-disc pl-5">
                {room.cautions.map((caution, idx) => (
                  <li key={idx}>{caution}</li>
                ))}
              </ul>
            </section>

            {/* Room Specifications Table */}
            <section aria-labelledby="specs-heading" className="space-y-4">
              <h2
                id="specs-heading"
                className="font-display text-lg font-bold text-[#1E2530]"
              >
                設備・部屋スペック詳細
              </h2>
              <dl className="border-y border-[#E5E9EF] divide-y divide-[#E5E9EF] text-sm">
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">広さ・定員</dt>
                  <dd className="sm:col-span-2 text-[#161616] tabular-nums">
                    {room.areaSqm}㎡ ／ 定員 {room.capacity}名
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">床材</dt>
                  <dd className="sm:col-span-2 text-[#161616]">{room.flooring}</dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">鏡の有無</dt>
                  <dd className="sm:col-span-2 text-[#161616]">
                    <span className="font-bold text-[#1E2530]">
                      {room.mirror.available ? 'あり' : 'なし'}
                    </span>
                    {room.mirror.available && ` — ${room.mirror.description}`}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">レッスンバー</dt>
                  <dd className="sm:col-span-2 text-[#161616]">
                    {room.barre.available ? room.barre.description : 'なし'}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">防音性能</dt>
                  <dd className="sm:col-span-2 text-[#161616] space-y-1">
                    <p className="font-bold text-[#1E2530]">{room.soundproofing.level}</p>
                    <p className="text-[#5A6472]">{room.soundproofing.description}</p>
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">ドラム・打楽器</dt>
                  <dd className="sm:col-span-2 text-[#161616] space-y-1">
                    <p className="font-bold text-[#1E2530]">
                      {room.drumsAllowed ? '使用可能' : '使用不可'}
                    </p>
                    <p className="text-[#5A6472]">{room.drumsNote}</p>
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">ピアノの種類</dt>
                  <dd className="sm:col-span-2 text-[#161616]">{room.piano.type}</dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">アンプ・音響設備</dt>
                  <dd className="sm:col-span-2 text-[#161616]">{room.audioEquipment}</dd>
                </div>
              </dl>
            </section>

            {/* 3-Step Booking Guide & ICS Reminder */}
            <section aria-labelledby="rules-heading" className="space-y-5 pt-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-[#0077AD]" aria-hidden="true" />
                <h2
                  id="rules-heading"
                  className="font-display text-lg font-bold text-[#1E2530]"
                >
                  予約手順・利用料金・抽選ルール
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#F6F8FA]/80 border border-[#E5E9EF] rounded-xl p-4 space-y-1.5">
                  <span className="font-mono-num text-[11px] font-bold text-[#0077AD]">
                    STEP 1 · 登録準備
                  </span>
                  <p className="text-sm font-bold text-[#1E2530]">
                    {REGISTRATION_BARRIER_LABELS[room.registrationBarrier]}
                  </p>
                  <p className="text-xs text-[#5A6472] leading-relaxed">
                    {room.registrationRule}
                  </p>
                </div>

                <div className="bg-[#F6F8FA]/80 border border-[#E5E9EF] rounded-xl p-4 space-y-1.5">
                  <span className="font-mono-num text-[11px] font-bold text-[#0077AD]">
                    STEP 2 · 受付開始
                  </span>
                  <p className="text-sm font-bold text-[#1E2530]">
                    {room.reservationLeadMeta.releaseDayNote}
                  </p>
                  <p className="text-xs text-[#5A6472] leading-relaxed">
                    {room.reservationRule}
                  </p>
                </div>

                <div className="bg-[#F6F8FA]/80 border border-[#E5E9EF] rounded-xl p-4 space-y-1.5">
                  <span className="font-mono-num text-[11px] font-bold text-[#0077AD]">
                    STEP 3 · 当日ルール
                  </span>
                  <p className="text-sm font-bold text-[#1E2530]">
                    {room.outsideWardAllowed ? '区外・市外利用OK' : '区内・市内限定'}
                  </p>
                  <p className="text-xs text-[#5A6472] leading-relaxed">
                    {room.cautionsSummary}
                  </p>
                </div>
              </div>

              {bookingOpenEstimate && (
                <div className="bg-[#F6F8FA] border border-[#E5E9EF] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="practice-date-input"
                        className="text-xs font-bold text-[#1E2530]"
                      >
                        利用予定日から予約解禁日を確認：
                      </label>
                      <input
                        id="practice-date-input"
                        type="date"
                        value={practiceDateIso}
                        onChange={(e) => {
                          if (e.target.value) setPracticeDateIso(e.target.value);
                        }}
                        className="px-2.5 py-1.5 text-xs bg-white border border-[#C8D1DC] rounded-lg text-[#161616] tabular-nums focus:outline-none focus:border-[#0077AD]"
                      />
                    </div>
                    <p className="text-xs text-[#5A6472]">
                      予約目安日：
                      <strong className="text-[#1E2530] font-bold tabular-nums ml-1">
                        {bookingOpenEstimate.openDateIso}
                      </strong>
                      <span className="ml-2">（{bookingOpenEstimate.ruleSummary}）</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0077AD] bg-white hover:bg-[#E8F6FC] border border-[#C8D1DC] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    <span>リマインダー (.ics)</span>
                  </button>
                </div>
              )}

              <dl className="border-y border-[#E5E9EF] divide-y divide-[#E5E9EF] text-sm">
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">利用料金詳細</dt>
                  <dd className="sm:col-span-2 text-[#161616] tabular-nums">
                    {room.pricingNote}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">利用区分</dt>
                  <dd className="sm:col-span-2 text-[#161616] flex flex-wrap gap-x-6 gap-y-1">
                    <span>区外利用：{room.outsideWardAllowed ? '可能' : '不可（区内限定）'}</span>
                    <span>個人利用：{room.individualAllowed ? '可能' : '不可（団体のみ）'}</span>
                    <span>団体登録：{room.groupRegistrationRequired ? '必要' : '不要'}</span>
                  </dd>
                </div>
              </dl>
            </section>

            {/* Source & Correction */}
            <section aria-labelledby="source-heading" className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="source-heading"
                  className="font-display text-lg font-bold text-[#1E2530]"
                >
                  基本情報・出典
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setReportCopied(false);
                    setReportOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0077AD] hover:text-[#005D87] hover:underline cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>情報修正・料金改定を報告</span>
                </button>
              </div>
              <dl className="border-y border-[#E5E9EF] divide-y divide-[#E5E9EF] text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">所在地</dt>
                  <dd className="sm:col-span-2 text-[#161616]">{room.address}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-medium text-[#5A6472]">情報の出典</dt>
                  <dd className="sm:col-span-2 text-[#161616]">{room.sourceInfo}</dd>
                </div>
              </dl>
            </section>
          </div>

          {/* Right Column: Skyscanner Sticky Booking & Cost Simulator Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5E9EF] rounded-2xl p-6 shadow-[0_8px_24px_rgba(5,32,60,0.08)] space-y-5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="tabular-nums">
                  <span className="text-2xl font-extrabold text-[#1E2530]">
                    ¥{room.hourlyRateMin.toLocaleString()}〜
                  </span>
                  <span className="text-sm text-[#5A6472] ml-1">/ 1時間</span>
                </div>
                <span className="text-xs font-bold text-[#1E2530] bg-[#F6F8FA] px-2.5 py-1 rounded-md">
                  定員 {room.capacity}名
                </span>
              </div>

              {costEstimate && (
                <div className="space-y-4">
                  {/* Grouped Input Box */}
                  <div className="border border-[#C8D1DC] rounded-xl overflow-hidden divide-y divide-[#C8D1DC]">
                    <div className="grid grid-cols-2 divide-x divide-[#C8D1DC]">
                      <div className="p-3">
                        <label
                          htmlFor="sim-daytype"
                          className="block text-[10px] font-bold text-[#1E2530] tracking-wide"
                        >
                          曜日・時間帯
                        </label>
                        <select
                          id="sim-daytype"
                          value={dayType}
                          onChange={(e) => setDayType(e.target.value as SessionDayType)}
                          className="w-full text-xs sm:text-sm bg-transparent text-[#161616] font-medium focus:outline-none mt-1 cursor-pointer"
                        >
                          {(Object.keys(SESSION_DAY_TYPE_LABELS) as SessionDayType[]).map((k) => (
                            <option key={k} value={k}>
                              {SESSION_DAY_TYPE_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="p-3">
                        <label
                          htmlFor="sim-hours"
                          className="block text-[10px] font-bold text-[#1E2530] tracking-wide"
                        >
                          利用時間
                        </label>
                        <select
                          id="sim-hours"
                          value={hours}
                          onChange={(e) => setHours(Number(e.target.value))}
                          className="w-full text-xs sm:text-sm bg-transparent text-[#161616] font-medium focus:outline-none mt-1 cursor-pointer"
                        >
                          {[1, 2, 3, 4, 5, 6, 8].map((h) => (
                            <option key={h} value={h}>
                              {h}時間
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="p-3">
                      <label
                        htmlFor="sim-participants"
                        className="block text-[10px] font-bold text-[#1E2530] tracking-wide"
                      >
                        参加人数（割り勘計算用）
                      </label>
                      <input
                        id="sim-participants"
                        type="number"
                        min={1}
                        max={300}
                        value={participants}
                        onChange={(e) =>
                          setParticipants(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-full text-sm bg-transparent text-[#161616] font-semibold tabular-nums focus:outline-none mt-1"
                      />
                    </div>
                  </div>

                  {room.pricingModel.commercialMultiplier && (
                    <label className="flex items-center gap-2 text-xs font-medium text-[#161616] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={commercialEvent}
                        onChange={(e) => setCommercialEvent(e.target.checked)}
                        className="w-4 h-4 accent-[#0077AD] rounded"
                      />
                      <span>入場料・参加費徴収あり（×{room.pricingModel.commercialMultiplier}）</span>
                    </label>
                  )}

                  {room.pricingModel.paidOptions && room.pricingModel.paidOptions.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#5A6472]">付帯機材オプション</p>
                      <div className="flex flex-wrap gap-2">
                        {room.pricingModel.paidOptions.map((opt) => (
                          <label
                            key={opt.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F6F8FA]/70 border border-[#E5E9EF] rounded-lg text-xs text-[#161616] cursor-pointer hover:border-[#0077AD]"
                          >
                            <input
                              type="checkbox"
                              checked={selectedOptionIds.includes(opt.id)}
                              onChange={() => toggleOption(opt.id)}
                              className="w-3.5 h-3.5 accent-[#0077AD] rounded"
                            />
                            <span>
                              {opt.label}（+¥{opt.price.toLocaleString()}
                              {opt.unit === 'per_hour' ? '/h' : ''}）
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Primary Skyscanner Blue Booking CTA */}
                  {sameOfficialUrl ? (
                    <a
                      href={room.officialSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors whitespace-nowrap shadow-xs"
                    >
                      <span>公式サイト・予約案内を開く</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <div className="space-y-2">
                      <a
                        href={room.officialBookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors whitespace-nowrap shadow-xs"
                      >
                        <span>公式予約ページを開く</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <a
                        href={room.officialSiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-[#1E2530] bg-white hover:bg-[#F6F8FA] border border-[#C8D1DC] rounded-xl transition-colors whitespace-nowrap"
                      >
                        <span>施設の公式サイトを見る</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}

                  <p className="text-[11px] text-center text-[#5A6472]">
                    予約は各施設の公式システムで行われます（手数料無料）
                  </p>

                  {/* Itemized Fee Breakdown */}
                  <div className="pt-4 border-t border-[#E5E9EF] space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2 text-[#5A6472]">
                      <span className="text-xs underline decoration-dotted">
                        {costEstimate.appliedUnitsLabel}
                      </span>
                      <span className="tabular-nums text-[#161616]">
                        ¥{(costEstimate.totalYen - costEstimate.optionsCostYen).toLocaleString()}
                      </span>
                    </div>
                    {costEstimate.optionsCostYen > 0 && (
                      <div className="flex items-center justify-between gap-2 text-[#5A6472]">
                        <span className="text-xs">付帯機材オプション</span>
                        <span className="tabular-nums text-[#161616]">
                          ¥{costEstimate.optionsCostYen.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="pt-3 border-t border-[#E5E9EF] flex items-baseline justify-between gap-2 tabular-nums">
                      <span className="font-bold text-[#1E2530]">合計目安</span>
                      <span className="text-lg font-extrabold text-[#1E2530]">
                        ¥{costEstimate.totalYen.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 bg-[#E8F6FC] border border-[#BBE4F7] rounded-xl px-3.5 py-2.5 tabular-nums">
                      <span className="text-xs font-bold text-[#1E2530]">
                        1人あたり（{participants}名で割り勘）
                      </span>
                      <span className="text-lg font-extrabold text-[#0077AD]">
                        ¥{costEstimate.perPersonYen.toLocaleString()}
                      </span>
                    </div>
                    {costEstimate.capacityWarning && (
                      <p className="text-xs font-semibold text-[#B45309]">
                        ※ {costEstimate.capacityWarning}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Access & Transit Proximity Map */}
        <RoomAccessMap room={room} quotaExceeded={quotaExceeded} />

        {/* Related Rooms */}
        {relatedRooms.length > 0 && (
          <section aria-labelledby="related-heading" className="pt-8 border-t border-[#E5E9EF] space-y-5">
            <div>
              <h2
                id="related-heading"
                className="font-display text-xl font-bold text-[#1E2530]"
              >
                似た条件・用途の他の部屋
              </h2>
              <p className="text-xs text-[#5A6472] mt-1">
                条件や利用ルールを見比べたい場合は、あわせてご確認ください。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedRooms.map((candidate) => (
                <RoomCard
                  key={candidate.id}
                  room={candidate}
                  onSelectRoom={onSelectRoom}
                  isCompared={compareIds.includes(candidate.id)}
                  canAddCompare={compareIds.length < 3}
                  onToggleCompare={onToggleCompare}
                  isFavorite={favoriteIds.includes(candidate.id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* Report Correction Dialog */}
        <dialog
          ref={reportDialogRef}
          onClose={() => setReportOpen(false)}
          aria-labelledby="report-dialog-title"
          className="m-auto max-w-md w-[calc(100%-2rem)] rounded-2xl border border-[#E5E9EF] bg-white p-6 shadow-2xl backdrop:bg-[#1E2530]/60"
        >
          {reportOpen && (
            <form onSubmit={handleCopyReport} className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="report-dialog-title"
                  className="text-base font-bold text-[#1E2530]"
                >
                  掲載情報の修正リクエスト
                </h3>
                <button
                  type="button"
                  aria-label="閉じる"
                  onClick={() => setReportOpen(false)}
                  className="p-1.5 rounded-full text-[#5A6472] hover:text-[#1E2530] hover:bg-[#F6F8FA] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs text-[#5A6472] leading-relaxed">
                {room.facilityName}（{room.roomName}）について、料金改定・設備変更・リンク切れ等にお気づきの場合は下記テンプレートをコピーして運営窓口へお送りください。
              </p>
              <div className="space-y-3 text-sm">
                <div>
                  <label htmlFor="report-cat" className="block text-xs font-bold text-[#1E2530] mb-1">
                    修正種別
                  </label>
                  <select
                    id="report-cat"
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#C8D1DC] rounded-xl text-[#161616] focus:outline-none focus:border-[#0077AD]"
                  >
                    <option value="料金・時間区分の改定">料金・時間区分の改定</option>
                    <option value="設備・備品情報の変更">設備・備品情報の変更</option>
                    <option value="利用ルール・リンク切れ">利用ルール・リンク切れ</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="report-note" className="block text-xs font-bold text-[#1E2530] mb-1">
                    変更内容のメモ
                  </label>
                  <textarea
                    id="report-note"
                    rows={3}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder="例：令和8年4月より午後区分が3,600円に改定されています"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#C8D1DC] rounded-xl text-[#161616] focus:outline-none focus:border-[#0077AD]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#5A6472] hover:bg-[#F6F8FA] rounded-xl cursor-pointer"
                >
                  閉じる
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0077AD] hover:bg-[#005D87] rounded-xl transition-colors cursor-pointer"
                >
                  {reportCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>修正文面をコピーしました</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>報告テキストをコピー</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </dialog>
      </div>
    </div>
  );
}
