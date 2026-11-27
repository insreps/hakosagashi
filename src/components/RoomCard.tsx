import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Heart,
  MapPin,
  Maximize2,
  Users,
} from 'lucide-react';
import { REGISTRATION_BARRIER_LABELS, RoomRecord } from '../types/facility';
import { SafeRoomImage } from './SafeRoomImage';

interface RoomCardProps {
  room: RoomRecord;
  onSelectRoom: (roomId: string) => void;
  variant?: 'horizontal' | 'vertical';
  isCompared?: boolean;
  canAddCompare?: boolean;
  onToggleCompare?: (roomId: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (roomId: string) => void;
  isMapSelected?: boolean;
  onLocateOnMap?: (room: RoomRecord) => void;
}

export function RoomCard({
  room,
  onSelectRoom,
  variant = 'horizontal',
  isCompared = false,
  canAddCompare = true,
  onToggleCompare,
  isFavorite = false,
  onToggleFavorite,
  isMapSelected = false,
  onLocateOnMap,
}: RoomCardProps) {
  const categoryLabel =
    room.facilityCategory === 'public' ? '公共施設' : '民間スタジオ';

  const equipmentSummaryParts: string[] = [];
  if (room.mirror.available) equipmentSummaryParts.push('壁面鏡');
  if (room.barre.available) equipmentSummaryParts.push('バー');
  if (room.piano.available) equipmentSummaryParts.push(room.piano.type.split('（')[0]);
  if (room.ampsAvailable) equipmentSummaryParts.push('アンプ');
  if (room.drumsAllowed) equipmentSummaryParts.push('ドラム可');

  const equipmentText =
    equipmentSummaryParts.length > 0
      ? equipmentSummaryParts.join(' · ')
      : room.flooring;

  const isHorizontal = variant === 'horizontal';

  return (
    <article
      className={`group flex flex-col ${
        isHorizontal ? 'sm:flex-row' : ''
      } bg-white rounded-xl border overflow-hidden transition-all duration-150 ${
        isMapSelected
          ? 'border-[#0077AD] ring-2 ring-[#0077AD]/25 shadow-md'
          : 'border-[#E5E9EF] shadow-[0_1px_3px_rgba(30,37,48,0.05)] hover:border-[#B6DDF1] hover:shadow-[0_6px_18px_rgba(0,119,173,0.1)]'
      }`}
    >
      {/* Crisp 4:3 Photo (Left column on sm+ horizontal Instabase layout) */}
      <div
        className={`relative overflow-hidden bg-[#F6F8FA] shrink-0 ${
          isHorizontal
            ? 'aspect-[4/3] sm:aspect-auto sm:w-64 md:w-72 sm:min-h-[205px]'
            : 'aspect-[4/3] w-full'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectRoom(room.id)}
          aria-label={`${room.facilityName} ${room.roomName}の詳細を開く`}
          className="block w-full h-full cursor-pointer text-left"
        >
          <SafeRoomImage
            src={room.imageUrl}
            alt={`${room.facilityName} ${room.roomName}の設備イメージ`}
            fallbackTitle={`${room.facilityName} / ${room.roomName}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {/* Single category label */}
        <span
          className={`pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm ${
            room.facilityCategory === 'public'
              ? 'bg-[#1E2530]/90 text-white'
              : 'bg-[#0077AD]/95 text-white'
          }`}
        >
          {categoryLabel}
        </span>

        {/* Top-right heart button */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(room.id);
            }}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `${room.roomName}をお気に入りから解除`
                : `${room.roomName}をお気に入りに追加`
            }
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] ${
                isFavorite
                  ? 'fill-[#E70866] text-[#E70866]'
                  : 'fill-[#1E2530]/40 text-white stroke-[2]'
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* Instabase Structured Listing Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 min-w-0">
        <div className="space-y-2">
          {/* Top Metadata Row: Facility / Ward + Registration Barrier */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className="text-left text-xs font-semibold text-[#5A6472] hover:text-[#0077AD] hover:underline cursor-pointer truncate min-w-0"
            >
              {room.ward} · {room.facilityName}
            </button>

            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                room.registrationBarrier === 'none'
                  ? 'bg-[#EBF7FD] border-[#BFE6F9] text-[#0077AD]'
                  : 'bg-[#F6F8FA] border-[#E5E9EF] text-[#5A6472]'
              }`}
            >
              {REGISTRATION_BARRIER_LABELS[room.registrationBarrier]}
            </span>
          </div>

          {/* Room Title */}
          <h3 className="text-base sm:text-[17px] font-bold text-[#1E2530] leading-snug">
            <button
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className="text-left hover:text-[#0077AD] hover:underline cursor-pointer"
            >
              {room.roomName}
            </button>
          </h3>

          {/* Station & Access */}
          <p className="flex items-start gap-1.5 text-xs text-[#5A6472] leading-relaxed">
            <MapPin
              className="w-3.5 h-3.5 text-[#0077AD] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span className={isHorizontal ? '' : 'line-clamp-1'}>
              {room.nearestStation}
            </span>
          </p>

          {/* Capacity · Area · Equipment Specs */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1E2530]">
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
              <Users className="w-3.5 h-3.5 text-[#5A6472]" aria-hidden="true" />
              <span>最大 {room.capacity}名</span>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
              <Maximize2 className="w-3.5 h-3.5 text-[#5A6472]" aria-hidden="true" />
              <span>{room.areaSqm}㎡</span>
            </span>
            <span className="text-[#5A6472]">{equipmentText}</span>
          </div>

          {/* Caution snippet */}
          <p className="flex items-start gap-1.5 text-[11.5px] text-[#B45309] leading-relaxed">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className={isHorizontal ? 'line-clamp-2' : 'line-clamp-1'}>
              {room.cautionsSummary}
            </span>
          </p>
        </div>

        {/* Bottom Instabase Price + Action Footer */}
        <div className="pt-3 border-t border-[#F1F4F7] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {onLocateOnMap && (
              <button
                type="button"
                onClick={() => onLocateOnMap(room)}
                aria-label={`${room.facilityName}を地図で確認`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0077AD] hover:bg-[#E8F6FC] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>地図</span>
              </button>
            )}

            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(room.id)}
                aria-pressed={isCompared}
                aria-label={
                  isCompared
                    ? `${room.roomName}を比較リストから外す`
                    : !canAddCompare
                      ? `${room.roomName}（比較リスト上限3室に達しています）`
                      : `${room.roomName}を比較リストに追加`
                }
                title={
                  !isCompared && !canAddCompare
                    ? '比較リストは最大3室までです'
                    : undefined
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  isCompared
                    ? 'bg-[#0077AD] text-white border-[#0077AD]'
                    : canAddCompare
                      ? 'bg-white text-[#1E2530] border-[#C8D1DC] hover:border-[#0077AD] hover:text-[#0077AD]'
                      : 'bg-[#F6F8FA] text-[#5A6472] border-[#E5E9EF]'
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>比較中</span>
                  </>
                ) : (
                  <>
                    <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
                    <span>{canAddCompare ? '比較' : '上限'}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right leading-tight">
              <span className="text-lg sm:text-xl font-extrabold text-[#0077AD] tabular-nums">
                ¥{room.hourlyRateMin.toLocaleString()}〜
              </span>
              <span className="text-[11px] font-medium text-[#5A6472] ml-0.5">
                / 1時間
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className="px-4 py-2 rounded-lg bg-[#0077AD] hover:bg-[#005D87] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              詳細を見る
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
