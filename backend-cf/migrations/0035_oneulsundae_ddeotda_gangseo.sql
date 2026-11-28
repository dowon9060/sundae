-- 오늘은순대(@on_soondae) — 출처: ddeotda.vercel.app/t/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83
-- 차량번호 1092 / 현금·계좌이체 / 메뉴: 찹쌀 6천·모듬 9천·토종 8천·내장만 7천
-- 요일별 스팟을 각각 등록 (근처 검색용)

INSERT OR IGNORE INTO stores (id, name, category, description, photo_url, photo_urls, status, business_status) VALUES
  (
    'store-oneulsundae-yeomchang-ms',
    '오늘은순대(염창중)',
    'sundae',
    '매주 수요일 염창중학교 정문 앞 16:00~23:00. 떴다 118ca1a0. IG @on_soondae / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  ),
  (
    'store-oneulsundae-banghwa-meari',
    '오늘은순대(방화 메아리)',
    'sundae',
    '매주 월요일 방화동 메아리어린이공원 앞 16:00~23:00. 떴다 같은 사장님(@on_soondae) / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  ),
  (
    'store-oneulsundae-yeomchang-station',
    '오늘은순대(염창역)',
    'sundae',
    '매주 화요일 염창역 포미즈 병원 앞 16:00~23:00. 떴다 같은 사장님(@on_soondae) / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  ),
  (
    'store-oneulsundae-deungchon-ibk',
    '오늘은순대(등촌역)',
    'sundae',
    '매주 목요일 등촌역 4번 출구 IBK 기업은행 앞 16:00~23:00. 떴다 같은 사장님(@on_soondae) / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  ),
  (
    'store-oneulsundae-namubu-court',
    '오늘은순대(남부법원)',
    'sundae',
    '매주 금요일 남부법원 사거리(목동자생한방병원 건너편) 16:00~23:00. 떴다 같은 사장님(@on_soondae) / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  ),
  (
    'store-oneulsundae-sinjeong-goga',
    '오늘은순대(신정 고가)',
    'sundae',
    '매주 토요일 신정 고가교 밑(목동 현대아파트) 16:00~23:00. 떴다 같은 사장님(@on_soondae) / 차량 1092',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/118ca1a0-1b0f-4a0c-9e59-4ceec9228a83/1779523816930.jpeg'),
    'active',
    'expected'
  );

INSERT OR IGNORE INTO store_locations (store_id, lat, lng, address, location_note, updated_at) VALUES
  (
    'store-oneulsundae-yeomchang-ms',
    37.5529426,
    126.8718895,
    '서울특별시 강서구 염창동',
    '염창중학교 정문 앞(수)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-oneulsundae-banghwa-meari',
    37.5784309090684,
    126.814052889788,
    '서울특별시 강서구 방화동',
    '메아리어린이공원 앞(월)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-oneulsundae-yeomchang-station',
    37.546937517767,
    126.872417230372,
    '서울특별시 강서구 염창동',
    '염창역 포미즈 병원 앞(화)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-oneulsundae-deungchon-ibk',
    37.5495109952977,
    126.867309133822,
    '서울특별시 강서구 등촌동',
    '등촌역 4번 출구 IBK 기업은행 앞(목)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-oneulsundae-namubu-court',
    37.5223661360678,
    126.865335142905,
    '서울특별시 양천구 신정동',
    '남부법원 사거리·목동자생한방병원 건너편(금)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-oneulsundae-sinjeong-goga',
    37.5177918025715,
    126.876086592738,
    '서울특별시 양천구 신정동',
    '신정 고가교 밑·목동 현대아파트(토)',
    '2026-11-28T00:00:00.000Z'
  );

-- 메뉴 (동일)
DELETE FROM menus WHERE store_id IN (
  'store-oneulsundae-yeomchang-ms',
  'store-oneulsundae-banghwa-meari',
  'store-oneulsundae-yeomchang-station',
  'store-oneulsundae-deungchon-ibk',
  'store-oneulsundae-namubu-court',
  'store-oneulsundae-sinjeong-goga'
);

INSERT INTO menus (store_id, name, price, is_available, sort_order) VALUES
  ('store-oneulsundae-yeomchang-ms', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-yeomchang-ms', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-yeomchang-ms', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-yeomchang-ms', '내장만', 7000, 1, 4),
  ('store-oneulsundae-banghwa-meari', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-banghwa-meari', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-banghwa-meari', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-banghwa-meari', '내장만', 7000, 1, 4),
  ('store-oneulsundae-yeomchang-station', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-yeomchang-station', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-yeomchang-station', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-yeomchang-station', '내장만', 7000, 1, 4),
  ('store-oneulsundae-deungchon-ibk', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-deungchon-ibk', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-deungchon-ibk', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-deungchon-ibk', '내장만', 7000, 1, 4),
  ('store-oneulsundae-namubu-court', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-namubu-court', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-namubu-court', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-namubu-court', '내장만', 7000, 1, 4),
  ('store-oneulsundae-sinjeong-goga', '찹쌀순대', 6000, 1, 1),
  ('store-oneulsundae-sinjeong-goga', '모듬순대', 9000, 1, 2),
  ('store-oneulsundae-sinjeong-goga', '토종순대', 8000, 1, 3),
  ('store-oneulsundae-sinjeong-goga', '내장만', 7000, 1, 4);

DELETE FROM business_hours WHERE store_id IN (
  'store-oneulsundae-yeomchang-ms',
  'store-oneulsundae-banghwa-meari',
  'store-oneulsundae-yeomchang-station',
  'store-oneulsundae-deungchon-ibk',
  'store-oneulsundae-namubu-court',
  'store-oneulsundae-sinjeong-goga'
);

-- 0=일 … 6=토. 각 스팟은 해당 요일만 영업
INSERT INTO business_hours (store_id, day_of_week, open_time, close_time, is_closed) VALUES
  -- 염창중(수=3)
  ('store-oneulsundae-yeomchang-ms', 0, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-ms', 1, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-ms', 2, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-ms', 3, '16:00', '23:00', 0),
  ('store-oneulsundae-yeomchang-ms', 4, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-ms', 5, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-ms', 6, NULL, NULL, 1),
  -- 방화 메아리(월=1)
  ('store-oneulsundae-banghwa-meari', 0, NULL, NULL, 1),
  ('store-oneulsundae-banghwa-meari', 1, '16:00', '23:00', 0),
  ('store-oneulsundae-banghwa-meari', 2, NULL, NULL, 1),
  ('store-oneulsundae-banghwa-meari', 3, NULL, NULL, 1),
  ('store-oneulsundae-banghwa-meari', 4, NULL, NULL, 1),
  ('store-oneulsundae-banghwa-meari', 5, NULL, NULL, 1),
  ('store-oneulsundae-banghwa-meari', 6, NULL, NULL, 1),
  -- 염창역(화=2)
  ('store-oneulsundae-yeomchang-station', 0, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-station', 1, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-station', 2, '16:00', '23:00', 0),
  ('store-oneulsundae-yeomchang-station', 3, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-station', 4, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-station', 5, NULL, NULL, 1),
  ('store-oneulsundae-yeomchang-station', 6, NULL, NULL, 1),
  -- 등촌역(목=4)
  ('store-oneulsundae-deungchon-ibk', 0, NULL, NULL, 1),
  ('store-oneulsundae-deungchon-ibk', 1, NULL, NULL, 1),
  ('store-oneulsundae-deungchon-ibk', 2, NULL, NULL, 1),
  ('store-oneulsundae-deungchon-ibk', 3, NULL, NULL, 1),
  ('store-oneulsundae-deungchon-ibk', 4, '16:00', '23:00', 0),
  ('store-oneulsundae-deungchon-ibk', 5, NULL, NULL, 1),
  ('store-oneulsundae-deungchon-ibk', 6, NULL, NULL, 1),
  -- 남부법원(금=5)
  ('store-oneulsundae-namubu-court', 0, NULL, NULL, 1),
  ('store-oneulsundae-namubu-court', 1, NULL, NULL, 1),
  ('store-oneulsundae-namubu-court', 2, NULL, NULL, 1),
  ('store-oneulsundae-namubu-court', 3, NULL, NULL, 1),
  ('store-oneulsundae-namubu-court', 4, NULL, NULL, 1),
  ('store-oneulsundae-namubu-court', 5, '16:00', '23:00', 0),
  ('store-oneulsundae-namubu-court', 6, NULL, NULL, 1),
  -- 신정 고가(토=6)
  ('store-oneulsundae-sinjeong-goga', 0, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 1, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 2, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 3, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 4, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 5, NULL, NULL, 1),
  ('store-oneulsundae-sinjeong-goga', 6, '16:00', '23:00', 0);
