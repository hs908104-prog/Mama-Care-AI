import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth & Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Helper to get userId from req.user
  const getUserId = (req: any) => req.user?.claims?.sub;

  // Reminders
  app.get(api.reminders.list.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    let reminders = await storage.getReminders(userId);

    // Lazy seed default reminders if none exist
    if (reminders.length === 0) {
      const defaults = [
        { type: "hydration", title: "Drink water", time: "09:00", userId },
        { type: "hydration", title: "Drink water", time: "12:00", userId },
        { type: "hydration", title: "Drink water", time: "15:00", userId },
        { type: "hydration", title: "Drink water", time: "18:00", userId },
        { type: "medication", title: "Prenatal Vitamins", time: "08:00", userId },
        { type: "sleep", title: "Prepare for bed", time: "22:00", userId },
      ];
      
      // Create them sequentially to preserve order if that mattered, but parallel is fine here
      await Promise.all(defaults.map(r => storage.createReminder(r)));
      
      reminders = await storage.getReminders(userId);
    }

    res.json(reminders);
  });

  app.post(api.reminders.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.reminders.create.input.parse(req.body);
      const reminder = await storage.createReminder({ ...input, userId });
      res.status(201).json(reminder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.reminders.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.reminders.update.input.parse(req.body);
      // Ideally check if reminder belongs to user
      const reminder = await storage.updateReminder(id, input);
      res.json(reminder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.reminders.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteReminder(id);
    res.status(204).send();
  });

  // Contacts
  app.get(api.contacts.list.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const contacts = await storage.getContacts(userId);
    res.json(contacts);
  });

  app.post(api.contacts.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact({ ...input, userId });
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.contacts.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteContact(id);
    res.status(204).send();
  });

  // Journal
  app.get(api.journal.list.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const entries = await storage.getJournalEntries(userId);
    res.json(entries);
  });

  app.post(api.journal.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.journal.create.input.parse(req.body);
      const entry = await storage.createJournalEntry({ ...input, userId });
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Profile
  app.get(api.profile.get.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const profile = await storage.getProfile(userId);
    res.json(profile || null);
  });

  app.post(api.profile.update.path, isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.profile.update.input.parse(req.body);
      const profile = await storage.updateProfile(userId, input);
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}
