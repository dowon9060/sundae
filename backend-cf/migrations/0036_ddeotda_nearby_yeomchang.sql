-- 떴다 오늘은순대(염창중) 500m 이내 트럭
-- 출처: ddeotda.vercel.app nearby list around /t/118ca1a0-...
-- 영업시간은 페이지에 요일만 있어 17:00~22:00으로 둔다.

INSERT OR IGNORE INTO stores (id, name, category, description, photo_url, photo_urls, status, business_status) VALUES
  (
    'store-alchan-gamasot-yeomchang-gwanum',
    '알찬가마솥순대(관음삼성)',
    'sundae',
    '매주 화요일 관음삼성아파트 앞 횡단보도. 떴다 1922a5e9. 당근 후기: 찰·토종·김치순대',
    NULL,
    NULL,
    'active',
    'expected'
  ),
  (
    'store-donkkas-yeomchang-woosung',
    '돈까스 트럭(한강우성)',
    'other',
    '매주 목요일 한강우성1차아파트 앞. 떴다 e172ca66',
    NULL,
    NULL,
    'active',
    'expected'
  ),
  (
    'store-jusik-dakgangjeong-yeomchang',
    '주식이 닭강정(한강우성)',
    'chicken',
    '매주 화요일 한강우성1차 아파트 앞(염경초등학교 옆). 떴다 ee5c8da4',
    NULL,
    NULL,
    'active',
    'expected'
  ),
  (
    'store-baekam-sundae-yeomchang-church',
    '백암순대(염창교회)',
    'sundae',
    '매주 금요일 염창교회 앞. 순대·곱창. 떴다 a95e244d',
    NULL,
    NULL,
    'active',
    'expected'
  ),
  (
    'store-hwasan-kkochi-yeomchang-church',
    '화산꼬치(염창교회)',
    'dakkochi',
    '매주 금요일 염창교회 앞. 떴다 0421e922',
    'https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/0421e922-c8e1-4bf4-823e-9a779d0ec3e0/1790942723216.jpg',
    json_array('https://eqidooefykpitdoonnnt.supabase.co/storage/v1/object/public/truck-photos/0421e922-c8e1-4bf4-823e-9a779d0ec3e0/1790942723216.jpg'),
    'active',
    'expected'
  );

INSERT OR IGNORE INTO store_locations (store_id, lat, lng, address, location_note, updated_at) VALUES
  (
    'store-alchan-gamasot-yeomchang-gwanum',
    37.5526626540692,
    126.86970838912,
    '서울특별시 강서구 염창동',
    '관음삼성아파트 앞 횡단보도(화)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-donkkas-yeomchang-woosung',
    37.5556055859772,
    126.870778413961,
    '서울특별시 강서구 염창동',
    '한강우성1차아파트 앞(목)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-jusik-dakgangjeong-yeomchang',
    37.5556100785672,
    126.87076708885,
    '서울특별시 강서구 염창동',
    '한강우성1차 아파트 앞·염경초 옆(화)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-baekam-sundae-yeomchang-church',
    37.5502690232945,
    126.870408523403,
    '서울특별시 강서구 염창동',
    '염창교회 앞(금)',
    '2026-11-28T00:00:00.000Z'
  ),
  (
    'store-hwasan-kkochi-yeomchang-church',
    37.550266599927,
    126.870252925105,
    '서울특별시 강서구 염창동',
    '염창교회 앞(금)',
    '2026-11-28T00:00:00.000Z'
  );

DELETE FROM business_hours WHERE store_id IN (
  'store-alchan-gamasot-yeomchang-gwanum',
  'store-donkkas-yeomchang-woosung',
  'store-jusik-dakgangjeong-yeomchang',
  'store-baekam-sundae-yeomchang-church',
  'store-hwasan-kkochi-yeomchang-church'
);

INSERT INTO business_hours (store_id, day_of_week, open_time, close_time, is_closed) VALUES
  -- 알찬가마솥 관음삼성 (화=2)
  ('store-alchan-gamasot-yeomchang-gwanum', 0, NULL, NULL, 1),
  ('store-alchan-gamasot-yeomchang-gwanum', 1, NULL, NULL, 1),
  ('store-alchan-gamasot-yeomchang-gwanum', 2, '17:00', '22:00', 0),
  ('store-alchan-gamasot-yeomchang-gwanum', 3, NULL, NULL, 1),
  ('store-alchan-gamasot-yeomchang-gwanum', 4, NULL, NULL, 1),
  ('store-alchan-gamasot-yeomchang-gwanum', 5, NULL, NULL, 1),
  ('store-alchan-gamasot-yeomchang-gwanum', 6, NULL, NULL, 1),
  -- 돈까스 (목=4)
  ('store-donkkas-yeomchang-woosung', 0, NULL, NULL, 1),
  ('store-donkkas-yeomchang-woosung', 1, NULL, NULL, 1),
  ('store-donkkas-yeomchang-woosung', 2, NULL, NULL, 1),
  ('store-donkkas-yeomchang-woosung', 3, NULL, NULL, 1),
  ('store-donkkas-yeomchang-woosung', 4, '17:00', '22:00', 0),
  ('store-donkkas-yeomchang-woosung', 5, NULL, NULL, 1),
  ('store-donkkas-yeomchang-woosung', 6, NULL, NULL, 1),
  -- 주식이 닭강정 (화=2)
  ('store-jusik-dakgangjeong-yeomchang', 0, NULL, NULL, 1),
  ('store-jusik-dakgangjeong-yeomchang', 1, NULL, NULL, 1),
  ('store-jusik-dakgangjeong-yeomchang', 2, '17:00', '22:00', 0),
  ('store-jusik-dakgangjeong-yeomchang', 3, NULL, NULL, 1),
  ('store-jusik-dakgangjeong-yeomchang', 4, NULL, NULL, 1),
  ('store-jusik-dakgangjeong-yeomchang', 5, NULL, NULL, 1),
  ('store-jusik-dakgangjeong-yeomchang', 6, NULL, NULL, 1),
  -- 백암순대 (금=5)
  ('store-baekam-sundae-yeomchang-church', 0, NULL, NULL, 1),
  ('store-baekam-sundae-yeomchang-church', 1, NULL, NULL, 1),
  ('store-baekam-sundae-yeomchang-church', 2, NULL, NULL, 1),
  ('store-baekam-sundae-yeomchang-church', 3, NULL, NULL, 1),
  ('store-baekam-sundae-yeomchang-church', 4, NULL, NULL, 1),
  ('store-baekam-sundae-yeomchang-church', 5, '17:00', '22:00', 0),
  ('store-baekam-sundae-yeomchang-church', 6, NULL, NULL, 1),
  -- 화산꼬치 (금=5)
  ('store-hwasan-kkochi-yeomchang-church', 0, NULL, NULL, 1),
  ('store-hwasan-kkochi-yeomchang-church', 1, NULL, NULL, 1),
  ('store-hwasan-kkochi-yeomchang-church', 2, NULL, NULL, 1),
  ('store-hwasan-kkochi-yeomchang-church', 3, NULL, NULL, 1),
  ('store-hwasan-kkochi-yeomchang-church', 4, NULL, NULL, 1),
  ('store-hwasan-kkochi-yeomchang-church', 5, '17:00', '22:00', 0),
  ('store-hwasan-kkochi-yeomchang-church', 6, NULL, NULL, 1);
