import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { syncPipefyToDatabase, getLastSyncTime } from "./sync-service";
import type { TimeEntry, PMSummary, ReportSummary } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/seed", async (req, res) => {
    try {
      await storage.clearAllData();
      await storage.seedSampleData();
      res.json({ success: true, message: "Sample data seeded successfully" });
    } catch (error) {
      console.error("Error seeding data:", error);
      res.status(500).json({ error: "Error al cargar datos de ejemplo" });
    }
  });

  app.post("/api/sync", async (req, res) => {
    try {
      console.log('📡 Manual sync triggered from frontend');
      const result = await syncPipefyToDatabase();
      res.json(result);
    } catch (error) {
      console.error("Error during manual sync:", error);
      res.status(500).json({ 
        success: false, 
        entriesCount: 0,
        error: "Error al sincronizar datos desde Pipefy" 
      });
    }
  });

  app.get("/api/sync/status", async (req, res) => {
    try {
      const lastSync = getLastSyncTime();
      res.json({
        lastSyncTime: lastSync,
        hasData: lastSync !== null
      });
    } catch (error) {
      res.status(500).json({ error: "Error al obtener estado de sincronización" });
    }
  });

  app.get("/api/report", async (req, res) => {
    try {
      const { from, to, pmName, status } = req.query;
      
      const fromDate = from ? new Date(from as string) : undefined;
      const toDate = to ? new Date(to as string) : undefined;

      let allEntries: TimeEntry[];
      let filteredEntries: TimeEntry[];

      allEntries = await storage.getTimeEntriesByDateRange();
      filteredEntries = await storage.getTimeEntriesByDateRange(fromDate, toDate);

      if (pmName) {
        allEntries = allEntries.filter(entry => entry.pmName === pmName as string);
        filteredEntries = filteredEntries.filter(entry => entry.pmName === pmName as string);
      }

      const allPMs = new Set<string>();
      const allPMEntriesMap = new Map<string, TimeEntry[]>();
      const filteredPMEntriesMap = new Map<string, TimeEntry[]>();
      
      allEntries.forEach(entry => {
        allPMs.add(entry.pmName);
        const existing = allPMEntriesMap.get(entry.pmName) || [];
        existing.push(entry);
        allPMEntriesMap.set(entry.pmName, existing);
      });

      filteredEntries.forEach(entry => {
        const existing = filteredPMEntriesMap.get(entry.pmName) || [];
        existing.push(entry);
        filteredPMEntriesMap.set(entry.pmName, existing);
      });

      const pmSummaries: PMSummary[] = Array.from(allPMs).map((currentPM) => {
        const allPMEntries = allPMEntriesMap.get(currentPM) || [];
        const filteredPMEntries = filteredPMEntriesMap.get(currentPM) || [];
        
        const totalHours = filteredPMEntries.reduce((sum, entry) => sum + entry.hours, 0);
        
        const sortedAllEntries = allPMEntries.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        const sortedFilteredEntries = filteredPMEntries.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        const lastEntryDate = sortedAllEntries.length > 0 
          ? new Date(sortedAllEntries[0].date)
          : null;
        
        let pmStatus: "complete" | "missing";
        if (fromDate || toDate) {
          pmStatus = filteredPMEntries.length > 0 ? "complete" : "missing";
        } else {
          const now = new Date();
          const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          pmStatus = lastEntryDate && lastEntryDate >= yesterday ? "complete" : "missing";
        }

        return {
          pmName: currentPM,
          totalHours,
          lastEntryDate,
          status: pmStatus,
          entries: sortedFilteredEntries,
        };
      });

      pmSummaries.sort((a, b) => a.pmName.localeCompare(b.pmName));

      let filteredSummaries = pmSummaries;
      if (status === 'complete') {
        filteredSummaries = pmSummaries.filter(pm => pm.status === 'complete');
      } else if (status === 'missing') {
        filteredSummaries = pmSummaries.filter(pm => pm.status === 'missing');
      }

      const totalHours = filteredSummaries.reduce((sum, pm) => sum + pm.totalHours, 0);
      const activePMs = filteredSummaries.filter(pm => pm.totalHours > 0).length;
      const missingEntries = filteredSummaries.filter(pm => pm.status === "missing").length;

      const summary: ReportSummary = {
        totalHours,
        activePMs,
        missingEntries,
      };

      const allPMNames = Array.from(allPMs).sort();

      res.json({
        summary,
        pmSummaries: filteredSummaries,
        availablePMs: allPMNames,
      });
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Error al generar el reporte" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
