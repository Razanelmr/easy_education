import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============================================================================
  // PUBLIC PROCEDURES
  // ============================================================================

  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().min(1),
          serviceType: z.enum(["tutoring", "training", "workshop", "general"]),
          message: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createContactSubmission(input);
        // Notify owner
        await notifyOwner({
          title: "Nouveau message de contact",
          content: `De: ${input.firstName} ${input.lastName}\nEmail: ${input.email}\nTél: ${input.phone}\nService: ${input.serviceType}\nMessage: ${input.message || "N/A"}`,
        });
        return { success: true };
      }),
  }),

  registration: router({
    submit: publicProcedure
      .input(
        z.object({
          type: z.enum(["tutoring", "training", "workshop"]),
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().min(1),
          message: z.string().optional(),
          levelId: z.number().optional(),
          subjectId: z.number().optional(),
          trainingId: z.number().optional(),
          workshopId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createRegistration(input);
        // Notify owner
        await notifyOwner({
          title: "Nouvelle inscription",
          content: `Type: ${input.type}\nDe: ${input.firstName} ${input.lastName}\nEmail: ${input.email}\nTél: ${input.phone}\nMessage: ${input.message || "N/A"}`,
        });
        return { success: true };
      }),
  }),

  testimonials: router({
    list: publicProcedure.query(async () => {
      return db.getTestimonials(true);
    }),
  }),

  // ============================================================================
  // ADMIN PROCEDURES
  // ============================================================================

  admin: router({
    stats: adminProcedure.query(async () => {
      return db.getDashboardStats();
    }),

    // Teachers
    teachers: router({
      list: adminProcedure.query(async () => {
        return db.getTeachers();
      }),
      create: adminProcedure
        .input(
          z.object({
            firstName: z.string().min(1),
            lastName: z.string().min(1),
            email: z.string().optional(),
            phone: z.string().optional(),
            bio: z.string().optional(),
            diploma: z.string().optional(),
            experience: z.string().optional(),
            skills: z.array(z.string()).optional(),
            languages: z.array(z.string()).optional(),
          })
        )
        .mutation(async ({ input }) => {
          await db.createTeacher(input);
          return { success: true };
        }),
      update: adminProcedure
        .input(
          z.object({
            id: z.number(),
            firstName: z.string().optional(),
            lastName: z.string().optional(),
            email: z.string().optional(),
            phone: z.string().optional(),
            bio: z.string().optional(),
            diploma: z.string().optional(),
            experience: z.string().optional(),
            skills: z.array(z.string()).optional(),
            languages: z.array(z.string()).optional(),
            isActive: z.boolean().optional(),
          })
        )
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await db.updateTeacher(id, data);
          return { success: true };
        }),
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteTeacher(input.id);
          return { success: true };
        }),
    }),

    // Registrations
    registrations: router({
      list: adminProcedure.query(async () => {
        return db.getRegistrations();
      }),
      updateStatus: adminProcedure
        .input(
          z.object({
            id: z.number(),
            status: z.enum(["pending", "confirmed", "rejected", "completed"]),
          })
        )
        .mutation(async ({ input }) => {
          await db.updateRegistrationStatus(input.id, input.status);
          return { success: true };
        }),
    }),

    // Contacts
    contacts: router({
      list: adminProcedure.query(async () => {
        return db.getContactSubmissions();
      }),
      updateStatus: adminProcedure
        .input(
          z.object({
            id: z.number(),
            status: z.enum(["new", "read", "responded"]),
          })
        )
        .mutation(async ({ input }) => {
          await db.updateContactStatus(input.id, input.status);
          return { success: true };
        }),
    }),

    // Testimonials
    testimonials: router({
      list: adminProcedure.query(async () => {
        return db.getTestimonials(false);
      }),
      create: adminProcedure
        .input(
          z.object({
            studentName: z.string().min(1),
            trainingOrLevel: z.string().min(1),
            comment: z.string().min(1),
            rating: z.number().min(1).max(5).optional(),
          })
        )
        .mutation(async ({ input }) => {
          await db.createTestimonial(input);
          return { success: true };
        }),
      approve: adminProcedure
        .input(
          z.object({
            id: z.number(),
            isApproved: z.boolean(),
          })
        )
        .mutation(async ({ input }) => {
          await db.approveTestimonial(input.id, input.isApproved);
          return { success: true };
        }),
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteTestimonial(input.id);
          return { success: true };
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
