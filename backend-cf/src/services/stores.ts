import type {
  BusinessHourRow,
  BusinessStatus,
  Env,
  MenuRow,
  NearbyStoreResult,
  ScheduleExceptionRow,
  StoreCategory,
  StoreDayLocationRow,
  StoreLocationRow,
  StoreRow,
  StoreStatus,
} from '../types';
import { haversineMeters, isLocationStale } from './distance';
import { getLikedStoreIds } from './likes';
import { isOpenAtMinutes, seoulCalendar } from './seoulTime';
import { getTodayVerifyCounts, getVerifiedStoreIds } from './verifications';

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
/** 월→일 표시·대표 위치 선정 순서 */
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export type DayLocationInput = {
  day_of_week: number;
  lat: number;
  lng: number;
  address: string;
  location_note?: string | null;
};

export function pickPrimaryDayLocation(
  days: DayLocationInput[]
): DayLocationInput {
  for (const day of WEEKDAY_ORDER) {
    const found = days.find((d) => d.day_of_week === day);
    if (found) return found;
  }
  return days[0];
}

export function normalizeDayLocations(
  input: unknown
): DayLocationInput[] | { error: string } {
  if (!Array.isArray(input) || input.length === 0) {
    return { error: 'day_locations에 하나 이상 주소를 넣어 주세요.' };
  }
  const seen = new Set<number>();
  const days: DayLocationInput[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') {
      return { error: 'day_locations 형식이 올바르지 않습니다.' };
    }
    const row = raw as Record<string, unknown>;
    const day = Number(row.day_of_week);
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      return { error: 'day_of_week는 0~6이어야 합니다.' };
    }
    if (seen.has(day)) {
      return { error: '같은 요일이 중복되었습니다.' };
    }
    seen.add(day);
    const lat = Number(row.lat);
    const lng = Number(row.lng);
    const address = typeof row.address === 'string' ? row.address.trim() : '';
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return { error: '위도가 올바르지 않습니다.' };
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      return { error: '경도가 올바르지 않습니다.' };
    }
    if (lat === 0 && lng === 0) {
      return { error: '주소 검색이나 지도로 위치를 지정해 주세요.' };
    }
    if (!address) {
      return { error: '주소가 비어 있습니다.' };
    }
    const note =
      typeof row.location_note === 'string'
        ? row.location_note.trim() || null
        : row.location_note === null
          ? null
          : undefined;
    days.push({
      day_of_week: day,
      lat,
      lng,
      address,
      location_note: note ?? null,
    });
  }
  return days;
}

export const MAX_STORE_PHOTOS = 5;
const MAX_PHOTO_URL_LENGTH = 1000;

/** 저장된 JSON 배열을 읽고, 없으면 기존 photo_url 한 장으로 대체 */
export function parsePhotoUrls(
  raw: string | null | undefined,
  fallback: string | null | undefined
): string[] {
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((v): v is string => typeof v === 'string' && v.trim() !== '')
          .slice(0, MAX_STORE_PHOTOS);
      }
    } catch {
      // 손상된 값은 fallback 사용
    }
  }
  return fallback?.trim() ? [fallback.trim()] : [];
}

export function normalizePhotoUrls(input: unknown): string[] {
  if (!Array.isArray(input)) throw new Error('INVALID_PHOTO_URLS');
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const value of input) {
    if (typeof value !== 'string') throw new Error('INVALID_PHOTO_URLS');
    const url = value.trim();
    if (!url) continue;
    if (url.length > MAX_PHOTO_URL_LENGTH || !/^https?:\/\//i.test(url)) {
      throw new Error('INVALID_PHOTO_URLS');
    }
    if (seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  if (urls.length > MAX_STORE_PHOTOS) throw new Error('TOO_MANY_PHOTOS');
  return urls;
}

function omitPhotoUrls<T extends { photo_urls?: unknown }>(row: T): Omit<T, 'photo_urls'> {
  const { photo_urls: _omit, ...rest } = row;
  return rest;
}

type StoreWithLocation = StoreRow & {
  lat: number;
  lng: number;
  address: string;
  location_note: string | null;
  location_updated_at: string;
};

const D1_IN_CHUNK = 80;

function chunkIds<T>(ids: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < ids.length; i += size) {
    chunks.push(ids.slice(i, i + size));
  }
  return chunks;
}

type HourRow = {
  store_id: string;
  open_time: string | null;
  close_time: string | null;
  is_closed: number;
};

type ExceptionRow = {
  store_id: string;
  is_closed: number;
  open_time: string | null;
  close_time: string | null;
};

type MenuNameRow = {
  store_id: string;
  name: string;
  sort_order: number;
};

async function batchBusinessHours(
  db: Env['DB'],
  storeIds: string[],
  dayOfWeek: number
): Promise<Map<string, HourRow>> {
  const map = new Map<string, HourRow>();
  if (storeIds.length === 0) return map;

  for (const chunk of chunkIds(storeIds, D1_IN_CHUNK)) {
    const placeholders = chunk.map(() => '?').join(', ');
    const rows = await db
      .prepare(
        `SELECT store_id, open_time, close_time, is_closed
         FROM business_hours
         WHERE day_of_week = ? AND store_id IN (${placeholders})`
      )
      .bind(dayOfWeek, ...chunk)
      .all<HourRow>();
    for (const row of rows.results ?? []) {
      map.set(row.store_id, row);
    }
  }
  return map;
}

async function batchScheduleExceptions(
  db: Env['DB'],
  storeIds: string[],
  dateStr: string
): Promise<Map<string, ExceptionRow>> {
  const map = new Map<string, ExceptionRow>();
  if (storeIds.length === 0) return map;

  for (const chunk of chunkIds(storeIds, D1_IN_CHUNK)) {
    const placeholders = chunk.map(() => '?').join(', ');
    const rows = await db
      .prepare(
        `SELECT store_id, is_closed, open_time, close_time
         FROM schedule_exceptions
         WHERE date = ? AND store_id IN (${placeholders})`
      )
      .bind(dateStr, ...chunk)
      .all<ExceptionRow>();
    for (const row of rows.results ?? []) {
      map.set(row.store_id, row);
    }
  }
  return map;
}

function menuSummaryFromRows(rows: MenuNameRow[]): Map<string, string | null> {
  const perStore = new Map<string, string[]>();
  for (const row of rows) {
    const list = perStore.get(row.store_id) ?? [];
    if (list.length < 3) {
      list.push(row.name);
      perStore.set(row.store_id, list);
    }
  }
  const map = new Map<string, string | null>();
  for (const [storeId, names] of perStore) {
    map.set(storeId, names.length ? names.join(' · ') : null);
  }
  return map;
}

async function batchMenuSummaries(
  db: Env['DB'],
  storeIds: string[]
): Promise<Map<string, string | null>> {
  if (storeIds.length === 0) return new Map();

  const allRows: MenuNameRow[] = [];
  for (const chunk of chunkIds(storeIds, D1_IN_CHUNK)) {
    const placeholders = chunk.map(() => '?').join(', ');
    const rows = await db
      .prepare(
        `SELECT store_id, name, sort_order
         FROM menus
         WHERE is_available = 1 AND store_id IN (${placeholders})
         ORDER BY store_id, sort_order ASC`
      )
      .bind(...chunk)
      .all<MenuNameRow>();
    if (rows.results?.length) {
      allRows.push(...rows.results);
    }
  }
  return menuSummaryFromRows(allRows);
}

export async function listNearbyStores(
  env: Env,
  opts: {
    lat: number;
    lng: number;
    category?: StoreCategory | 'all';
    radiusM?: number;
    /** 0=일 … 6=토. 해당 요일 운영(휴무 아님)만 반환 */
    dayOfWeek?: number;
    excludeStale?: boolean;
    /** 기기 클라이언트 ID — 있으면 liked 여부 포함 */
    clientId?: string;
  }
): Promise<NearbyStoreResult[]> {
  const staleDays = Number(env.LOCATION_STALE_DAYS || '14');
  const radiusM = opts.radiusM ?? 5000;
  const seoul = seoulCalendar();
  const dayOfWeek =
    opts.dayOfWeek != null && opts.dayOfWeek >= 0 && opts.dayOfWeek <= 6
      ? opts.dayOfWeek
      : seoul.dayOfWeek;
  const isSelectedToday = dayOfWeek === seoul.dayOfWeek;
  const dayLabel = DAY_LABELS[dayOfWeek];

  // 반경 밖은 SQL에서 먼저 잘라 전체 매장 풀스캔을 피한다
  const latDelta = radiusM / 111_320;
  const cosLat = Math.cos((opts.lat * Math.PI) / 180);
  const lngDelta = radiusM / (111_320 * Math.max(0.2, Math.abs(cosLat)));
  const minLat = opts.lat - latDelta;
  const maxLat = opts.lat + latDelta;
  const minLng = opts.lng - lngDelta;
  const maxLng = opts.lng + lngDelta;

  type NearbyRow = StoreWithLocation & {
    open_time: string | null;
    close_time: string | null;
  };

  let query = `
    SELECT
      s.id,
      s.name,
      s.category,
      s.description,
      s.photo_url,
      s.status,
      s.business_status,
      s.created_at,
      s.like_count,
      s.verify_count,
      l.lat,
      l.lng,
      l.address,
      l.location_note,
      l.updated_at AS location_updated_at,
      bh.open_time,
      bh.close_time
    FROM stores s
    INNER JOIN store_day_locations l
      ON l.store_id = s.id
      AND l.day_of_week = ?
    INNER JOIN business_hours bh
      ON bh.store_id = s.id
      AND bh.day_of_week = ?
      AND bh.is_closed = 0
      AND bh.open_time IS NOT NULL
      AND bh.close_time IS NOT NULL
    WHERE s.status = 'active'
      AND l.lat BETWEEN ? AND ?
      AND l.lng BETWEEN ? AND ?
  `;
  const binds: (string | number)[] = [
    dayOfWeek,
    dayOfWeek,
    minLat,
    maxLat,
    minLng,
    maxLng,
  ];

  if (opts.category && opts.category !== 'all') {
    query += ` AND s.category = ?`;
    binds.push(opts.category);
  } else {
    // 기본(전체) 노출에서는 붕어빵·잉어빵 제외 — 해당 칩 선택 시에만 표시
    query += ` AND s.category != ?`;
    binds.push('bungeoppang');
  }

  const rows = await env.DB.prepare(query).bind(...binds).all<NearbyRow>();

  type Candidate = NearbyRow & {
    distance_m: number;
    location_stale: boolean;
  };

  const candidates: Candidate[] = [];
  for (const row of rows.results ?? []) {
    const distance_m = Math.round(
      haversineMeters(opts.lat, opts.lng, row.lat, row.lng)
    );
    if (distance_m > radiusM) continue;

    const location_stale = isLocationStale(row.location_updated_at, staleDays);
    if (opts.excludeStale && location_stale) continue;

    candidates.push({ ...row, distance_m, location_stale });
  }

  if (candidates.length === 0) {
    return [];
  }

  const storeIds = candidates.map((c) => c.id);

  const [exceptionsByStore, menuSummariesByStore, todayVerifyCounts] =
    await Promise.all([
      isSelectedToday
        ? batchScheduleExceptions(env.DB, storeIds, seoul.dateStr)
        : Promise.resolve(new Map<string, ExceptionRow>()),
      batchMenuSummaries(env.DB, storeIds),
      getTodayVerifyCounts(env, storeIds).catch((err: unknown) => {
        console.error(
          JSON.stringify({
            level: 'warn',
            message: 'today_verify_count_failed',
            detail: err instanceof Error ? err.message : 'unknown',
          })
        );
        return new Map<string, number>();
      }),
    ]);

  const results: NearbyStoreResult[] = [];

  for (const row of candidates) {
    const exception = isSelectedToday
      ? (exceptionsByStore.get(row.id) ?? null)
      : null;

    // 선택한 요일에 운영하는 곳만 목록에 포함
    let is_closed_on_day = false;
    let today_hours_label: string | null = null;
    let effectiveOpen: string | null = null;
    let effectiveClose: string | null = null;

    if (exception) {
      if (exception.is_closed || !exception.open_time || !exception.close_time) {
        is_closed_on_day = true;
        today_hours_label = `${dayLabel} 휴무`;
      } else {
        effectiveOpen = exception.open_time;
        effectiveClose = exception.close_time;
        today_hours_label = `${dayLabel} ${exception.open_time}~${exception.close_time}`;
      }
    } else if (!row.open_time || !row.close_time) {
      is_closed_on_day = true;
      today_hours_label = `${dayLabel} 휴무`;
    } else {
      effectiveOpen = row.open_time;
      effectiveClose = row.close_time;
      today_hours_label = `${dayLabel} ${row.open_time}~${row.close_time}`;
    }

    if (is_closed_on_day) {
      continue;
    }

    const is_open_now =
      isSelectedToday &&
      isOpenAtMinutes(effectiveOpen, effectiveClose, seoul.minutesOfDay);

    const menu_summary = menuSummariesByStore.get(row.id) ?? null;

    results.push({
      id: row.id,
      name: row.name,
      category: row.category,
      description: row.description,
      photo_url: row.photo_url,
      status: row.status,
      business_status: row.business_status,
      created_at: row.created_at,
      lat: row.lat,
      lng: row.lng,
      address: row.address,
      location_note: row.location_note,
      location_updated_at: row.location_updated_at,
      distance_m: row.distance_m,
      location_stale: row.location_stale,
      menu_summary,
      today_hours_label,
      is_closed_on_day,
      is_open_now,
      like_count: Number(row.like_count ?? 0),
      verify_count: Number(row.verify_count ?? 0),
      today_verify_count: todayVerifyCounts.get(row.id) ?? 0,
    });
  }

  if (opts.clientId && results.length > 0) {
    const ids = results.map((r) => r.id);
    const [likedResult, verifiedResult] = await Promise.allSettled([
      getLikedStoreIds(env, opts.clientId, ids),
      getVerifiedStoreIds(env, opts.clientId, ids),
    ]);

    if (likedResult.status === 'fulfilled') {
      for (const item of results) {
        item.liked = likedResult.value.has(item.id);
      }
    } else {
      console.error(
        JSON.stringify({
          level: 'warn',
          message: 'liked_lookup_failed',
          detail:
            likedResult.reason instanceof Error
              ? likedResult.reason.message
              : 'unknown',
        })
      );
      for (const item of results) {
        item.liked = false;
      }
    }

    if (verifiedResult.status === 'fulfilled') {
      for (const item of results) {
        item.verified = verifiedResult.value.has(item.id);
      }
    } else {
      console.error(
        JSON.stringify({
          level: 'warn',
          message: 'verified_lookup_failed',
          detail:
            verifiedResult.reason instanceof Error
              ? verifiedResult.reason.message
              : 'unknown',
        })
      );
      for (const item of results) {
        item.verified = false;
      }
    }
  }

  results.sort((a, b) => a.distance_m - b.distance_m);
  return results;
}

export async function getStoreById(
  env: Env,
  id: string,
  userLat?: number,
  userLng?: number,
  clientId?: string,
  dayOfWeek?: number
) {
  const staleDays = Number(env.LOCATION_STALE_DAYS || '14');
  const seoul = seoulCalendar();
  const day =
    dayOfWeek != null && dayOfWeek >= 0 && dayOfWeek <= 6
      ? dayOfWeek
      : seoul.dayOfWeek;
  const row = await env.DB.prepare(
    `SELECT
      s.*,
      COALESCE(dl.lat, l.lat) AS lat,
      COALESCE(dl.lng, l.lng) AS lng,
      COALESCE(dl.address, l.address) AS address,
      COALESCE(dl.location_note, l.location_note) AS location_note,
      COALESCE(dl.updated_at, l.updated_at) AS location_updated_at
    FROM stores s
    INNER JOIN store_locations l ON l.store_id = s.id
    LEFT JOIN store_day_locations dl
      ON dl.store_id = s.id AND dl.day_of_week = ?
    WHERE s.id = ?`
  )
    .bind(day, id)
    .first<StoreWithLocation>();

  if (!row) return null;

  let distance_m: number | null = null;
  if (userLat != null && userLng != null) {
    distance_m = Math.round(haversineMeters(userLat, userLng, row.lat, row.lng));
  }

  const [todayCounts, verifiedIds] = await Promise.all([
    getTodayVerifyCounts(env, [id]),
    clientId ? getVerifiedStoreIds(env, clientId, [id]) : Promise.resolve(null),
  ]);

  return {
    ...omitPhotoUrls(row),
    photo_urls: parsePhotoUrls(row.photo_urls, row.photo_url),
    distance_m,
    location_stale: isLocationStale(row.location_updated_at, staleDays),
    verify_count: Number(row.verify_count ?? 0),
    today_verify_count: todayCounts.get(id) ?? 0,
    verified: verifiedIds ? verifiedIds.has(id) : false,
  };
}

export async function getMenus(env: Env, storeId: string): Promise<MenuRow[]> {
  const result = await env.DB.prepare(
    `SELECT * FROM menus WHERE store_id = ? ORDER BY sort_order ASC, id ASC`
  )
    .bind(storeId)
    .all<MenuRow>();
  return result.results ?? [];
}

export async function getHours(env: Env, storeId: string) {
  const hours = await env.DB.prepare(
    `SELECT * FROM business_hours WHERE store_id = ? ORDER BY day_of_week ASC`
  )
    .bind(storeId)
    .all<BusinessHourRow>();

  const todayStr = new Date().toISOString().slice(0, 10);
  const exception = await env.DB.prepare(
    `SELECT * FROM schedule_exceptions WHERE store_id = ? AND date = ?`
  )
    .bind(storeId, todayStr)
    .first<ScheduleExceptionRow>();

  return {
    hours: (hours.results ?? []).map((h) => ({
      ...h,
      day_label: DAY_LABELS[h.day_of_week],
      is_closed: Boolean(h.is_closed),
    })),
    today_exception: exception
      ? {
          ...exception,
          is_closed: Boolean(exception.is_closed),
        }
      : null,
  };
}

export async function updateStoreLocation(
  env: Env,
  storeId: string,
  body: {
    lat: number;
    lng: number;
    address: string;
    location_note?: string | null;
  }
) {
  const existing = await env.DB.prepare(
    `SELECT store_id FROM store_locations WHERE store_id = ?`
  )
    .bind(storeId)
    .first<StoreLocationRow>();

  if (!existing) {
    await env.DB.prepare(
      `INSERT INTO store_locations (store_id, lat, lng, address, location_note, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        storeId,
        body.lat,
        body.lng,
        body.address,
        body.location_note ?? null
      )
      .run();
  } else {
    await env.DB.prepare(
      `UPDATE store_locations
       SET lat = ?, lng = ?, address = ?, location_note = ?, updated_at = datetime('now')
       WHERE store_id = ?`
    )
      .bind(
        body.lat,
        body.lng,
        body.address,
        body.location_note ?? null,
        storeId
      )
      .run();
  }

  return env.DB.prepare(`SELECT * FROM store_locations WHERE store_id = ?`)
    .bind(storeId)
    .first<StoreLocationRow>();
}

export async function getStoreDayLocations(
  env: Env,
  storeId: string
): Promise<StoreDayLocationRow[]> {
  const result = await env.DB.prepare(
    `SELECT * FROM store_day_locations WHERE store_id = ?`
  )
    .bind(storeId)
    .all<StoreDayLocationRow>();
  const rows = result.results ?? [];
  const orderIndex = (day: number) => {
    const i = WEEKDAY_ORDER.findIndex((d) => d === day);
    return i === -1 ? 99 : i;
  };
  rows.sort((a, b) => orderIndex(a.day_of_week) - orderIndex(b.day_of_week));
  return rows;
}

/** 요일별 위치를 통째로 교체하고, 대표 위치(store_locations)도 맞춘다. */
export async function replaceStoreDayLocations(
  env: Env,
  storeId: string,
  days: DayLocationInput[]
) {
  await env.DB.prepare(`DELETE FROM store_day_locations WHERE store_id = ?`)
    .bind(storeId)
    .run();

  for (const day of days) {
    await env.DB.prepare(
      `INSERT INTO store_day_locations (
         store_id, day_of_week, lat, lng, address, location_note, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        storeId,
        day.day_of_week,
        day.lat,
        day.lng,
        day.address,
        day.location_note ?? null
      )
      .run();
  }

  const primary = pickPrimaryDayLocation(days);
  await updateStoreLocation(env, storeId, {
    lat: primary.lat,
    lng: primary.lng,
    address: primary.address,
    location_note: primary.location_note ?? null,
  });

  return getStoreDayLocations(env, storeId);
}

export async function updateStoreHours(
  env: Env,
  storeId: string,
  hours: Array<{
    day_of_week: number;
    open_time?: string | null;
    close_time?: string | null;
    is_closed: boolean;
  }>
) {
  for (const h of hours) {
    await env.DB.prepare(
      `INSERT INTO business_hours (store_id, day_of_week, open_time, close_time, is_closed)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(store_id, day_of_week) DO UPDATE SET
         open_time = excluded.open_time,
         close_time = excluded.close_time,
         is_closed = excluded.is_closed`
    )
      .bind(
        storeId,
        h.day_of_week,
        h.is_closed ? null : h.open_time ?? null,
        h.is_closed ? null : h.close_time ?? null,
        h.is_closed ? 1 : 0
      )
      .run();
  }

  return getHours(env, storeId);
}

/** 월~일 동일 운영시간. closedDays는 휴무(앱에 '휴무' 표시). */
export async function setUnifiedStoreHours(
  env: Env,
  storeId: string,
  openTime: string,
  closeTime: string,
  closedDays: number[] = []
) {
  const closed = new Set(
    closedDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
  );
  const hours = [0, 1, 2, 3, 4, 5, 6].map((day_of_week) => {
    const is_closed = closed.has(day_of_week);
    return {
      day_of_week,
      open_time: is_closed ? null : openTime,
      close_time: is_closed ? null : closeTime,
      is_closed,
    };
  });
  return updateStoreHours(env, storeId, hours);
}

/** 시·도 접두 (address LIKE 필터용) */
export const KOREA_REGIONS = [
  '서울특별시',
  '부산광역시',
  '대구광역시',
  '인천광역시',
  '광주광역시',
  '대전광역시',
  '울산광역시',
  '세종특별자치시',
  '경기도',
  '강원특별자치도',
  '강원도',
  '충청북도',
  '충청남도',
  '전북특별자치도',
  '전라북도',
  '전라남도',
  '경상북도',
  '경상남도',
  '제주특별자치도',
] as const;

export type AdminStoreListItem = StoreRow & {
  lat: number | null;
  lng: number | null;
  address: string | null;
  location_note: string | null;
  location_updated_at: string | null;
  region: string | null;
  menu_summary: string | null;
};

function extractRegion(address: string | null | undefined): string | null {
  if (!address) return null;
  for (const region of KOREA_REGIONS) {
    if (address.startsWith(region)) return region;
  }
  const first = address.trim().split(/\s+/)[0];
  return first || null;
}

export async function listAdminStores(
  env: Env,
  opts: {
    region?: string;
    category?: StoreCategory;
    status?: StoreStatus;
    q?: string;
    page?: number;
    limit?: number;
  }
): Promise<{ items: AdminStoreListItem[]; total: number; page: number; limit: number }> {
  const page = Math.max(1, opts.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts.limit ?? 50));
  const offset = (page - 1) * limit;

  const where: string[] = [];
  const binds: (string | number)[] = [];

  if (opts.region) {
    where.push(`l.address LIKE ?`);
    binds.push(`${opts.region}%`);
  }
  if (opts.category) {
    where.push(`s.category = ?`);
    binds.push(opts.category);
  }
  if (opts.status) {
    where.push(`s.status = ?`);
    binds.push(opts.status);
  }
  if (opts.q) {
    where.push(`s.name LIKE ?`);
    binds.push(`%${opts.q}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total
     FROM stores s
     LEFT JOIN store_locations l ON l.store_id = s.id
     ${whereSql}`
  )
    .bind(...binds)
    .first<{ total: number }>();

  const total = Number(countRow?.total ?? 0);

  const rows = await env.DB.prepare(
    `SELECT
      s.*,
      l.lat,
      l.lng,
      l.address,
      l.location_note,
      l.updated_at AS location_updated_at,
      (
        SELECT GROUP_CONCAT(name, ' · ')
        FROM (
          SELECT name FROM menus
          WHERE store_id = s.id AND is_available = 1
          ORDER BY sort_order ASC
          LIMIT 3
        )
      ) AS menu_summary
     FROM stores s
     LEFT JOIN store_locations l ON l.store_id = s.id
     ${whereSql}
     ORDER BY s.created_at DESC
     LIMIT ? OFFSET ?`
  )
    .bind(...binds, limit, offset)
    .all<
      StoreRow & {
        lat: number | null;
        lng: number | null;
        address: string | null;
        location_note: string | null;
        location_updated_at: string | null;
        menu_summary: string | null;
      }
    >();

  const items: AdminStoreListItem[] = (rows.results ?? []).map((row) => ({
    ...omitPhotoUrls(row),
    region: extractRegion(row.address),
    like_count: Number(row.like_count ?? 0),
  }));

  return { items, total, page, limit };
}

export async function getAdminStoreDetail(env: Env, id: string) {
  const store = await getStoreById(env, id);
  if (!store) return null;
  const [menus, hoursData, dayLocations] = await Promise.all([
    getMenus(env, id),
    getHours(env, id),
    getStoreDayLocations(env, id),
  ]);
  const openDays = hoursData.hours.filter((h) => !h.is_closed && h.open_time);
  const unifiedOpen = openDays[0]?.open_time ?? null;
  const unifiedClose = openDays[0]?.close_time ?? null;
  return {
    ...store,
    region: extractRegion(store.address),
    menus,
    hours: hoursData.hours,
    open_time: unifiedOpen,
    close_time: unifiedClose,
    day_locations: dayLocations,
    today_exception: hoursData.today_exception,
  };
}

export type CreateStoreInput = {
  name: string;
  category: StoreCategory;
  lat: number;
  lng: number;
  address: string;
  description?: string | null;
  photo_url?: string | null;
  /** 순서대로 최대 5장, 첫 장이 photo_url(썸네일)이 된다 */
  photo_urls?: string[];
  location_note?: string | null;
  business_status?: BusinessStatus;
  status?: StoreStatus;
  menus?: Array<{ name: string; price: number; photo_url?: string | null }>;
  hours?: Array<{
    day_of_week: number;
    open_time?: string | null;
    close_time?: string | null;
    is_closed: boolean;
  }>;
  /** 요일별 위치. 있으면 대표 lat/address 대신 이걸 기준으로 저장 */
  day_locations?: DayLocationInput[];
  /** 영업 요일 공통 운영시간 */
  open_time?: string | null;
  close_time?: string | null;
  /** 휴무 요일(0=일…6=토). 앱에 '휴무'로 표시 */
  closed_days?: number[];
};

export async function createStore(env: Env, input: CreateStoreInput) {
  const id = `store-${crypto.randomUUID()}`;
  const businessStatus = input.business_status ?? 'unknown';
  const status = input.status ?? 'active';
  const photoUrls =
    input.photo_urls ?? (input.photo_url?.trim() ? [input.photo_url.trim()] : []);

  const dayLocations =
    input.day_locations?.length
      ? input.day_locations
      : WEEKDAY_ORDER.map((day_of_week) => ({
          day_of_week,
          lat: input.lat,
          lng: input.lng,
          address: input.address.trim(),
          location_note: input.location_note?.trim() || null,
        }));
  const primary = pickPrimaryDayLocation(dayLocations);

  await env.DB.prepare(
    `INSERT INTO stores (id, name, category, description, photo_url, photo_urls, status, business_status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
  )
    .bind(
      id,
      input.name.trim(),
      input.category,
      input.description?.trim() || null,
      photoUrls[0] ?? null,
      photoUrls.length ? JSON.stringify(photoUrls) : null,
      status,
      businessStatus
    )
    .run();

  await replaceStoreDayLocations(env, id, dayLocations);

  // replaceStoreDayLocations가 store_locations도 쓰지만, primary는 명시적으로 맞춤
  await updateStoreLocation(env, id, {
    lat: primary.lat,
    lng: primary.lng,
    address: primary.address,
    location_note: primary.location_note ?? null,
  });

  if (input.menus?.length) {
    let sort = 0;
    for (const menu of input.menus) {
      const name = menu.name?.trim();
      if (!name) continue;
      await env.DB.prepare(
        `INSERT INTO menus (store_id, name, price, photo_url, is_available, sort_order)
         VALUES (?, ?, ?, ?, 1, ?)`
      )
        .bind(id, name, Math.max(0, Math.round(menu.price) || 0), menu.photo_url ?? null, sort)
        .run();
      sort += 1;
    }
  }

  if (input.open_time && input.close_time) {
    await setUnifiedStoreHours(
      env,
      id,
      input.open_time,
      input.close_time,
      input.closed_days ?? []
    );
  } else if (input.hours?.length) {
    await updateStoreHours(env, id, input.hours);
  }

  return getAdminStoreDetail(env, id);
}

export type UpdateStoreInput = {
  name?: string;
  category?: StoreCategory;
  description?: string | null;
  photo_url?: string | null;
  photo_urls?: string[];
  status?: StoreStatus;
  business_status?: BusinessStatus;
  lat?: number;
  lng?: number;
  address?: string;
  location_note?: string | null;
  menus?: Array<{ name: string; price: number; photo_url?: string | null }>;
  day_locations?: DayLocationInput[];
  open_time?: string | null;
  close_time?: string | null;
  closed_days?: number[];
};

export async function updateStore(
  env: Env,
  id: string,
  input: UpdateStoreInput
) {
  const existing = await env.DB.prepare(`SELECT id FROM stores WHERE id = ?`)
    .bind(id)
    .first<{ id: string }>();
  if (!existing) return null;

  const fields: string[] = [];
  const binds: (string | number | null)[] = [];

  if (input.name != null) {
    fields.push('name = ?');
    binds.push(input.name.trim());
  }
  if (input.category != null) {
    fields.push('category = ?');
    binds.push(input.category);
  }
  if (input.description !== undefined) {
    fields.push('description = ?');
    binds.push(input.description?.trim() || null);
  }
  if (input.photo_urls !== undefined) {
    fields.push('photo_url = ?', 'photo_urls = ?');
    binds.push(
      input.photo_urls[0] ?? null,
      input.photo_urls.length ? JSON.stringify(input.photo_urls) : null
    );
  } else if (input.photo_url !== undefined) {
    const url = input.photo_url?.trim() || null;
    fields.push('photo_url = ?', 'photo_urls = ?');
    binds.push(url, url ? JSON.stringify([url]) : null);
  }
  if (input.status != null) {
    fields.push('status = ?');
    binds.push(input.status);
  }
  if (input.business_status != null) {
    fields.push('business_status = ?');
    binds.push(input.business_status);
  }

  if (fields.length) {
    await env.DB.prepare(`UPDATE stores SET ${fields.join(', ')} WHERE id = ?`)
      .bind(...binds, id)
      .run();
  }

  if (input.day_locations?.length) {
    await replaceStoreDayLocations(env, id, input.day_locations);
  } else {
    const hasLocationUpdate =
      input.lat != null ||
      input.lng != null ||
      input.address != null ||
      input.location_note !== undefined;

    if (hasLocationUpdate) {
      const current = await env.DB.prepare(
        `SELECT * FROM store_locations WHERE store_id = ?`
      )
        .bind(id)
        .first<StoreLocationRow>();

      const lat = input.lat ?? current?.lat;
      const lng = input.lng ?? current?.lng;
      const address = input.address?.trim() ?? current?.address;
      const location_note =
        input.location_note !== undefined
          ? input.location_note?.trim() || null
          : current?.location_note ?? null;

      if (lat == null || lng == null || !address) {
        throw new Error('LOCATION_INCOMPLETE');
      }

      await updateStoreLocation(env, id, {
        lat,
        lng,
        address,
        location_note,
      });
    }
  }

  if (input.open_time && input.close_time) {
    await setUnifiedStoreHours(
      env,
      id,
      input.open_time,
      input.close_time,
      input.closed_days ?? []
    );
  }

  if (input.menus) {
    await env.DB.prepare(`DELETE FROM menus WHERE store_id = ?`).bind(id).run();
    let sort = 0;
    for (const menu of input.menus) {
      const name = menu.name?.trim();
      if (!name) continue;
      await env.DB.prepare(
        `INSERT INTO menus (store_id, name, price, photo_url, is_available, sort_order)
         VALUES (?, ?, ?, ?, 1, ?)`
      )
        .bind(id, name, Math.max(0, Math.round(menu.price) || 0), menu.photo_url ?? null, sort)
        .run();
      sort += 1;
    }
  }

  return getAdminStoreDetail(env, id);
}

export async function listRegionsWithCounts(env: Env) {
  const rows = await env.DB.prepare(
    `SELECT address FROM store_locations WHERE address IS NOT NULL AND address != ''`
  ).all<{ address: string }>();

  const counts = new Map<string, number>();
  for (const row of rows.results ?? []) {
    const region = extractRegion(row.address) ?? '기타';
    counts.set(region, (counts.get(region) ?? 0) + 1);
  }

  const known = KOREA_REGIONS.map((name) => ({
    name,
    count: counts.get(name) ?? 0,
  })).filter((r) => r.count > 0);

  const knownSet = new Set<string>(KOREA_REGIONS);
  const extras = [...counts.entries()]
    .filter(([name]) => !knownSet.has(name))
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return [...known, ...extras];
}
