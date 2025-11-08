import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

// 根據文件設計的成就數據
const achievements = [
  // ===== 類別一：收藏家 (Collector Series) =====
  // Level 1: 積分獎勵
  { code: 'COL_001', name: '新手上路', description: '獲得1個徽章', category: 'COLLECTOR', conditionType: 'BADGE_COUNT', conditionValue: 1, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 100 },
  
  // Level 2: 鑰匙獎勵
  { name: '小有收藏', description: '獲得10個不同的徽章（品級不限）', category: 'COLLECTOR', conditionType: 'BADGE_COUNT', conditionValue: 10, rewardType: 'BRONZE_KEY', rewardAmount: 1 },
  { name: '學術新星', description: '集齊[學術之道]4個Common徽章', category: 'COLLECTOR', conditionType: 'SERIES_COMMON', conditionValue: 4, rewardType: 'BRONZE_KEY', rewardAmount: 3 },
  { name: '運動健將', description: '集齊[運動魂]4個Common徽章', category: 'COLLECTOR', conditionType: 'SERIES_COMMON', conditionValue: 4, rewardType: 'BRONZE_KEY', rewardAmount: 3 },
  { name: '創意火花', description: '集齊[創意工坊]4個Common徽章', category: 'COLLECTOR', conditionType: 'SERIES_COMMON', conditionValue: 4, rewardType: 'BRONZE_KEY', rewardAmount: 3 },
  { name: '服務之手', description: '集齊[服務之星]4個Common徽章', category: 'COLLECTOR', conditionType: 'SERIES_COMMON', conditionValue: 4, rewardType: 'BRONZE_KEY', rewardAmount: 3 },
  { name: '探索足跡', description: '集齊[校園探索]4個Common徽章', category: 'COLLECTOR', conditionType: 'SERIES_COMMON', conditionValue: 4, rewardType: 'BRONZE_KEY', rewardAmount: 3 },
  { name: '學術專家', description: '集齊[學術之道]全部10個徽章(Standard)', category: 'COLLECTOR', conditionType: 'SERIES_COMPLETE', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '運動大師', description: '集齊[運動魂]全部10個徽章(Standard)', category: 'COLLECTOR', conditionType: 'SERIES_COMPLETE', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '創意無限', description: '集齊[創意工坊]全部10個徽章(Standard)', category: 'COLLECTOR', conditionType: 'SERIES_COMPLETE', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '服務領袖', description: '集齊[服務之星]全部10個徽章(Standard)', category: 'COLLECTOR', conditionType: 'SERIES_COMPLETE', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '校園嚮導', description: '集齊[校園探索]全部10個徽章(Standard)', category: 'COLLECTOR', conditionType: 'SERIES_COMPLETE', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '圖鑑完成50', description: '集齊[A至E系列]全部50個徽章(Standard)', category: 'COLLECTOR', conditionType: 'BADGE_COUNT', conditionValue: 50, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '傳奇收藏家', description: '集齊[頂級系列]全部6個徽章(Standard)', category: 'COLLECTOR', conditionType: 'TOP_SERIES', conditionValue: 6, rewardType: 'GOLD_KEY', rewardAmount: 3 },
  
  // Level 3: 實體獎勵
  { name: '萬事通', description: '集齊全部20個Common徽章(Standard)', category: 'COLLECTOR', conditionType: 'RARITY_COUNT', conditionValue: 20, rewardType: 'TIER_1', rewardAmount: 1 },
  { name: '非凡大師', description: '集齊全部15個Uncommon徽章(Standard)', category: 'COLLECTOR', conditionType: 'RARITY_COUNT', conditionValue: 15, rewardType: 'TIER_2', rewardAmount: 1 },
  { name: '標準全圖鑑', description: '集齊全部56個徽章(Standard)', category: 'COLLECTOR', conditionType: 'BADGE_COUNT', conditionValue: 56, rewardType: 'TIER_3', rewardAmount: 1 },
  
  // ===== 類別二：鑑賞家 (Connoisseur Series) =====
  { name: '點石成金', description: '第一次合成1個[金色]徽章', category: 'CONNOISSEUR', conditionType: 'GOLD_CRAFT', conditionValue: 1, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '金光閃閃', description: '累計擁有10個不同的[金色]徽章', category: 'CONNOISSEUR', conditionType: 'GOLD_COUNT', conditionValue: 10, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '金色學者', description: '集齊[學術之道]全部10個徽章(金色)', category: 'CONNOISSEUR', conditionType: 'GOLD_SERIES', conditionValue: 10, rewardType: 'GOLD_KEY', rewardAmount: 3 },
  { name: '彩虹之路', description: '第一次合成1個[彩虹]徽章', category: 'CONNOISSEUR', conditionType: 'RAINBOW_CRAFT', conditionValue: 1, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '彩虹收藏家', description: '累計擁有5個不同的[彩虹]徽章', category: 'CONNOISSEUR', conditionType: 'RAINBOW_COUNT', conditionValue: 5, rewardType: 'GOLD_KEY', rewardAmount: 3 },
  { name: '虹彩天梯', description: '累計擁有20個不同的[彩虹]徽章', category: 'CONNOISSEUR', conditionType: 'RAINBOW_COUNT', conditionValue: 20, rewardType: 'GOLD_KEY', rewardAmount: 5 },
  { name: '彩虹傳奇', description: '成功合成1個[彩虹]LEGENDARY徽章', category: 'CONNOISSEUR', conditionType: 'RAINBOW_LEGENDARY', conditionValue: 1, rewardType: 'GOLD_KEY', rewardAmount: 10 },
  
  // 星塵系列
  { name: '天選之人', description: '透過「幸運突變」獲得1個[星塵]徽章', category: 'CONNOISSEUR', conditionType: 'ASTRAL_MUTATION', conditionValue: 1, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '星辰追逐者', description: '累計擁有5個不同的[星塵]徽章', category: 'CONNOISSEUR', conditionType: 'ASTRAL_COUNT', conditionValue: 5, rewardType: 'GOLD_KEY', rewardAmount: 5 },
  { name: '星河領主', description: '累計擁有10個不同的[星塵]徽章', category: 'CONNOISSEUR', conditionType: 'ASTRAL_COUNT', conditionValue: 10, rewardType: 'TIER_4', rewardAmount: 10 },
  { name: '星塵星座', description: '集齊[學術之道]全部10個徽章(星塵)', category: 'CONNOISSEUR', conditionType: 'ASTRAL_SERIES', conditionValue: 10, rewardType: 'TIER_5', rewardAmount: 20 },
  { name: '星塵之神', description: '獲得1個[星塵]MYTHICAL或OAA徽章', category: 'CONNOISSEUR', conditionType: 'ASTRAL_MYTHICAL', conditionValue: 1, rewardType: 'TIER_5', rewardAmount: 20 },
  
  // ===== 類別三：里程碑 (Milestone Series) =====
  { name: '銅之試煉x100', description: '累計使用100把[銅鑰匙]', category: 'MILESTONE', conditionType: 'BRONZE_KEY_USED', conditionValue: 100, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '銀之榮光x100', description: '累計使用100把[銀鑰匙]', category: 'MILESTONE', conditionType: 'SILVER_KEY_USED', conditionValue: 100, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '金之傳奇x50', description: '累計使用50把[金鑰匙]', category: 'MILESTONE', conditionType: 'GOLD_KEY_USED', conditionValue: 50, rewardType: 'GOLD_KEY', rewardAmount: 3 },
  { name: '千錘百鍊', description: '累計進行1000次抽獎', category: 'MILESTONE', conditionType: 'GACHA_COUNT', conditionValue: 1000, rewardType: 'GOLD_KEY', rewardAmount: 5 },
  { name: '小小工匠', description: '累計完成10次[金色]合成', category: 'MILESTONE', conditionType: 'GOLD_CRAFT', conditionValue: 10, rewardType: 'SILVER_KEY', rewardAmount: 1 },
  { name: '精湛工匠', description: '累計完成50次[金色]合成', category: 'MILESTONE', conditionType: 'GOLD_CRAFT', conditionValue: 50, rewardType: 'GOLD_KEY', rewardAmount: 1 },
  { name: '彩虹工匠', description: '累計完成10次[彩虹]合成', category: 'MILESTONE', conditionType: 'RAINBOW_CRAFT', conditionValue: 10, rewardType: 'GOLD_KEY', rewardAmount: 3 },
  
  // ===== 類別四：終極傳說 (Ultimate Legend Series) =====
  { name: '[終極努力]金色大師', description: '集齊全部56個徽章的[金色]品級版本', category: 'ULTIMATE_LEGEND', conditionType: 'GOLD_COMPLETE', conditionValue: 56, rewardType: 'TIER_4', rewardAmount: 10 },
  { name: '[終極頭獎]萬象之上', description: '成功從任何抽獎池中，獲得[O-LGND-001]徽章(任何品級)', category: 'ULTIMATE_LEGEND', conditionType: 'SPECIAL_BADGE', conditionValue: 1, rewardType: 'TIER_6', rewardAmount: 1 },
  { name: '[終極奇蹟]宇宙觀測者', description: '獲得1個[星塵]品級的[O-LGND-001]徽章', category: 'ULTIMATE_LEGEND', conditionType: 'ASTRAL_SPECIAL', conditionValue: 1, rewardType: 'TIER_7', rewardAmount: 1 },
];

console.log(`準備插入 ${achievements.length} 個成就...`);

for (const achievement of achievements) {
  await connection.execute(
    `INSERT INTO achievements (name, description, category, conditionType, conditionValue, rewardType, rewardAmount)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [achievement.name, achievement.description, achievement.category, achievement.conditionType, achievement.conditionValue, achievement.rewardType, achievement.rewardAmount]
  );
}

console.log('✅ 成就初始化完成！');
console.log(`總共創建了 ${achievements.length} 個成就`);

// 統計各類別數量
const stats = achievements.reduce((acc, a) => {
  acc[a.category] = (acc[a.category] || 0) + 1;
  return acc;
}, {});

console.log('\n各類別成就數量：');
console.log('- 收藏家 (COLLECTOR):', stats.COLLECTOR || 0);
console.log('- 鑑賞家 (CONNOISSEUR):', stats.CONNOISSEUR || 0);
console.log('- 里程碑 (MILESTONE):', stats.MILESTONE || 0);
console.log('- 終極傳說 (ULTIMATE_LEGEND):', stats.ULTIMATE_LEGEND || 0);

await connection.end();
