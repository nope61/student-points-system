import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const studentData = Array.from({ length: 31 }, (_, i) => ({
  name: `學生${i + 1}`,
  studentNumber: `S${String(i + 1).padStart(3, '0')}`,
  currentPoints: 0,
  totalEarned: 0,
  totalSpent: 0,
}));

async function seed() {
  console.log('開始初始化學生資料...');
  
  for (const student of studentData) {
    await connection.execute(
      `INSERT INTO students (name, studentNumber, currentPoints, totalEarned, totalSpent)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [student.name, student.studentNumber, student.currentPoints, student.totalEarned, student.totalSpent]
    );
  }
  
  console.log('✓ 已成功創建31位學生資料');
  await connection.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error('初始化失敗:', err);
  process.exit(1);
});
