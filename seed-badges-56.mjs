import mysql from 'mysql2/promise';

const badges = [
  { series: "學術之道", rarity: "COMMON", badgeCode: "C-SCH-001", name: "勤勉的筆記", description: "擁有一本整潔、內容豐富的課堂筆記", flavorText: "知識的基石。擁有一本整潔、內容豐富的課堂筆記。" },
  { series: "學術之道", rarity: "COMMON", badgeCode: "C-SCH-002", name: "準時的學者", description: "總能準時提交所有作業", flavorText: "守時是尊重知識的第一步。總能準時提交所有作業。" },
  { series: "學術之道", rarity: "COMMON", badgeCode: "C-SCH-003", name: "充分準備", description: "在一次隨堂測驗中取得了合格以上的成績", flavorText: "從不打無準備的仗。在一次隨堂測驗中取得了合格以上的成績。" },
  { series: "學術之道", rarity: "COMMON", badgeCode: "C-SCH-004", name: "書香常伴", description: "在圖書館借閱或完成一本課外讀物", flavorText: "在圖書館借閱或完成一本課外讀物。你的世界又擴大了一點。" },
  { series: "學術之道", rarity: "UNCOMMON", badgeCode: "U-SCH-001", name: "活躍的思維", description: "在課堂上積極舉手，並提出有見地的問題或答案", flavorText: "真理越辯越明。在課堂上積極舉手，並提出有見地的問題或答案。" },
  { series: "學術之道", rarity: "UNCOMMON", badgeCode: "U-SCH-002", name: "學術同儕", description: "被老師指定或自願成為「小老師」，協助同學解答疑問", flavorText: "分享使知識倍增。被老師指定或自願成為「小老師」，協助同學解答疑問。" },
  { series: "學術之道", rarity: "UNCOMMON", badgeCode: "U-SCH-003", name: "協作之星", description: "在小組項目中展現了良好的團隊合作精神並獲得好評", flavorText: "1+1 > 2。在小組項目中展現了良好的團隊合作精神並獲得好評。" },
  { series: "學術之道", rarity: "RARE", badgeCode: "R-SCH-001", name: "顯著進步", description: "在期中/期末考試中，總分或單科排名大幅提升", flavorText: "最大的對手是昨天的自己。在期中/期末考試中，總分或單科排名大幅提升。" },
  { series: "學術之道", rarity: "RARE", badgeCode: "R-SCH-002", name: "班級精英", description: "在一次重要考試中，總成績位列班級前十名", flavorText: "名列前茅。在一次重要考試中，總成績位列班級前十名。" },
  { series: "學術之道", rarity: "EPIC", badgeCode: "E-SCH-001", name: "學科首席", description: "在期末結算中，獲得某一主科的全班第一名", flavorText: "在你的領域中無人能及。在期末結算中，獲得某一主科的全班第一名。" },
  
  { series: "運動魂", rarity: "COMMON", badgeCode: "C-SPT-001", name: "躍動之影", description: "在體育課上全力以赴", flavorText: "在體育課上全力以赴，汗水是你最好的證明。" },
  { series: "運動魂", rarity: "COMMON", badgeCode: "C-SPT-002", name: "晨曦律動", description: "堅持參與早操或晨跑", flavorText: "堅持參與早操或晨跑。一日之計在於晨。" },
  { series: "運動魂", rarity: "COMMON", badgeCode: "C-SPT-003", name: "汗水勳章", description: "課後留下來參與體育訓練", flavorText: "課後留下來參與體育訓練。每一次的堅持都算數。" },
  { series: "運動魂", rarity: "COMMON", badgeCode: "C-SPT-004", name: "最佳第六人", description: "在看台上為你的班級或隊伍吶喊助威", flavorText: "在看台上為你的班級或隊伍吶喊助威。團隊的勝利，你也有份。" },
  { series: "運動魂", rarity: "UNCOMMON", badgeCode: "U-SPT-001", name: "班級代表", description: "被選中代表你的班級，出戰班際體育競賽", flavorText: "被選中代表你的班級，出戰班際體育競賽。" },
  { series: "運動魂", rarity: "UNCOMMON", badgeCode: "U-SPT-002", name: "體能認證", description: "在年度體能測驗中，所有項目均達到合格標準", flavorText: "在年度體能測驗中，所有項目均達到合格標準。" },
  { series: "運動魂", rarity: "UNCOMMON", badgeCode: "U-SPT-003", name: "勇於挑戰", description: "即使知道對手強大，依然報名參加校隊選拔", flavorText: "即使知道對手強大，依然報名參加校隊選拔。" },
  { series: "運動魂", rarity: "RARE", badgeCode: "R-SPT-001", name: "正選隊員", description: "你已正式成為校隊的一員，穿上屬於你的戰衣", flavorText: "實至名歸。你已正式成為校隊的一員，穿上屬於你的戰衣。" },
  { series: "運動魂", rarity: "RARE", badgeCode: "R-SPT-002", name: "競技之星", description: "在校運會上，成功進入個人項目前三名並登上領獎台", flavorText: "在校運會上，成功進入個人項目前三名並登上領獎台。" },
  { series: "運動魂", rarity: "EPIC", badgeCode: "E-SPT-001", name: "MVP", description: "在校際總決賽中被評為「最有價值球員」", flavorText: "關鍵時刻，力挽狂瀾。在校際總決賽中被評為「最有價值球員」。" },
  
  { series: "創意工坊", rarity: "COMMON", badgeCode: "C-CRT-001", name: "色彩之心", description: "你的美術作業因其獨特的用色或構圖，被老師公開表揚", flavorText: "你的美術作業因其獨特的用色或構圖，被老師公開表揚。" },
  { series: "創意工坊", rarity: "COMMON", badgeCode: "C-CRT-002", name: "和諧音符", description: "在音樂課或合唱團練習中，展現了準確的音感和節奏感", flavorText: "在音樂課或合唱團練習中，展現了準確的音感和節奏感。" },
  { series: "創意工坊", rarity: "COMMON", badgeCode: "C-CRT-003", name: "妙筆生花", description: "你的作文或詩歌，被選為範文在課堂上朗讀", flavorText: "你的作文或詩歌，被選為範文在課堂上朗讀。" },
  { series: "創意工坊", rarity: "COMMON", badgeCode: "C-CRT-004", name: "巧手工匠", description: "在家政課或設計課上，完成了一件精緻且富有創意的作品", flavorText: "在家政課或設計課上，完成了一件精緻且富有創意的作品。" },
  { series: "創意工坊", rarity: "UNCOMMON", badgeCode: "U-CRT-001", name: "樂團靈魂", description: "作為管弦樂團、合唱團或樂隊的正式成員，參與了至少一次公開演出", flavorText: "作為管弦樂團、合唱團或樂隊的正式成員，參與了至少一次公開演出。" },
  { series: "創意工坊", rarity: "UNCOMMON", badgeCode: "U-CRT-002", name: "校園作家", description: "你的文章成功被校刊或學校網站登載", flavorText: "你的文章成功被校刊或學校網站登載。" },
  { series: "創意工坊", rarity: "UNCOMMON", badgeCode: "U-CRT-003", name: "舞台一角", description: "在戲劇節或大型晚會中，擔任演員或幕後工作人員", flavorText: "在戲劇節或大型晚會中，擔任演員或幕後工作人員。" },
  { series: "創意工坊", rarity: "RARE", badgeCode: "R-CRT-001", name: "小小藝術家", description: "你的個人作品被選中，在校內藝術展或走廊中展出", flavorText: "你的個人作品被選中，在校內藝術展或走廊中展出。" },
  { series: "創意工坊", rarity: "RARE", badgeCode: "R-CRT-002", name: "聚光燈下", description: "在戲劇或演講比賽中，擔任主要角色或獲得獎項", flavorText: "在戲劇或演講比賽中，擔任主要角色或獲得獎項。" },
  { series: "創意工坊", rarity: "EPIC", badgeCode: "E-CRT-001", name: "創意金獎", description: "代表學校出戰，在校際音樂、美術或設計大賽中獲得冠軍", flavorText: "代表學校出戰，在校際音樂、美術或設計大賽中獲得冠軍。" },
  
  { series: "服務之星", rarity: "COMMON", badgeCode: "C-SVC-001", name: "每日守護", description: "作為值日生，認真負責地完成了當天的所有任務", flavorText: "作為值日生，認真負責地完成了當天的所有任務。" },
  { series: "服務之星", rarity: "COMMON", badgeCode: "C-SVC-002", name: "秩序維持者", description: "在隊伍中或課堂上，自覺保持安靜，並提醒他人遵守秩序", flavorText: "在隊伍中或課堂上，自覺保持安靜，並提醒他人遵守秩序。" },
  { series: "服務之星", rarity: "COMMON", badgeCode: "C-SVC-003", name: "友善之手", description: "主動幫助同學解決疑難，或協助老師搬運重物", flavorText: "主動幫助同學解決疑難，或協助老師搬運重物。" },
  { series: "服務之星", rarity: "COMMON", badgeCode: "C-SVC-004", name: "綠色足跡", description: "積極參與校園環保行動，如廢紙回收或節約能源", flavorText: "積極參與校園環保行動，如廢紙回收或節約能源。" },
  { series: "服務之星", rarity: "UNCOMMON", badgeCode: "U-SVC-001", name: "紀律之盾", description: "成為風紀隊或 prefect 的一員，肩負起維持校園紀律的責任", flavorText: "成為風紀隊或 prefect 的一員，肩負起維持校園紀律的責任。" },
  { series: "服務之星", rarity: "UNCOMMON", badgeCode: "U-SVC-002", name: "知識書僮", description: "成為圖書館管理員，協助處理圖書借還及整理工作", flavorText: "成為圖書館管理員，協助處理圖書借還及整理工作。" },
  { series: "服務之星", rarity: "UNCOMMON", badgeCode: "U-SVC-003", name: "團隊核心", description: "在學會或社團中擔任幹事，協助組織或宣傳活動", flavorText: "在學會或社團中擔任幹事，協助組織或宣傳活動。" },
  { series: "服務之星", rarity: "RARE", badgeCode: "R-SVC-001", name: "奉獻之心", description: "在學年內，累積了 20 小時或以上的義工服務時數", flavorText: "在學年內，累積了 20 小時或以上的義工服務時數。" },
  { series: "服務之星", rarity: "RARE", badgeCode: "R-SVC-002", name: "校園門面", description: "在學校開放日或重要典禮上，被選為接待大使或司儀", flavorText: "在學校開放日或重要典禮上，被選為接待大使或司儀。" },
  { series: "服務之星", rarity: "EPIC", badgeCode: "E-SVC-001", name: "領袖勳章", description: "透過選舉或委任，成為學生會、領袖生或四大社的最高負責人之一", flavorText: "透過選舉或委任，成為學生會、領袖生或四大社的最高負責人之一。" },
  
  { series: "校園探索", rarity: "COMMON", badgeCode: "C-EXP-001", name: "不倒翁", description: "在一個學期內保持 100% 的出席率，沒有遲到或早退", flavorText: "在一個學期內保持 100% 的出席率，沒有遲到或早退。" },
  { series: "校園探索", rarity: "COMMON", badgeCode: "C-EXP-002", name: "儀容典範", description: "連續一個月，校服儀容均符合學校的最高標準", flavorText: "連續一個月，校服儀容均符合學校的最高標準。" },
  { series: "校園探索", rarity: "COMMON", badgeCode: "C-EXP-003", name: "積極分子", description: "主動報名參加非必要的課外講座、工作坊或比賽", flavorText: "主動報名參加非必要的課外講座、工作坊或比賽。" },
  { series: "校園探索", rarity: "COMMON", badgeCode: "C-EXP-004", name: "知識海綿", description: "在一次校園講座或周會中，能準確回答講者的提問", flavorText: "在一次校園講座或周會中，能準確回答講者的提問。" },
  { series: "校園探索", rarity: "UNCOMMON", badgeCode: "U-EXP-001", name: "幕後功臣", description: "在大型活動（如校慶、畢業禮）中擔任後台工作人員", flavorText: "在大型活動（如校慶、畢業禮）中擔任後台工作人員。" },
  { series: "校園探索", rarity: "UNCOMMON", badgeCode: "U-EXP-002", name: "光影獵人", description: "你拍攝的校園風景或活動照片，被學校官方社交媒體選用", flavorText: "你拍攝的校園風景或活動照片，被學校官方社交媒體選用。" },
  { series: "校園探索", rarity: "UNCOMMON", badgeCode: "U-EXP-003", name: "校園解密者", description: "完成了學校設計的尋寶遊戲，或發現了某個有趣的「校園彩蛋」", flavorText: "完成了學校設計的尋寶遊戲，或發現了某個有趣的「校園彩蛋」。" },
  { series: "校園探索", rarity: "RARE", badgeCode: "R-EXP-001", name: "決定性瞬間", description: "在校園攝影比賽中獲得優異獎或以上", flavorText: "在校園攝影比賽中獲得優異獎或以上。" },
  { series: "校園探索", rarity: "RARE", badgeCode: "R-EXP-002", name: "歷史見證者", description: "參與了學校創校 N 週年大典等里程碑式的活動", flavorText: "參與了學校創校 N 週年大典等里程碑式的活動。" },
  { series: "校園探索", rarity: "EPIC", badgeCode: "E-EXP-001", name: "首席策劃師", description: "作為主要負責人，成功策劃並執行了一項大型校園活動", flavorText: "作為主要負責人，成功策劃並執行了一項大型校園活動（如才藝表演、聖誕派對）。" },
  
  { series: "頂級系列", rarity: "LEGENDARY", badgeCode: "L-LGND-001", name: "首席榮耀", description: "在學年終結時，總成績榮獲全級第一", flavorText: "登峰造極。在學年終結時，總成績榮獲全級第一。" },
  { series: "頂級系列", rarity: "LEGENDARY", badgeCode: "L-LGND-002", name: "三冠王者", description: "在同一學年的三大校際賽事中均獲得最高獎項", flavorText: "制霸全場。在同一學年的三大校際賽事（如學術、體育、藝術）中均獲得最高獎項。" },
  { series: "頂級系列", rarity: "LEGENDARY", badgeCode: "L-LGND-003", name: "紀錄刷新者", description: "成功打破一項保持了三年或以上的校史紀錄", flavorText: "超越前人。成功打破一項保持了三年或以上的校史紀錄（體育或學術）。" },
  { series: "頂級系列", rarity: "MYTHICAL", badgeCode: "M-LGND-001", name: "世界之巔", description: "在國際級競賽中獲得金獎或同等榮譽", flavorText: "你的舞台是全世界。在國際級競賽（如奧林匹克、ISEF）中獲得金獎或同等榮譽。" },
  { series: "頂級系列", rarity: "MYTHICAL", badgeCode: "M-LGND-002", name: "學園之光", description: "獲選為年度最傑出學生，或獲得同等份量的校外最高榮譽獎項", flavorText: "你就是模範。獲選為年度最傑出學生，或獲得同等份量的校外最高榮譽獎項。" },
  { series: "頂級系列", rarity: "ONE_ABOVE_ALL", badgeCode: "O-LGND-001", name: "萬象之上", description: "此徽章的獲得者，其成就已超越標準定義", flavorText: "傳說中的傳說。此徽章的獲得者，其成就已超越標準定義，為學園帶來了不可磨滅的貢獻與榮光。" }
];

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  for (const badge of badges) {
    await connection.execute(
      'INSERT INTO badges (name, description, badgeRarity, series, badgeCode, flavorText) VALUES (?, ?, ?, ?, ?, ?)',
      [badge.name, badge.description, badge.rarity, badge.series, badge.badgeCode, badge.flavorText]
    );
  }
  console.log('✓ Successfully inserted 56 badges');
} catch (error) {
  console.error('Error inserting badges:', error);
} finally {
  await connection.end();
}
