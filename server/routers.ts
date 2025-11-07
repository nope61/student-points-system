import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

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
    list: publicProcedure.query(async () => {
      return await db.getAllStudents();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentById(input.id);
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

  lottery: router({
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
