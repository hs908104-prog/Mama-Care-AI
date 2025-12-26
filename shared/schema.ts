import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
export * from "./models/chat";

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(), // Stores the auth user id
  type: text("type").notNull(), // 'medication', 'hydration', 'sleep', 'appointment', 'custom'
  title: text("title").notNull(),
  description: text("description"),
  time: text("time").notNull(), // HH:mm format
  completed: boolean("completed").default(false).notNull(),
  // For recurring daily reminders, we might just track completion for "today" in a separate table or reset.
  // For MVP, let's just assume these are created for specific dates or we show them daily.
  // Let's keep it simple: Basic daily reminders.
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
  mood: text("mood").notNull(), // 'happy', 'tired', 'stressed', 'calm'
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const medicalProfile = pgTable("medical_profile", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  dueDate: timestamp("due_date"),
  currentWeek: integer("current_week"), // Calculated or stored
  doctorName: text("doctor_name"),
  hospitalName: text("hospital_name"),
  hospitalAddress: text("hospital_address"),
  bloodType: text("blood_type"),
});

// Insert Schemas
export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });
export const insertContactSchema = createInsertSchema(emergencyContacts).omit({ id: true });
export const insertJournalSchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true });
export const insertProfileSchema = createInsertSchema(medicalProfile).omit({ id: true });

// Types
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournal = z.infer<typeof insertJournalSchema>;

export type MedicalProfile = typeof medicalProfile.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
