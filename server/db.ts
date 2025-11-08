import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, students, pointRecords, lotteryRecords, studentModificationHistory, InsertStudent, InsertPointRecord, InsertLotteryRecord, InsertStudentModificationHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Student queries
export async function getAllStudents() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(students).orderBy(students.studentNumber);
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createStudent(student: InsertStudent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(students).values(student);
  return result;
}

export async function updateStudentPoints(id: number, points: number, totalEarned: number, totalSpent: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(students)
    .set({ 
      currentPoints: points,
      totalEarned,
      totalSpent,
      updatedAt: new Date()
    })
    .where(eq(students.id, id));
}

// Point record queries
export async function createPointRecord(record: InsertPointRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(pointRecords).values(record);
}

export async function getPointRecordsByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pointRecords)
    .where(eq(pointRecords.studentId, studentId))
    .orderBy(desc(pointRecords.createdAt))
    .limit(limit);
}

export async function getAllPointRecords(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pointRecords)
    .orderBy(desc(pointRecords.createdAt))
    .limit(limit);
}

// Lottery record queries
export async function createLotteryRecord(record: InsertLotteryRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(lotteryRecords).values(record);
}

export async function getLotteryRecordsByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lotteryRecords)
    .where(eq(lotteryRecords.studentId, studentId))
    .orderBy(desc(lotteryRecords.createdAt))
    .limit(limit);
}

export async function getAllLotteryRecords(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lotteryRecords)
    .orderBy(desc(lotteryRecords.createdAt))
    .limit(limit);
}

// Student authentication
export async function getStudentByNumber(studentNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.studentNumber, studentNumber)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateStudentName(id: number, name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // 獲取舊名字以記錄歷史
  const student = await getStudentById(id);
  if (student) {
    await db.insert(studentModificationHistory).values({
      studentId: id,
      modificationType: "name",
      oldValue: student.name,
      newValue: name,
    });
  }
  
  await db.update(students)
    .set({ name, updatedAt: new Date() })
    .where(eq(students.id, id));
}

export async function updateStudentPassword(id: number, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // 獲取舊密碼以記錄歷史
  const student = await getStudentById(id);
  if (student) {
    await db.insert(studentModificationHistory).values({
      studentId: id,
      modificationType: "password",
      oldValue: student.password,
      newValue: password,
    });
  }
  
  await db.update(students)
    .set({ password, updatedAt: new Date() })
    .where(eq(students.id, id));
}

// Student modification history queries
export async function getAllModificationHistory(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(studentModificationHistory)
    .orderBy(desc(studentModificationHistory.createdAt))
    .limit(limit);
}

export async function getModificationHistoryByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(studentModificationHistory)
    .where(eq(studentModificationHistory.studentId, studentId))
    .orderBy(desc(studentModificationHistory.createdAt))
    .limit(limit);
}
