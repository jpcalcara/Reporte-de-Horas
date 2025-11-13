import { type TimeEntry, type InsertTimeEntry, type PMSummary, type ReportSummary, timeEntries } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { gte, lte, and, sql } from "drizzle-orm";

export interface IStorage {
  getAllTimeEntries(): Promise<TimeEntry[]>;
  getTimeEntriesByDateRange(from?: Date, to?: Date): Promise<TimeEntry[]>;
  getTimeEntriesByPM(pmName: string): Promise<TimeEntry[]>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  seedSampleData(): Promise<void>;
  clearAllData(): Promise<void>;
  bulkReplaceAllEntries(entries: InsertTimeEntry[]): Promise<number>;
}

export class MemStorage implements IStorage {
  private timeEntries: Map<string, TimeEntry>;

  constructor() {
    this.timeEntries = new Map();
    this.seedData();
  }

  private seedData() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const sampleEntries: Omit<TimeEntry, "id">[] = [
      // María González - Complete
      {
        pmName: "María González",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Desarrollo de dashboard principal",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 7,
        notes: "Integración de API",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 6,
        notes: "Reuniones de planificación",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Testing y corrección de bugs",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 7,
        notes: "Documentación técnica",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: today,
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Deploy a producción",
        pipefyLink: null,
      },

      // Carlos Ruiz - Complete
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Análisis de requerimientos",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 9,
        notes: "Diseño de arquitectura",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Delta",
        hours: 7,
        notes: "Code review",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Implementación de features",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 6,
        notes: "Testing automatizado",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: today,
        project: "Proyecto Delta",
        hours: 8,
        notes: "Optimización de performance",
        pipefyLink: null,
      },

      // Ana Martínez - Missing entries (último registro hace 3 días)
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 8,
        notes: "Desarrollo frontend",
        pipefyLink: null,
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 7,
        notes: "Integración con backend",
        pipefyLink: null,
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Zeta",
        hours: 9,
        notes: "Diseño de componentes",
        pipefyLink: null,
      },

      // Luis Fernández - Complete
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Setup de infraestructura",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 8,
        notes: "Configuración de CI/CD",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Migración de base de datos",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Monitoreo y alertas",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Backup y recovery",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: today,
        project: "Proyecto Eta",
        hours: 9,
        notes: "Optimización de queries",
        pipefyLink: null,
      },

      // Patricia Sánchez - Missing entries (último registro hace 2 días)
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 8,
        notes: "Análisis de datos",
        pipefyLink: null,
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 7,
        notes: "Creación de dashboards",
        pipefyLink: null,
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Kappa",
        hours: 8,
        notes: "Reportes ejecutivos",
        pipefyLink: null,
      },
    ];

    sampleEntries.forEach(entry => {
      const id = randomUUID();
      this.timeEntries.set(id, { ...entry, id });
    });
  }

  async getAllTimeEntries(): Promise<TimeEntry[]> {
    return Array.from(this.timeEntries.values());
  }

  async getTimeEntriesByDateRange(from?: Date, to?: Date): Promise<TimeEntry[]> {
    const entries = Array.from(this.timeEntries.values());
    
    if (!from && !to) {
      return entries;
    }

    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      
      if (from && to) {
        const fromDate = new Date(from);
        fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        return entryDate >= fromDate && entryDate <= toDate;
      }
      
      if (from) {
        const fromDate = new Date(from);
        fromDate.setHours(0, 0, 0, 0);
        return entryDate >= fromDate;
      }
      
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        return entryDate <= toDate;
      }
      
      return true;
    });
  }

  async createTimeEntry(insertEntry: InsertTimeEntry): Promise<TimeEntry> {
    const id = randomUUID();
    const entry: TimeEntry = { 
      ...insertEntry, 
      id,
      notes: insertEntry.notes ?? null,
      pipefyLink: insertEntry.pipefyLink ?? null,
    };
    this.timeEntries.set(id, entry);
    return entry;
  }

  async getTimeEntriesByPM(pmName: string): Promise<TimeEntry[]> {
    return Array.from(this.timeEntries.values()).filter(entry => entry.pmName === pmName);
  }

  async seedSampleData(): Promise<void> {
    this.seedData();
  }

  async clearAllData(): Promise<void> {
    this.timeEntries.clear();
  }

  async bulkReplaceAllEntries(entries: InsertTimeEntry[]): Promise<number> {
    this.timeEntries.clear();
    for (const entry of entries) {
      const id = randomUUID();
      const timeEntry: TimeEntry = {
        ...entry,
        id,
        notes: entry.notes ?? null,
        pipefyLink: entry.pipefyLink ?? null,
      };
      this.timeEntries.set(id, timeEntry);
    }
    return entries.length;
  }
}

export class DBStorage implements IStorage {
  async getAllTimeEntries(): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries);
  }

  async getTimeEntriesByDateRange(from?: Date, to?: Date): Promise<TimeEntry[]> {
    if (!from && !to) {
      return await db.select().from(timeEntries);
    }

    const conditions = [];
    
    if (from) {
      const fromDate = new Date(from);
      fromDate.setHours(0, 0, 0, 0);
      conditions.push(gte(timeEntries.date, fromDate));
    }
    
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      conditions.push(lte(timeEntries.date, toDate));
    }

    return await db
      .select()
      .from(timeEntries)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
  }

  async getTimeEntriesByPM(pmName: string): Promise<TimeEntry[]> {
    return await db
      .select()
      .from(timeEntries)
      .where(sql`${timeEntries.pmName} = ${pmName}`);
  }

  async createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry> {
    const [newEntry] = await db.insert(timeEntries).values(entry).returning();
    return newEntry;
  }

  async clearAllData(): Promise<void> {
    await db.delete(timeEntries);
  }

  async seedSampleData(): Promise<void> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const sampleEntries: InsertTimeEntry[] = [
      {
        pmName: "María González",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Desarrollo de dashboard principal",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 7,
        notes: "Integración de API",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 6,
        notes: "Reuniones de planificación",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Testing y corrección de bugs",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 7,
        notes: "Documentación técnica",
        pipefyLink: null,
      },
      {
        pmName: "María González",
        date: today,
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Deploy a producción",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Análisis de requerimientos",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 9,
        notes: "Diseño de arquitectura",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Delta",
        hours: 7,
        notes: "Code review",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Implementación de features",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 6,
        notes: "Testing automatizado",
        pipefyLink: null,
      },
      {
        pmName: "Carlos Ruiz",
        date: today,
        project: "Proyecto Delta",
        hours: 8,
        notes: "Optimización de performance",
        pipefyLink: null,
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 8,
        notes: "Desarrollo frontend",
        pipefyLink: null,
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 7,
        notes: "Integración con backend",
        pipefyLink: null,
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Zeta",
        hours: 9,
        notes: "Diseño de componentes",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Setup de infraestructura",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 8,
        notes: "Configuración de CI/CD",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Migración de base de datos",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Monitoreo y alertas",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Backup y recovery",
        pipefyLink: null,
      },
      {
        pmName: "Luis Fernández",
        date: today,
        project: "Proyecto Eta",
        hours: 9,
        notes: "Optimización de queries",
        pipefyLink: null,
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 8,
        notes: "Análisis de datos",
        pipefyLink: null,
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 7,
        notes: "Creación de dashboards",
        pipefyLink: null,
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Kappa",
        hours: 8,
        notes: "Reportes ejecutivos",
        pipefyLink: null,
      },
    ];

    await db.insert(timeEntries).values(sampleEntries);
  }

  async bulkReplaceAllEntries(entries: InsertTimeEntry[]): Promise<number> {
    return await db.transaction(async (tx) => {
      await tx.delete(timeEntries);
      if (entries.length > 0) {
        await tx.insert(timeEntries).values(entries);
      }
      return entries.length;
    });
  }
}

export const storage = new DBStorage();
