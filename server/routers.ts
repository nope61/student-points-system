import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Student session storage (in-memory for simplicity)
const studentSessions = new Map<string, { studentId: number, studentNumber: string }>();

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  students: router({
    updateName: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateStudentName(input.id, input.name);
        return { success: true };
      }),
    
    updatePassword: publicProcedure
      .input(z.object({
        id: z.number(),
        oldPassword: z.string(),
        newPassword: z.string(),
      }))
      .mutation(async ({ input }) => {
        // 驗證舊密碼
        const student = await db.getStudentById(input.id);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到學生' });
        }
        if (student.password !== input.oldPassword) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: '舊密碼錯誤' });
        }
        // 更新密碼
        await db.updateStudentPassword(input.id, input.newPassword);
        return { success: true };
      }),
    
    list: publicProcedure.query(async () => {
      return await db.getAllStudents();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentById(input.id);
      }),
    
    getActivityLog: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentActivityLog(input.studentId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        studentNumber: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.createStudent({
          name: input.name,
          studentNumber: input.studentNumber,
          currentPoints: 0,
          totalEarned: 0,
          totalSpent: 0,
        });
      }),
  }),

  points: router({
    batchUpdate: protectedProcedure
      .input(z.object({
        studentIds: z.array(z.number()),
        points: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const results = [];
        
        for (const studentId of input.studentIds) {
          const student = await db.getStudentById(studentId);
          if (!student) {
            results.push({ studentId, success: false, error: 'Student not found' });
            continue;
          }

          const newPoints = student.currentPoints + input.points;
          const newTotalEarned = input.points > 0 ? student.totalEarned + input.points : student.totalEarned;
          const newTotalSpent = input.points < 0 ? student.totalSpent + Math.abs(input.points) : student.totalSpent;

          try {
            await db.updateStudentPoints(
              studentId,
              newPoints,
              newTotalEarned,
              newTotalSpent
            );

            await db.createPointRecord({
              studentId,
              points: input.points,
              reason: input.reason || (input.points > 0 ? '批量加分' : '批量減分'),
              operatorId: ctx.user.id,
            });
            
            results.push({ studentId, success: true });
          } catch (error) {
            results.push({ studentId, success: false, error: 'Update failed' });
          }
        }

        return { 
          success: true, 
          results,
          total: input.studentIds.length,
          succeeded: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
        };
      }),

    add: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        points: z.number().positive(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        const newPoints = student.currentPoints + input.points;
        const newTotalEarned = student.totalEarned + input.points;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          newTotalEarned,
          student.totalSpent
        );

        await db.createPointRecord({
          studentId: input.studentId,
          points: input.points,
          reason: input.reason || '加分',
          operatorId: ctx.user.id,
        });

        return { success: true, newPoints };
      }),

    subtract: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        points: z.number().positive(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        const newPoints = Math.max(0, student.currentPoints - input.points);

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          student.totalSpent
        );

        await db.createPointRecord({
          studentId: input.studentId,
          points: -input.points,
          reason: input.reason || '減分',
          operatorId: ctx.user.id,
        });

        return { success: true, newPoints };
      }),

    history: publicProcedure
      .input(z.object({
        studentId: z.number().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        if (input.studentId) {
          return await db.getPointRecordsByStudent(input.studentId, input.limit);
        }
        return await db.getAllPointRecords(input.limit);
      }),
  }),

  studentAuth: router({
    login: publicProcedure
      .input(z.object({
        studentNumber: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentByNumber(input.studentNumber);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '學號不存在' });
        }
        if (student.password !== input.password) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: '密碼錯誤' });
        }
        
        // Create session token
        const sessionToken = `student_${Date.now()}_${Math.random()}`;
        studentSessions.set(sessionToken, {
          studentId: student.id,
          studentNumber: student.studentNumber,
        });
        
        // Set cookie
        ctx.res.cookie('student_session', sessionToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
          sameSite: 'lax',
        });
        
        return { success: true, student: { id: student.id, name: student.name, studentNumber: student.studentNumber } };
      }),
    
    me: publicProcedure.query(async ({ ctx }) => {
      const sessionToken = ctx.req?.cookies?.['student_session'];
      if (!sessionToken) return null;
      
      const session = studentSessions.get(sessionToken);
      if (!session) return null;
      
      return await db.getStudentById(session.studentId);
    }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const sessionToken = ctx.req?.cookies?.['student_session'];
      if (sessionToken) {
        studentSessions.delete(sessionToken);
      }
      if (ctx.res?.clearCookie) {
        ctx.res.clearCookie('student_session');
      }
      return { success: true };
    }),
  }),

  lottery: router({
    drawForStudent: publicProcedure
      .input(z.object({
        studentId: z.number(),
        pointsSpent: z.number().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        if (student.currentPoints < input.pointsSpent) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient points' });
        }

        const newPoints = student.currentPoints - input.pointsSpent;
        const newTotalSpent = student.totalSpent + input.pointsSpent;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          newTotalSpent
        );

        // Simple lottery logic
        const prizes = ['一等獎', '二等獎', '三等獎', '參與獎'];
        const weights = [5, 15, 30, 50];
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        const random = Math.random() * totalWeight;
        
        let sum = 0;
        let prize = prizes[prizes.length - 1];
        for (let i = 0; i < prizes.length; i++) {
          sum += weights[i];
          if (random < sum) {
            prize = prizes[i];
            break;
          }
        }

        // Get session token to find operator
        const sessionToken = ctx.req?.cookies?.['student_session'];
        let operatorId = 1; // default
        if (sessionToken) {
          const session = studentSessions.get(sessionToken);
          if (session) {
            operatorId = session.studentId;
          }
        }

        await db.createLotteryRecord({
          studentId: input.studentId,
          pointsSpent: input.pointsSpent,
          prize,
          operatorId,
        });

        // Check and update achievements
        const completedAchievements = await db.checkAndUpdateAchievements(input.studentId);

        return { 
          success: true, 
          prize, 
          newPoints,
          completedAchievements: completedAchievements.length > 0 ? completedAchievements : undefined
        };
      }),

    draw: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        pointsSpent: z.number().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        if (student.currentPoints < input.pointsSpent) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient points' });
        }

        const newPoints = student.currentPoints - input.pointsSpent;
        const newTotalSpent = student.totalSpent + input.pointsSpent;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          newTotalSpent
        );

        // Simple lottery logic - can be enhanced later
        const prizes = ['一等獎', '二等獎', '三等獎', '參與獎'];
        const weights = [5, 15, 30, 50]; // probability weights
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        const random = Math.random() * totalWeight;
        
        let sum = 0;
        let prize = prizes[prizes.length - 1];
        for (let i = 0; i < prizes.length; i++) {
          sum += weights[i];
          if (random < sum) {
            prize = prizes[i];
            break;
          }
        }

        await db.createLotteryRecord({
          studentId: input.studentId,
          pointsSpent: input.pointsSpent,
          prize,
          operatorId: ctx.user.id,
        });

        // Check and update achievements
        const completedAchievements = await db.checkAndUpdateAchievements(input.studentId);

        return { 
          success: true, 
          prize, 
          newPoints,
          completedAchievements: completedAchievements.length > 0 ? completedAchievements : undefined
        };
      }),

    history: publicProcedure
      .input(z.object({
        studentId: z.number().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        if (input.studentId) {
          return await db.getLotteryRecordsByStudent(input.studentId, input.limit);
        }
        return await db.getAllLotteryRecords(input.limit);
      }),
  }),

  admin: router({
    // Get all reward redemptions with optional status filter
    getRedemptions: publicProcedure
      .input(z.object({
        status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'DELIVERED']).optional(),
      }))
      .query(async ({ input }) => {
        return await db.getAllRewardRedemptions(input.status);
      }),

    // Approve a redemption
    approveRedemption: publicProcedure
      .input(z.object({
        redemptionId: z.number(),
        adminNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateRedemptionStatus(input.redemptionId, 'APPROVED', input.adminNote);
        return { success: true };
      }),

    // Reject a redemption
    rejectRedemption: publicProcedure
      .input(z.object({
        redemptionId: z.number(),
        adminNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Get redemption details to refund golden keys
        const redemption = await db.getRedemptionById(input.redemptionId);
        if (!redemption) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Redemption not found' });
        }

        // Refund golden keys to student
        const student = await db.getStudentById(redemption.studentId);
        if (student) {
          const dbInstance = await db.getDb();
          if (dbInstance) {
            const currentGoldenKeys = await dbInstance.execute(
              `SELECT quantity FROM studentKeys WHERE studentId = ${redemption.studentId} AND keyType = 'GOLD' AND quality = 'GOLD'`
            );
            const goldenKeyRow = ((currentGoldenKeys[0] || []) as unknown as any[])[0];
            const newQuantity = (goldenKeyRow?.quantity || 0) + redemption.requiredGoldenKeys;
            
            await dbInstance.execute(`
              UPDATE studentKeys 
              SET quantity = ${newQuantity}, updatedAt = '${new Date().toISOString()}'
              WHERE studentId = ${redemption.studentId} AND keyType = 'GOLD' AND quality = 'GOLD'
            `);
          }
        }

        await db.updateRedemptionStatus(input.redemptionId, 'REJECTED', input.adminNote);
        return { success: true };
      }),

    // Mark as delivered
    markAsDelivered: publicProcedure
      .input(z.object({
        redemptionId: z.number(),
        adminNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateRedemptionStatus(input.redemptionId, 'DELIVERED', input.adminNote);
        return { success: true };
      }),
  }),

  achievements: router({
    // Test API
    test: publicProcedure.query(async () => {
      return { success: true, message: 'Test API works!' };
    }),

    // Get achievement leaderboard
    leaderboard: publicProcedure.query(async () => {
      return await db.getAchievementLeaderboard();
    }),

    // Get student's recent achievements
    recentAchievements: publicProcedure
      .input(z.object({
        studentId: z.number(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getStudentRecentAchievements(input.studentId, input.limit);
      }),
    
    // Get student's all achievements with progress
    getStudentAchievements: publicProcedure
      .input(z.object({
        studentId: z.number(),
      }))
      .query(async ({ input }) => {
        const dbInstance = await db.getDb();
        if (!dbInstance) return [];
        
        const [rows] = await (dbInstance as any).execute(`
          SELECT 
            a.id,
            a.code,
            a.name,
            a.description,
            a.category,
            a.conditionType,
            a.conditionValue as targetValue,
            a.conditionData,
            a.rewardLevel,
            a.rewardType,
            a.rewardAmount,
            a.rewardData,
            COALESCE(sa.progress, 0) as currentProgress,
            COALESCE(sa.completed, 0) as isCompleted,
            sa.completedAt
          FROM achievements a
          LEFT JOIN studentAchievements sa ON a.id = sa.achievementId AND sa.studentId = ${input.studentId}
          ORDER BY a.category, a.id
        `);
        
        return rows as any[];
      }),
  }),

  rewards: router({
    // Get all rewards grouped by tier
    getAllRewards: publicProcedure.query(async () => {
      const dbInstance = await db.getDb();
      if (!dbInstance) return [];
      
      const [rows] = await (dbInstance as any).execute(`
        SELECT id, name, description, tier, requiredGoldenKeys, stock, imageUrl
        FROM rewards
        ORDER BY tier, id
      `);
      
      return rows as any[];
    }),

    // Get student's golden keys balance
    getStudentGoldenKeys: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        const dbInstance = await db.getDb();
        if (!dbInstance) return { goldenKeys: 0 };
        
        const [rows] = await (dbInstance as any).execute(`
          SELECT goldenKeys FROM students WHERE id = ${input.studentId}
        `);
        
        const student = (rows as any[])[0];
        return { goldenKeys: student?.goldenKeys || 0 };
      }),

    // Redeem a reward
    redeemReward: publicProcedure
      .input(z.object({
        studentId: z.number(),
        rewardId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const dbInstance = await db.getDb();
        if (!dbInstance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: '資料庫不可用' });
        
        // Get reward info
        const [rewardRows] = await (dbInstance as any).execute(`
          SELECT * FROM rewards WHERE id = ${input.rewardId}
        `);
        const reward = (rewardRows as any[])[0];
        if (!reward) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到該獎品' });
        }
        
        // Check stock
        if (reward.stock <= 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '該獎品已售罄' });
        }
        
        // Get student's golden keys
        const [studentRows] = await (dbInstance as any).execute(`
          SELECT goldenKeys FROM students WHERE id = ${input.studentId}
        `);
        const student = (studentRows as any[])[0];
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到學生' });
        }
        
        // Check if student has enough golden keys
        if (student.goldenKeys < reward.requiredGoldenKeys) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: `金鑰匙不足，需要 ${reward.requiredGoldenKeys} 個，目前只有 ${student.goldenKeys} 個` 
          });
        }
        
        // Deduct golden keys
        await (dbInstance as any).execute(`
          UPDATE students 
          SET goldenKeys = goldenKeys - ${reward.requiredGoldenKeys}
          WHERE id = ${input.studentId}
        `);
        
        // Decrease stock
        await (dbInstance as any).execute(`
          UPDATE rewards 
          SET stock = stock - 1
          WHERE id = ${input.rewardId}
        `);
        
        // Create redemption record
        await (dbInstance as any).execute(`
          INSERT INTO rewardRedemptions (studentId, rewardId, status, createdAt, updatedAt)
          VALUES (${input.studentId}, ${input.rewardId}, 'pending', '${new Date().toISOString()}', '${new Date().toISOString()}')
        `);
        
        return { success: true, message: '兌換成功！請等待管理員審核' };
      }),

    // Get student's redemption history
    getStudentRedemptions: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        const dbInstance = await db.getDb();
        if (!dbInstance) return [];
        
        const [rows] = await (dbInstance as any).execute(`
          SELECT 
            rr.id,
            rr.status,
            rr.adminNote,
            rr.createdAt,
            rr.updatedAt,
            r.name as rewardName,
            r.tier as rewardTier,
            r.description as rewardDescription,
            r.requiredGoldenKeys
          FROM rewardRedemptions rr
          JOIN rewards r ON rr.rewardId = r.id
          WHERE rr.studentId = ${input.studentId}
          ORDER BY rr.createdAt DESC
        `);
        
        return rows as any[];
      }),
  }),
});

export type AppRouter = typeof appRouter;
