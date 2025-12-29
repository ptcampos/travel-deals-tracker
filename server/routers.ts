import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { getActiveDeals, getDealById, getDashboardStats, getRecentLogs, getLogsBySource, updateDeal } from "./db";
import { updateAllDeals } from "./dealUpdater";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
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

  deals: router({
    list: publicProcedure
      .input(
        z.object({
          type: z.enum(["flight", "cruise"]).optional(),
          minDiscount: z.number().min(0).max(100).optional(),
          maxDiscount: z.number().min(0).max(100).optional(),
          origin: z.string().optional(),
          destination: z.string().optional(),
          limit: z.number().min(1).max(100).optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        const deals = await getActiveDeals(input);
        return deals;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const deal = await getDealById(input.id);
        return deal || null;
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number(), active: z.boolean() }))
      .mutation(async ({ input }) => {
        await updateDeal(input.id, { active: input.active });
        return { success: true };
      }),

    triggerUpdate: adminProcedure
      .mutation(async () => {
        const result = await updateAllDeals();
        return result;
      }),
  }),

  admin: router({
    stats: adminProcedure.query(async () => {
      const stats = await getDashboardStats();
      return stats;
    }),

    logs: adminProcedure
      .input(
        z.object({
          source: z.string().optional(),
          limit: z.number().min(1).max(100).optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        if (input?.source) {
          return await getLogsBySource(input.source, input.limit);
        }
        return await getRecentLogs(input?.limit);
      }),
  }),
});

export type AppRouter = typeof appRouter;
