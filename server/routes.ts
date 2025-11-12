import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { TimeEntry, PMSummary, ReportSummary } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/report", async (req, res) => {
    try {
      const { from, to } = req.query;
      
      const fromDate = from ? new Date(from as string) : undefined;
      const toDate = to ? new Date(to as string) : undefined;

      const entries = await storage.getTimeEntriesByDateRange(fromDate, toDate);

      const pmMap = new Map<string, TimeEntry[]>();
      
      entries.forEach(entry => {
        const existing = pmMap.get(entry.pmName) || [];
        existing.push(entry);
        pmMap.set(entry.pmName, existing);
      });

      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const pmSummaries: PMSummary[] = Array.from(pmMap.entries()).map(([pmName, pmEntries]) => {
        const totalHours = pmEntries.reduce((sum, entry) => sum + entry.hours, 0);
        const sortedEntries = pmEntries.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        const lastEntryDate = sortedEntries.length > 0 
          ? new Date(sortedEntries[0].date)
          : null;
        
        const status: "complete" | "missing" = 
          lastEntryDate && lastEntryDate >= yesterday ? "complete" : "missing";

        return {
          pmName,
          totalHours,
          lastEntryDate,
          status,
          entries: sortedEntries,
        };
      });

      pmSummaries.sort((a, b) => a.pmName.localeCompare(b.pmName));

      const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
      const activePMs = pmSummaries.length;
      const missingEntries = pmSummaries.filter(pm => pm.status === "missing").length;

      const summary: ReportSummary = {
        totalHours,
        activePMs,
        missingEntries,
      };

      res.json({
        summary,
        pmSummaries,
      });
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Error al generar el reporte" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
