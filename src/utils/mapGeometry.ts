import { FacilityCategory, RoomRecord } from '../types/facility';

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface FacilityLocationGroup {
  facilityKey: string;
  facilityName: string;
  facilityCategory: FacilityCategory;
  ward: string;
  address: string;
  nearestStation: string;
  rooms: RoomRecord[];
  minHourlyRate: number;
  maxAreaSqm: number;
  maxCapacity: number;
}

export interface ResolvedFacilityPlace {
  facilityKey: string;
  placeId: string;
  displayName: string;
  formattedAddress: string;
  location: LatLngLiteral;
  googleMapsURI?: string;
}

export interface NearbyTransitStation {
  id: string;
  displayName: string;
  location: LatLngLiteral;
  distanceMeters: number;
  walkingMinutes: number;
  primaryType?: string;
  googleMapsURI?: string;
}

export function getFacilityKey(facilityName: string, address: string): string {
  return `${facilityName.trim()}__${address.trim()}`;
}

/**
 * 部屋配列を同一施設（建物・住所）ごとにグルーピングする純粋関数
 * 同一施設内に複数室（例: 芸術創造館 演劇練習室大 / 音楽練習室大）がある場合に1ピンへ集約する
 */
export function groupRoomsByFacility(
  rooms: RoomRecord[]
): FacilityLocationGroup[] {
  const indexByKey: Record<string, number> = {};
  const groups: FacilityLocationGroup[] = [];

  for (const room of rooms) {
    const key = getFacilityKey(room.facilityName, room.address);
    const existingIndex = indexByKey[key];
    if (existingIndex === undefined) {
      indexByKey[key] = groups.length;
      groups.push({
        facilityKey: key,
        facilityName: room.facilityName,
        facilityCategory: room.facilityCategory,
        ward: room.ward,
        address: room.address,
        nearestStation: room.nearestStation,
        rooms: [room],
        minHourlyRate: room.hourlyRateMin,
        maxAreaSqm: room.areaSqm,
        maxCapacity: room.capacity,
      });
    } else {
      const target = groups[existingIndex];
      target.rooms.push(room);
      if (room.hourlyRateMin < target.minHourlyRate) {
        target.minHourlyRate = room.hourlyRateMin;
      }
      if (room.areaSqm > target.maxAreaSqm) {
        target.maxAreaSqm = room.areaSqm;
      }
      if (room.capacity > target.maxCapacity) {
        target.maxCapacity = room.capacity;
      }
    }
  }

  return groups;
}

/**
 * 2点間の直線距離（メートル）をHaversine公式で算出する純粋関数
 */
export function calculateDistanceMeters(
  a: LatLngLiteral,
  b: LatLngLiteral
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinHalfLat = Math.sin(dLat / 2);
  const sinHalfLng = Math.sin(dLng / 2);
  const h =
    sinHalfLat * sinHalfLat +
    Math.cos(toRad(a.lat)) *
      Math.cos(toRad(b.lat)) *
      sinHalfLng *
      sinHalfLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c);
}

/**
 * 不動産表示基準（分速80m）で徒歩分数目安を算出
 */
export function estimateWalkingMinutes(distanceMeters: number): number {
  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) {
    return 1;
  }
  return Math.max(1, Math.round(distanceMeters / 80));
}

/**
 * 距離の日本語表示フォーマット
 */
export function formatDistanceJapanese(distanceMeters: number): string {
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) {
    return '0m';
  }
  if (distanceMeters < 1000) {
    return `約${Math.round(distanceMeters)}m`;
  }
  return `約${(distanceMeters / 1000).toFixed(1)}km`;
}

/**
 * Tier 2 Google Maps Platform クォータ超過エラー判定
 */
export function isQuotaExceededError(err: unknown): boolean {
  if (!err) return false;

  if (typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    if (obj.status === 429 || obj.code === 429) return true;
    if (
      obj.status === 'RESOURCE_EXHAUSTED' ||
      obj.status === 'OVER_QUERY_LIMIT' ||
      obj.code === 'RESOURCE_EXHAUSTED' ||
      obj.code === 'OVER_QUERY_LIMIT'
    ) {
      return true;
    }
  }

  const message =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'string'
        ? err
        : JSON.stringify(err);

  return (
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('OVER_QUERY_LIMIT') ||
    message.includes('OverQuotaMapError') ||
    message.includes('QuotaExceededError') ||
    message.includes('429')
  );
}

/**
 * Google Places の古い事業者名・路線接頭辞（「大阪市交通局谷町線関目高殿駅」等）を正規化する
 */
export function normalizeStationName(rawName: string): string {
  let cleaned = rawName.trim().replace(/\s+/g, '');
  cleaned = cleaned.replace(
    /^(?:大阪市交通局|大阪市営地下鉄|OsakaMetro|大阪メトロ|JR|京阪|阪急|阪神|南海|近鉄|北大阪急行)[^駅]*?線/,
    ''
  );
  cleaned = cleaned.replace(
    /^(?:御堂筋線|谷町線|四つ橋線|中央線|千日前線|堺筋線|長堀鶴見緑地線|今里筋線|大阪環状線|東西線|宝塚線|神戸線|京都線|本線|高野線|難波線)/,
    ''
  );
  return cleaned || rawName.trim();
}

/**
 * 正規化後の駅名で重複（例：「大阪市交通局谷町線関目高殿駅」と「関目高殿駅」）を排除し、最短距離を残す
 */
export function dedupeNearbyStations(
  stations: NearbyTransitStation[],
  maxCount = 4
): NearbyTransitStation[] {
  const sorted = [...stations].sort((a, b) => a.distanceMeters - b.distanceMeters);
  const seenKeys: Record<string, boolean> = {};
  const result: NearbyTransitStation[] = [];

  for (const station of sorted) {
    const normalizedDisplay = normalizeStationName(station.displayName);
    const key = normalizedDisplay.replace(/駅$/, '');
    if (!key || seenKeys[key]) continue;
    seenKeys[key] = true;
    result.push({
      ...station,
      displayName: normalizedDisplay,
    });
    if (result.length >= maxCount) break;
  }

  return result;
}

const OSAKA_HUB_COORDS: Array<{ area: string; location: LatLngLiteral }> = [
  { area: '梅田', location: { lat: 34.702485, lng: 135.495951 } },
  { area: 'なんば', location: { lat: 34.66669, lng: 135.5005 } },
  { area: '心斎橋', location: { lat: 34.675114, lng: 135.500419 } },
  { area: '天王寺', location: { lat: 34.64749, lng: 135.51335 } },
  { area: '新大阪', location: { lat: 34.73348, lng: 135.500109 } },
  { area: '京橋', location: { lat: 34.6966, lng: 135.5342 } },
  { area: '十三', location: { lat: 34.7202, lng: 135.4827 } },
  { area: '旭区', location: { lat: 34.7254, lng: 135.5446 } },
];

/**
 * 緯度経度から最寄りの大阪主要エリア名を返す純粋関数（現在地検索用）
 */
export function findNearestOsakaArea(coords: LatLngLiteral): string {
  if (!Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) {
    return '梅田';
  }
  let closest = OSAKA_HUB_COORDS[0];
  let bestDistance = calculateDistanceMeters(coords, closest.location);

  for (let i = 1; i < OSAKA_HUB_COORDS.length; i += 1) {
    const candidate = OSAKA_HUB_COORDS[i];
    const dist = calculateDistanceMeters(coords, candidate.location);
    if (dist < bestDistance) {
      bestDistance = dist;
      closest = candidate;
    }
  }
  return closest.area;
}


