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
    
    getModificationHistory: publicProcedure
      .query(async () => {
        const history = await db.getAllModificationHistory();
        const students = await db.getAllStudents();
        
        // 將歷史記錄與學生資料結合
        return history.map(record => {
          const student = students.find(s => s.id === record.studentId);
          return {
            ...record,
            studentName: student?.name || '未知',
            studentNumber: student?.studentNumber || '未知',
          };
        });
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

        return { success: true, prize, newPoints };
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

        return { success: true, prize, newPoints };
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
});

export type AppRouter = typeof appRouter;
