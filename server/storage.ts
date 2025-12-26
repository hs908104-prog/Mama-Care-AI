import { db } from "./db";
import { 
  reminders, emergencyContacts, journalEntries, medicalProfile,
  prescriptions, dietPlans,
  type InsertReminder, type InsertContact, type InsertJournal, type InsertProfile,
  type InsertPrescription, type InsertDietPlan,
  type Reminder, type EmergencyContact, type JournalEntry, type MedicalProfile,
  type Prescription, type DietPlan
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Reminders
  getReminders(userId: string): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, updates: Partial<InsertReminder>): Promise<Reminder>;
  deleteReminder(id: number): Promise<void>;

  // Contacts
  getContacts(userId: string): Promise<EmergencyContact[]>;
  createContact(contact: InsertContact): Promise<EmergencyContact>;
  deleteContact(id: number): Promise<void>;

  // Journal
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournal): Promise<JournalEntry>;

  // Profile
  getProfile(userId: string): Promise<MedicalProfile | undefined>;
  updateProfile(userId: string, profile: InsertProfile): Promise<MedicalProfile>;

  // Prescriptions
  getPrescriptions(userId: string): Promise<Prescription[]>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;

  // Diet Plans
  getDietPlans(userId: string): Promise<DietPlan[]>;
  getActiveDietPlan(userId: string): Promise<DietPlan | undefined>;
  createDietPlan(dietPlan: InsertDietPlan): Promise<DietPlan>;
}

export class DatabaseStorage implements IStorage {
  // Reminders
  async getReminders(userId: string): Promise<Reminder[]> {
    return await db.select().from(reminders).where(eq(reminders.userId, userId));
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const [created] = await db.insert(reminders).values(reminder).returning();
    return created;
  }

  async updateReminder(id: number, updates: Partial<InsertReminder>): Promise<Reminder> {
    const [updated] = await db.update(reminders)
      .set(updates)
      .where(eq(reminders.id, id))
      .returning();
    return updated;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  // Contacts
  async getContacts(userId: string): Promise<EmergencyContact[]> {
    return await db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId));
  }

  async createContact(contact: InsertContact): Promise<EmergencyContact> {
    const [created] = await db.insert(emergencyContacts).values(contact).returning();
    return created;
  }

  async deleteContact(id: number): Promise<void> {
    await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
  }

  // Journal
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries).where(eq(journalEntries.userId, userId));
  }

  async createJournalEntry(entry: InsertJournal): Promise<JournalEntry> {
    const [created] = await db.insert(journalEntries).values(entry).returning();
    return created;
  }

  // Profile
  async getProfile(userId: string): Promise<MedicalProfile | undefined> {
    const [profile] = await db.select().from(medicalProfile).where(eq(medicalProfile.userId, userId));
    return profile;
  }

  async updateProfile(userId: string, profileData: InsertProfile): Promise<MedicalProfile> {
    const [updated] = await db.insert(medicalProfile)
      .values({ ...profileData, userId })
      .onConflictDoUpdate({
        target: medicalProfile.userId,
        set: profileData,
      })
      .returning();
    return updated;
  }

  // Prescriptions
  async getPrescriptions(userId: string): Promise<Prescription[]> {
    return await db.select().from(prescriptions).where(eq(prescriptions.userId, userId));
  }

  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const [created] = await db.insert(prescriptions).values(prescription).returning();
    return created;
  }

  // Diet Plans
  async getDietPlans(userId: string): Promise<DietPlan[]> {
    return await db.select().from(dietPlans).where(eq(dietPlans.userId, userId));
  }

  async getActiveDietPlan(userId: string): Promise<DietPlan | undefined> {
    const [plan] = await db.select()
      .from(dietPlans)
      .where(and(eq(dietPlans.userId, userId), eq(dietPlans.active, true)));
    return plan;
  }

  async createDietPlan(dietPlan: InsertDietPlan): Promise<DietPlan> {
    // Optionally deactivate previous plans
    await db.update(dietPlans)
      .set({ active: false })
      .where(eq(dietPlans.userId, dietPlan.userId));

    const [created] = await db.insert(dietPlans).values(dietPlan).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
