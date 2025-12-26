import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
export * from "./models/chat";

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  time: text("time").notNull(),
  completed: boolean("completed").default(false).notNull(),
});

export const emergencyContacts = pgTable("emergency_contacts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  relation: text("relation").notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  mood: text("mood").notNull(),
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const medicalProfile = pgTable("medical_profile", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  fullName: text("full_name"),
  age: integer("age"),
  location: text("location"),
  dueDate: timestamp("due_date"),
  currentWeek: integer("current_week"),
  doctorName: text("doctor_name"),
  hospitalName: text("hospital_name"),
  hospitalAddress: text("hospital_address"),
  bloodType: text("blood_type"),
});

export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  doctorName: text("doctor_name").notNull(),
  diagnosis: text("diagnosis"),
  prescribedDate: timestamp("prescribed_date").defaultNow().notNull(),
  notes: text("notes"),
});

export const dietPlans = pgTable("diet_plans", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  prescriptionId: integer("prescription_id").references(() => prescriptions.id),
  title: text("title").notNull(), // e.g., "High Iron Diet"
  meals: text("meals").array().notNull(), // Array of meal descriptions
  recommendations: text("recommendations"), // Overall health tips
  active: boolean("active").default(true).notNull(),
});

// Insert Schemas
export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });
export const insertContactSchema = createInsertSchema(emergencyContacts).omit({ id: true });
export const insertJournalSchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true });
export const insertProfileSchema = createInsertSchema(medicalProfile).omit({ id: true });
export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({ id: true, prescribedDate: true });
export const insertDietPlanSchema = createInsertSchema(dietPlans).omit({ id: true });

// Types
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournal = z.infer<typeof insertJournalSchema>;

export type MedicalProfile = typeof medicalProfile.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;

export type DietPlan = typeof dietPlans.$inferSelect;
export type InsertDietPlan = z.infer<typeof insertDietPlanSchema>;
