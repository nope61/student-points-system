-- 清空現有數據
DELETE FROM achievements;

-- 類別一：收藏家 (Collector Series)
-- Level 1: 積分獎勵
INSERT INTO achievements (code, name, description, category, conditionType, conditionValue, rewardLevel, rewardType, rewardAmount) VALUES
('COL_001', '新手上路', '獲得1個徽章', 'COLLECTOR', 'BADGE_COUNT', 1, 1, 'POINTS', 100),

-- Level 2: 鑰匙獎勵
('COL_002', '小有收藏', '獲得10個不同的徽章（品級不限）', 'COLLECTOR', 'BADGE_COUNT', 10, 2, 'BRONZE_KEY', 1),
('COL_003', '學術新星', '集齊[學術之道]4個Common徽章', 'COLLECTOR', 'SERIES_COMMON', 4, 2, 'BRONZE_KEY', 3),
('COL_004', '運動健將', '集齊[運動魂]4個Common徽章', 'COLLECTOR', 'SERIES_COMMON', 4, 2, 'BRONZE_KEY', 3),
('COL_005', '創意火花', '集齊[創意工坊]4個Common徽章', 'COLLECTOR', 'SERIES_COMMON', 4, 2, 'BRONZE_KEY', 3),
('COL_006', '服務之手', '集齊[服務之星]4個Common徽章', 'COLLECTOR', 'SERIES_COMMON', 4, 2, 'BRONZE_KEY', 3),
('COL_007', '探索足跡', '集齊[校園探索]4個Common徽章', 'COLLECTOR', 'SERIES_COMMON', 4, 2, 'BRONZE_KEY', 3),
('COL_008', '學術專家', '集齊[學術之道]全部10個徽章(Standard)', 'COLLECTOR', 'SERIES_COMPLETE', 10, 2, 'SILVER_KEY', 1),
('COL_009', '運動大師', '集齊[運動魂]全部10個徽章(Standard)', 'COLLECTOR', 'SERIES_COMPLETE', 10, 2, 'SILVER_KEY', 1),
('COL_010', '創意無限', '集齊[創意工坊]全部10個徽章(Standard)', 'COLLECTOR', 'SERIES_COMPLETE', 10, 2, 'SILVER_KEY', 1),
('COL_011', '服務領袖', '集齊[服務之星]全部10個徽章(Standard)', 'COLLECTOR', 'SERIES_COMPLETE', 10, 2, 'SILVER_KEY', 1),
('COL_012', '校園嚮導', '集齊[校園探索]全部10個徽章(Standard)', 'COLLECTOR', 'SERIES_COMPLETE', 10, 2, 'SILVER_KEY', 1),
('COL_013', '圖鑑完成50', '集齊[A至E系列]全部50個徽章(Standard)', 'COLLECTOR', 'BADGE_COUNT', 50, 2, 'GOLD_KEY', 1),
('COL_014', '傳奇收藏家', '集齊[頂級系列]全部6個徽章(Standard)', 'COLLECTOR', 'TOP_SERIES', 6, 2, 'GOLD_KEY', 3),

-- Level 3: 實體獎勵
('COL_015', '萬事通', '集齊全部20個Common徽章(Standard)', 'COLLECTOR', 'RARITY_COUNT', 20, 3, 'TIER_1', 1),
('COL_016', '非凡大師', '集齊全部15個Uncommon徽章(Standard)', 'COLLECTOR', 'RARITY_COUNT', 15, 3, 'TIER_2', 1),
('COL_017', '標準全圖鑑', '集齊全部56個徽章(Standard)', 'COLLECTOR', 'BADGE_COUNT', 56, 3, 'TIER_3', 1),

-- 類別二：鑑賞家 (Connoisseur Series)
('CON_001', '點石成金', '第一次合成1個[金色]徽章', 'CONNOISSEUR', 'GOLD_CRAFT', 1, 2, 'SILVER_KEY', 1),
('CON_002', '金光閃閃', '累計擁有10個不同的[金色]徽章', 'CONNOISSEUR', 'GOLD_COUNT', 10, 2, 'GOLD_KEY', 1),
('CON_003', '金色學者', '集齊[學術之道]全部10個徽章(金色)', 'CONNOISSEUR', 'GOLD_SERIES', 10, 2, 'GOLD_KEY', 3),
('CON_004', '彩虹之路', '第一次合成1個[彩虹]徽章', 'CONNOISSEUR', 'RAINBOW_CRAFT', 1, 2, 'GOLD_KEY', 1),
('CON_005', '彩虹收藏家', '累計擁有5個不同的[彩虹]徽章', 'CONNOISSEUR', 'RAINBOW_COUNT', 5, 2, 'GOLD_KEY', 3),
('CON_006', '虹彩天梯', '累計擁有20個不同的[彩虹]徽章', 'CONNOISSEUR', 'RAINBOW_COUNT', 20, 2, 'GOLD_KEY', 5),
('CON_007', '彩虹傳奇', '成功合成1個[彩虹]LEGENDARY徽章', 'CONNOISSEUR', 'RAINBOW_LEGENDARY', 1, 2, 'GOLD_KEY', 10),

-- 星塵系列
('CON_008', '天選之人', '透過「幸運突變」獲得1個[星塵]徽章', 'CONNOISSEUR', 'ASTRAL_MUTATION', 1, 2, 'GOLD_KEY', 1),
('CON_009', '星辰追逐者', '累計擁有5個不同的[星塵]徽章', 'CONNOISSEUR', 'ASTRAL_COUNT', 5, 2, 'GOLD_KEY', 5),
('CON_010', '星河領主', '累計擁有10個不同的[星塵]徽章', 'CONNOISSEUR', 'ASTRAL_COUNT', 10, 3, 'TIER_4', 10),
('CON_011', '星塵星座', '集齊[學術之道]全部10個徽章(星塵)', 'CONNOISSEUR', 'ASTRAL_SERIES', 10, 3, 'TIER_5', 20),
('CON_012', '星塵之神', '獲得1個[星塵]MYTHICAL或OAA徽章', 'CONNOISSEUR', 'ASTRAL_MYTHICAL', 1, 3, 'TIER_5', 20),

-- 類別三：里程碑 (Milestone Series)
('MIL_001', '銅之試煉x100', '累計使用100把[銅鑰匙]', 'MILESTONE', 'BRONZE_KEY_USED', 100, 2, 'SILVER_KEY', 1),
('MIL_002', '銀之榮光x100', '累計使用100把[銀鑰匙]', 'MILESTONE', 'SILVER_KEY_USED', 100, 2, 'GOLD_KEY', 1),
('MIL_003', '金之傳奇x50', '累計使用50把[金鑰匙]', 'MILESTONE', 'GOLD_KEY_USED', 50, 2, 'GOLD_KEY', 3),
('MIL_004', '千錘百鍊', '累計進行1000次抽獎', 'MILESTONE', 'GACHA_COUNT', 1000, 2, 'GOLD_KEY', 5),
('MIL_005', '小小工匠', '累計完成10次[金色]合成', 'MILESTONE', 'GOLD_CRAFT', 10, 2, 'SILVER_KEY', 1),
('MIL_006', '精湛工匠', '累計完成50次[金色]合成', 'MILESTONE', 'GOLD_CRAFT', 50, 2, 'GOLD_KEY', 1),
('MIL_007', '彩虹工匠', '累計完成10次[彩虹]合成', 'MILESTONE', 'RAINBOW_CRAFT', 10, 2, 'GOLD_KEY', 3),

-- 類別四：終極傳說 (Ultimate Legend Series)
('ULT_001', '[終極努力]金色大師', '集齊全部56個徽章的[金色]品級版本', 'ULTIMATE_LEGEND', 'GOLD_COMPLETE', 56, 3, 'TIER_4', 10),
('ULT_002', '[終極頭獎]萬象之上', '成功從任何抽獎池中，獲得[O-LGND-001]徽章(任何品級)', 'ULTIMATE_LEGEND', 'SPECIAL_BADGE', 1, 3, 'TIER_6', 1),
('ULT_003', '[終極奇蹟]宇宙觀測者', '獲得1個[星塵]品級的[O-LGND-001]徽章', 'ULTIMATE_LEGEND', 'ASTRAL_SPECIAL', 1, 3, 'TIER_7', 1);
