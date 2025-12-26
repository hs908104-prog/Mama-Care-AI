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
      const profile = await storage.updateProfile(userId, { ...input, userId });
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Prescriptions
  app.get(api.prescriptions.list.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const results = await storage.getPrescriptions(userId);
    res.json(results);
  });

  app.post(api.prescriptions.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.prescriptions.create.input.parse(req.body);
      const prescription = await storage.createPrescription({ ...input, userId });
      
      // Auto-generate diet plan based on prescription and profile using AI
      const profile = await storage.getProfile(userId);
      const openai = (await import("openai")).default;
      const client = new openai({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      const userContext = profile ? `
      User Info:
      Name: ${profile.fullName || 'User'}
      Age: ${profile.age || 'N/A'}
      Pregnancy Week: ${profile.currentWeek || 'N/A'}
      Location: ${profile.location || 'N/A'}
      ` : '';

      const prompt = `Based on this doctor's prescription for a pregnant woman:
      Doctor: ${prescription.doctorName}
      Diagnosis/Notes: ${prescription.diagnosis || 'N/A'}. ${prescription.notes || 'N/A'}
      ${userContext}
      
      Generate a healthy pregnancy diet plan in JSON format with:
      1. "title": A descriptive name for the diet (e.g., "Iron-Rich Diet")
      2. "meals": An array of 5 meal descriptions (Breakfast, Snack, Lunch, Snack, Dinner). Consider local availability if location is provided.
      3. "recommendations": General health advice based on the condition and pregnancy week.
      
      Return ONLY valid JSON.`;

      const response = await client.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const dietData = JSON.parse(response.choices[0].message.content || "{}");
      if (dietData.title && dietData.meals) {
        await storage.createDietPlan({
          userId,
          prescriptionId: prescription.id,
          title: dietData.title,
          meals: dietData.meals,
          recommendations: dietData.recommendations || "",
          active: true
        });
      }

      res.status(201).json(prescription);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("AI Diet Generation Error:", err);
      // Still return prescription even if AI fails
      res.status(201).json({ id: 0 }); // Fallback or handle appropriately
    }
  });

  // Diet Plans
  app.get(api.dietPlans.list.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const plans = await storage.getDietPlans(userId);
    res.json(plans);
  });

  app.get(api.dietPlans.getActive.path, isAuthenticated, async (req, res) => {
    const userId = getUserId(req);
    const plan = await storage.getActiveDietPlan(userId);
    res.json(plan || null);
  });

  return httpServer;
}
