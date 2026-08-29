import { eq, desc, sql, and, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  teachers,
  registrations,
  contactSubmissions,
  testimonials,
  trainings,
  workshops,
  news,
  tutoringLevels,
  subjects,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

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
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db
      .insert(users)
      .values(values)
      .onDuplicateKeyUpdate({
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

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// DASHBOARD STATS
// ============================================================================

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const [teacherCount] = await db.select({ count: count() }).from(teachers);
  const [registrationCount] = await db.select({ count: count() }).from(registrations);
  const [contactCount] = await db.select({ count: count() }).from(contactSubmissions);
  const [testimonialCount] = await db.select({ count: count() }).from(testimonials);

  const [pendingRegistrations] = await db
    .select({ count: count() })
    .from(registrations)
    .where(eq(registrations.status, "pending"));

  const [newContacts] = await db
    .select({ count: count() })
    .from(contactSubmissions)
    .where(eq(contactSubmissions.status, "new"));

  return {
    teachers: teacherCount?.count || 0,
    registrations: registrationCount?.count || 0,
    contacts: contactCount?.count || 0,
    testimonials: testimonialCount?.count || 0,
    pendingRegistrations: pendingRegistrations?.count || 0,
    newContacts: newContacts?.count || 0,
  };
}

// ============================================================================
// TEACHERS CRUD
// ============================================================================

export async function getTeachers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(teachers).orderBy(desc(teachers.createdAt));
}

export async function createTeacher(data: {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  bio?: string;
  diploma?: string;
  experience?: string;
  skills?: string[];
  languages?: string[];
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(teachers).values(data);
}

export async function updateTeacher(
  id: number,
  data: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    bio: string;
    diploma: string;
    experience: string;
    skills: string[];
    languages: string[];
    isActive: boolean;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(teachers).set(data).where(eq(teachers.id, id));
}

export async function deleteTeacher(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(teachers).where(eq(teachers.id, id));
}

// ============================================================================
// REGISTRATIONS
// ============================================================================

export async function getRegistrations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(registrations).orderBy(desc(registrations.createdAt));
}

export async function updateRegistrationStatus(id: number, status: "pending" | "confirmed" | "rejected" | "completed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(registrations).set({ status }).where(eq(registrations.id, id));
}

export async function createRegistration(data: {
  type: "tutoring" | "training" | "workshop";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message?: string;
  levelId?: number;
  subjectId?: number;
  trainingId?: number;
  workshopId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(registrations).values(data);
}

// ============================================================================
// CONTACT SUBMISSIONS
// ============================================================================

export async function getContactSubmissions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
}

export async function createContactSubmission(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  serviceType: "tutoring" | "training" | "workshop" | "general";
  message?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(contactSubmissions).values(data);
}

export async function updateContactStatus(id: number, status: "new" | "read" | "responded") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(contactSubmissions).set({ status }).where(eq(contactSubmissions.id, id));
}

// ============================================================================
// TESTIMONIALS
// ============================================================================

export async function getTestimonials(approvedOnly = false) {
  const db = await getDb();
  if (!db) return [];
  if (approvedOnly) {
    return db.select().from(testimonials).where(eq(testimonials.isApproved, true)).orderBy(desc(testimonials.createdAt));
  }
  return db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
}

export async function createTestimonial(data: {
  studentName: string;
  trainingOrLevel: string;
  comment: string;
  rating?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(testimonials).values(data);
}

export async function approveTestimonial(id: number, isApproved: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(testimonials).set({ isApproved }).where(eq(testimonials.id, id));
}

export async function deleteTestimonial(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(testimonials).where(eq(testimonials.id, id));
}
