import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const achievements = [
  // 收藏家 COLLECTOR (10個成就)
  { code: 'COL_001', name: '初心收藏家', description: '收集10個不同的徽章', category: 'COLLECTOR', conditionType: 'UNIQUE_BADGES', conditionValue: 10, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 100 },
  { code: 'COL_002', name: '熱心收藏家', description: '收集20個不同的徽章', category: 'COLLECTOR', conditionType: 'UNIQUE_BADGES', conditionValue: 20, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 200 },
  { code: 'COL_003', name: '狂熱收藏家', description: '收集30個不同的徽章', category: 'COLLECTOR', conditionType: 'UNIQUE_BADGES', conditionValue: 30, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 1 },
  { code: 'COL_004', name: '大師收藏家', description: '收集40個不同的徽章', category: 'COLLECTOR', conditionType: 'UNIQUE_BADGES', conditionValue: 40, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  { code: 'COL_005', name: '傳奇收藏家', description: '收集全部56個徽章', category: 'COLLECTOR', conditionType: 'UNIQUE_BADGES', conditionValue: 56, rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 1 },
  { code: 'COL_006', name: '系列專家', description: '收集完整一個系列的所有徽章', category: 'COLLECTOR', conditionType: 'COMPLETE_SERIES', conditionValue: 1, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 1 },
  { code: 'COL_007', name: '多系列大師', description: '收集完整3個系列的所有徽章', category: 'COLLECTOR', conditionType: 'COMPLETE_SERIES', conditionValue: 3, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 3 },
  { code: 'COL_008', name: '全系列霸主', description: '收集完整所有6個系列的徽章', category: 'COLLECTOR', conditionType: 'COMPLETE_SERIES', conditionValue: 6, rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 2 },
  { code: 'COL_009', name: '速度收藏家', description: '在7天內收集20個徽章', category: 'COLLECTOR', conditionType: 'BADGES_IN_DAYS', conditionValue: 20, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  { code: 'COL_010', name: '耐心收藏家', description: '連續30天每天至少抽一次獎', category: 'COLLECTOR', conditionType: 'CONSECUTIVE_DAYS', conditionValue: 30, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 3 },
  
  // 鑑賞家 CONNOISSEUR (10個成就)
  { code: 'CON_001', name: '品級入門', description: '獲得第一個金色品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 1, conditionData: 'GOLD', rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 50 },
  { code: 'CON_002', name: '金色收藏家', description: '收集10個金色品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 10, conditionData: 'GOLD', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 1 },
  { code: 'CON_003', name: '金色大師', description: '收集30個金色品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 30, conditionData: 'GOLD', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 3 },
  { code: 'CON_004', name: '彩虹追尋者', description: '獲得第一個彩虹品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 1, conditionData: 'RAINBOW', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  { code: 'CON_005', name: '彩虹收藏家', description: '收集5個彩虹品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 5, conditionData: 'RAINBOW', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 3 },
  { code: 'CON_006', name: '星塵獵人', description: '獲得第一個星塵品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 1, conditionData: 'ASTRAL', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 1 },
  { code: 'CON_007', name: '星塵收藏家', description: '收集3個星塵品級徽章', category: 'CONNOISSEUR', conditionType: 'QUALITY_BADGES', conditionValue: 3, conditionData: 'ASTRAL', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 4 },
  { code: 'CON_008', name: '稀有獵人', description: '收集10個史詩或以上稀有度的徽章', category: 'CONNOISSEUR', conditionType: 'RARITY_BADGES', conditionValue: 10, conditionData: 'EPIC', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  { code: 'CON_009', name: '傳說收藏家', description: '收集5個傳說稀有度的徽章', category: 'CONNOISSEUR', conditionType: 'RARITY_BADGES', conditionValue: 5, conditionData: 'LEGENDARY', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 3 },
  { code: 'CON_010', name: '神話見證者', description: '收集1個神話或至高無上稀有度的徽章', category: 'CONNOISSEUR', conditionType: 'RARITY_BADGES', conditionValue: 1, conditionData: 'MYTHICAL', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 5 },
  
  // 里程碑 MILESTONE (10個成就)
  { code: 'MIL_001', name: '抽獎新手', description: '完成10次抽獎', category: 'MILESTONE', conditionType: 'TOTAL_DRAWS', conditionValue: 10, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 50 },
  { code: 'MIL_002', name: '抽獎愛好者', description: '完成50次抽獎', category: 'MILESTONE', conditionType: 'TOTAL_DRAWS', conditionValue: 50, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 100 },
  { code: 'MIL_003', name: '抽獎狂熱者', description: '完成100次抽獎', category: 'MILESTONE', conditionType: 'TOTAL_DRAWS', conditionValue: 100, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 1 },
  { code: 'MIL_004', name: '抽獎大師', description: '完成500次抽獎', category: 'MILESTONE', conditionType: 'TOTAL_DRAWS', conditionValue: 500, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 5 },
  { code: 'MIL_005', name: '抽獎傳奇', description: '完成1000次抽獎', category: 'MILESTONE', conditionType: 'TOTAL_DRAWS', conditionValue: 1000, rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 6 },
  { code: 'MIL_006', name: '積分富豪', description: '累積獲得10000積分', category: 'MILESTONE', conditionType: 'TOTAL_POINTS', conditionValue: 10000, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 200 },
  { code: 'MIL_007', name: '積分大亨', description: '累積獲得50000積分', category: 'MILESTONE', conditionType: 'TOTAL_POINTS', conditionValue: 50000, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  { code: 'MIL_008', name: '積分帝王', description: '累積獲得100000積分', category: 'MILESTONE', conditionType: 'TOTAL_POINTS', conditionValue: 100000, rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 7 },
  { code: 'MIL_009', name: '合成新手', description: '完成第一次徽章合成', category: 'MILESTONE', conditionType: 'BADGE_SYNTHESIS', conditionValue: 1, rewardLevel: 1, rewardType: 'POINTS', rewardAmount: 100 },
  { code: 'MIL_010', name: '合成大師', description: '完成10次徽章合成', category: 'MILESTONE', conditionType: 'BADGE_SYNTHESIS', conditionValue: 10, rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 2 },
  
  // 終極傳說 ULTIMATE_LEGEND (6個成就)
  { code: 'ULT_001', name: '完美主義者', description: '收集全部56個徽章的所有4個品級（224個變化）', category: 'ULTIMATE_LEGEND', conditionType: 'ALL_VARIANTS', conditionValue: 224, rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 7 },
  { code: 'ULT_002', name: '彩虹大師', description: '收集10個彩虹品級徽章', category: 'ULTIMATE_LEGEND', conditionType: 'QUALITY_BADGES', conditionValue: 10, conditionData: 'RAINBOW', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 6 },
  { code: 'ULT_003', name: '星塵傳說', description: '收集10個星塵品級徽章', category: 'ULTIMATE_LEGEND', conditionType: 'QUALITY_BADGES', conditionValue: 10, conditionData: 'ASTRAL', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 6 },
  { code: 'ULT_004', name: '變異鑰匙大師', description: '使用10個金色鑰匙抽獎', category: 'ULTIMATE_LEGEND', conditionType: 'USE_QUALITY_KEYS', conditionValue: 10, conditionData: 'GOLD', rewardLevel: 2, rewardType: 'GOLDEN_KEY', rewardAmount: 5 },
  { code: 'ULT_005', name: '星塵鑰匙傳說', description: '使用5個星塵鑰匙抽獎', category: 'ULTIMATE_LEGEND', conditionType: 'USE_QUALITY_KEYS', conditionValue: 5, conditionData: 'ASTRAL', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 5 },
  { code: 'ULT_006', name: '彩虹鑰匙至尊', description: '使用3個彩虹鑰匙抽獎', category: 'ULTIMATE_LEGEND', conditionType: 'USE_QUALITY_KEYS', conditionValue: 3, conditionData: 'RAINBOW', rewardLevel: 3, rewardType: 'PHYSICAL_REWARD', rewardAmount: 7 },
];

async function seedAchievements() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    console.log('開始初始化成就數據...');
    
    // 清空現有成就數據
    await connection.execute('DELETE FROM achievements');
    console.log('已清空現有成就數據');
    
    // 插入新的成就數據
    for (const achievement of achievements) {
      await connection.execute(
        `INSERT INTO achievements (code, name, description, category, conditionType, conditionValue, conditionData, rewardLevel, rewardType, rewardAmount) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          achievement.code,
          achievement.name,
          achievement.description,
          achievement.category,
          achievement.conditionType,
          achievement.conditionValue,
          achievement.conditionData || null,
          achievement.rewardLevel,
          achievement.rewardType,
          achievement.rewardAmount
        ]
      );
    }
    
    console.log(`成功插入 ${achievements.length} 個成就！`);
    
    // 顯示統計
    const [rows] = await connection.execute(`
      SELECT category, COUNT(*) as count 
      FROM achievements 
      GROUP BY category
    `);
    console.log('\n成就分類統計：');
    rows.forEach(row => {
      console.log(`  ${row.category}: ${row.count}個`);
    });
    
  } catch (error) {
    console.error('初始化成就數據時發生錯誤：', error);
  } finally {
    await connection.end();
  }
}

seedAchievements();
