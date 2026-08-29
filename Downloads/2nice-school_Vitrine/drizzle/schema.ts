import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
  tinyint,
  datetime,
  date,
} from "drizzle-orm/mysql-core";

// ============================================================================
// CORE AUTHENTICATION & USERS
// ============================================================================

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "secretary", "teacher"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================================================
// SCHOOL SETTINGS & INFORMATION
// ============================================================================

export const campuses = mysqlTable("campuses", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull().unique(), // "sidi_mabrouk" or "nouvelle_ville"
  address: text("address"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Campus = typeof campuses.$inferSelect;
export type InsertCampus = typeof campuses.$inferInsert;

export const campusPhones = mysqlTable("campus_phones", {
  id: int("id").autoincrement().primaryKey(),
  campusId: int("campusId").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  type: mysqlEnum("type", ["primary", "secondary"]).default("primary"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CampusPhone = typeof campusPhones.$inferSelect;
export type InsertCampusPhone = typeof campusPhones.$inferInsert;

export const schoolSettings = mysqlTable("school_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SchoolSetting = typeof schoolSettings.$inferSelect;
export type InsertSchoolSetting = typeof schoolSettings.$inferInsert;

// ============================================================================
// TRANSLATIONS (Multilingual Content)
// ============================================================================

export const translations = mysqlTable("translations", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 255 }).notNull(),
  language: mysqlEnum("language", ["fr", "en", "ar"]).notNull(),
  value: text("value").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Translation = typeof translations.$inferSelect;
export type InsertTranslation = typeof translations.$inferInsert;

// ============================================================================
// TEACHERS
// ============================================================================

export const teachers = mysqlTable("teachers", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  bio: text("bio"),
  diploma: text("diploma"),
  experience: text("experience"),
  skills: json("skills").$type<string[]>(),
  languages: json("languages").$type<string[]>(),
  profileImageUrl: text("profileImageUrl"),
  socialLinks: json("socialLinks").$type<Record<string, string>>(),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = typeof teachers.$inferInsert;

// ============================================================================
// TUTORING LEVELS & SUBJECTS
// ============================================================================

export const tutoringLevels = mysqlTable("tutoring_levels", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull().unique(), // "primaire", "cem", "lycee", "universitaire"
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TutoringLevel = typeof tutoringLevels.$inferSelect;
export type InsertTutoringLevel = typeof tutoringLevels.$inferInsert;

export const subjects = mysqlTable("subjects", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull(),
  levelId: int("levelId").notNull(),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = typeof subjects.$inferInsert;

// ============================================================================
// TUTORING GROUPS & SCHEDULES
// ============================================================================

export const groups = mysqlTable("groups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  levelId: int("levelId").notNull(),
  subjectId: int("subjectId").notNull(),
  teacherId: int("teacherId").notNull(),
  maxStudents: int("maxStudents").default(10),
  currentStudents: int("currentStudents").default(0),
  price: decimal("price", { precision: 10, scale: 2 }),
  campusId: int("campusId"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Group = typeof groups.$inferSelect;
export type InsertGroup = typeof groups.$inferInsert;

export const schedules = mysqlTable("schedules", {
  id: int("id").autoincrement().primaryKey(),
  entityType: mysqlEnum("entityType", ["group", "teacher", "training", "workshop"]),
  entityId: int("entityId").notNull(),
  dayOfWeek: int("dayOfWeek").notNull(), // 0-6 (Monday-Sunday)
  startTime: varchar("startTime", { length: 5 }).notNull(), // HH:MM
  endTime: varchar("endTime", { length: 5 }).notNull(), // HH:MM
  academicYear: varchar("academicYear", { length: 20 }), // "2024-2025"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = typeof schedules.$inferInsert;

// ============================================================================
// PROFESSIONAL TRAINING DOMAINS & TRAININGS
// ============================================================================

export const trainingDomains = mysqlTable("training_domains", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull().unique(),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TrainingDomain = typeof trainingDomains.$inferSelect;
export type InsertTrainingDomain = typeof trainingDomains.$inferInsert;

export const trainings = mysqlTable("trainings", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull(),
  domainId: int("domainId").notNull(),
  description: text("description"),
  objectives: json("objectives").$type<string[]>(),
  skills: json("skills").$type<string[]>(),
  program: text("program"),
  prerequisites: text("prerequisites"),
  duration: varchar("duration", { length: 100 }), // e.g., "3 months"
  totalHours: int("totalHours"),
  theoryHours: int("theoryHours"),
  practiceHours: int("practiceHours"),
  evaluation: text("evaluation"),
  diploma: text("diploma"),
  internships: text("internships"),
  careerPaths: text("careerPaths"),
  price: decimal("price", { precision: 10, scale: 2 }),
  installmentPlans: json("installmentPlans").$type<Array<{ months: number; amount: string }>>(),
  imageUrl: text("imageUrl"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Training = typeof trainings.$inferSelect;
export type InsertTraining = typeof trainings.$inferInsert;

// ============================================================================
// WORKSHOPS
// ============================================================================

export const workshops = mysqlTable("workshops", {
  id: int("id").autoincrement().primaryKey(),
  nameKey: varchar("nameKey", { length: 100 }).notNull().unique(), // "pottery", "drawing", "music"
  description: text("description"),
  objectives: json("objectives").$type<string[]>(),
  program: text("program"),
  publicTarget: text("publicTarget"),
  conditions: text("conditions"),
  duration: varchar("duration", { length: 100 }),
  totalHours: int("totalHours"),
  price: decimal("price", { precision: 10, scale: 2 }),
  materialsProvided: json("materialsProvided").$type<string[]>(),
  imageUrl: text("imageUrl"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workshop = typeof workshops.$inferSelect;
export type InsertWorkshop = typeof workshops.$inferInsert;

// ============================================================================
// REGISTRATIONS
// ============================================================================

export const registrations = mysqlTable("registrations", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["tutoring", "training", "workshop"]).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  campusId: int("campusId"),
  // For tutoring
  levelId: int("levelId"),
  subjectId: int("subjectId"),
  groupId: int("groupId"),
  // For training
  trainingId: int("trainingId"),
  // For workshop
  workshopId: int("workshopId"),
  // General
  message: text("message"),
  status: mysqlEnum("status", ["pending", "confirmed", "rejected", "completed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = typeof registrations.$inferInsert;

// ============================================================================
// TESTIMONIALS
// ============================================================================

export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),
  studentName: varchar("studentName", { length: 100 }).notNull(),
  trainingOrLevel: varchar("trainingOrLevel", { length: 100 }).notNull(),
  comment: text("comment").notNull(),
  rating: tinyint("rating").default(5), // 1-5
  imageUrl: text("imageUrl"),
  isApproved: boolean("isApproved").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = typeof testimonials.$inferInsert;

// ============================================================================
// NEWS & ARTICLES
// ============================================================================

export const news = mysqlTable("news", {
  id: int("id").autoincrement().primaryKey(),
  titleKey: varchar("titleKey", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content"),
  imageUrl: text("imageUrl"),
  author: varchar("author", { length: 100 }),
  isPublished: boolean("isPublished").default(false),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type News = typeof news.$inferSelect;
export type InsertNews = typeof news.$inferInsert;

// ============================================================================
// MEDIA
// ============================================================================

export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: text("fileKey").notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  size: int("size"),
  category: mysqlEnum("category", ["teacher", "training", "workshop", "news", "gallery", "other"]).default("other"),
  uploadedBy: int("uploadedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

// ============================================================================
// CONTACT FORM SUBMISSIONS
// ============================================================================

export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  campusId: int("campusId"),
  serviceType: mysqlEnum("serviceType", ["tutoring", "training", "workshop", "general"]).notNull(),
  requestType: varchar("requestType", { length: 100 }),
  message: text("message"),
  status: mysqlEnum("status", ["new", "read", "responded"]).default("new"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

// ============================================================================
// FAQ
// ============================================================================

export const faqs = mysqlTable("faqs", {
  id: int("id").autoincrement().primaryKey(),
  questionKey: varchar("questionKey", { length: 255 }).notNull(),
  answerKey: varchar("answerKey", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["tutoring", "training", "workshop", "general"]).notNull(),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FAQ = typeof faqs.$inferSelect;
export type InsertFAQ = typeof faqs.$inferInsert;

// ============================================================================
// NEWSLETTER SUBSCRIPTIONS
// ============================================================================

export const newsletterSubscriptions = mysqlTable("newsletter_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  isSubscribed: boolean("isSubscribed").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type InsertNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;
