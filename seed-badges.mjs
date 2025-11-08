import mysql from 'mysql2/promise';

const badges = [
  // COMMON (7個)
  { name: "學習新手", description: "開始學習的第一步", rarity: "COMMON" },
  { name: "出席達人", description: "準時出席課堂", rarity: "COMMON" },
  { name: "作業完成", description: "按時完成作業", rarity: "COMMON" },
  { name: "課堂參與", description: "積極參與課堂討論", rarity: "COMMON" },
  { name: "友善夥伴", description: "樂於助人的好同學", rarity: "COMMON" },
  { name: "整潔之星", description: "保持環境整潔", rarity: "COMMON" },
  { name: "守時模範", description: "從不遲到早退", rarity: "COMMON" },
  
  // UNCOMMON (6個)
  { name: "進步之星", description: "成績持續進步", rarity: "UNCOMMON" },
  { name: "團隊合作", description: "優秀的團隊協作能力", rarity: "UNCOMMON" },
  { name: "創意思維", description: "展現獨特創意", rarity: "UNCOMMON" },
  { name: "勤奮學習", description: "努力不懈的學習態度", rarity: "UNCOMMON" },
  { name: "禮貌待人", description: "彬彬有禮的好學生", rarity: "UNCOMMON" },
  { name: "環保衛士", description: "積極參與環保活動", rarity: "UNCOMMON" },
  
  // RARE (5個)
  { name: "學科精英", description: "在某學科表現優異", rarity: "RARE" },
  { name: "領導才能", description: "展現卓越領導力", rarity: "RARE" },
  { name: "藝術天賦", description: "在藝術領域有傑出表現", rarity: "RARE" },
  { name: "運動健將", description: "體育競賽中表現優秀", rarity: "RARE" },
  { name: "科技達人", description: "在科技領域展現才華", rarity: "RARE" },
  
  // EPIC (4個)
  { name: "全能學者", description: "各科成績均衡優秀", rarity: "EPIC" },
  { name: "創新先鋒", description: "勇於創新突破", rarity: "EPIC" },
  { name: "榮譽勳章", description: "為學校爭光", rarity: "EPIC" },
  { name: "卓越貢獻", description: "對班級有重大貢獻", rarity: "EPIC" },
  
  // LEGENDARY (3個)
  { name: "傳奇之星", description: "成就非凡的傳奇學生", rarity: "LEGENDARY" },
  { name: "榜樣典範", description: "全校學習的榜樣", rarity: "LEGENDARY" },
  { name: "夢想實現者", description: "實現重大目標", rarity: "LEGENDARY" },
  
  // MYTHICAL (2個)
  { name: "神話英雄", description: "創造不可思議的成就", rarity: "MYTHICAL" },
  { name: "傳說守護者", description: "守護學園的傳說人物", rarity: "MYTHICAL" },
  
  // ONE_ABOVE_ALL (1個)
  { name: "至高榮耀", description: "超越一切的最高榮譽", rarity: "ONE_ABOVE_ALL" },
];

async function seedBadges() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    console.log('開始插入徽章資料...');
    
    for (const badge of badges) {
      await connection.execute(
        'INSERT INTO badges (name, description, badgeRarity) VALUES (?, ?, ?)',
        [badge.name, badge.description, badge.rarity]
      );
      console.log(`✓ 已插入: ${badge.name} (${badge.rarity})`);
    }
    
    console.log(`\n成功插入 ${badges.length} 個徽章！`);
  } catch (error) {
    console.error('插入徽章時發生錯誤:', error);
  } finally {
    await connection.end();
  }
}

seedBadges();
