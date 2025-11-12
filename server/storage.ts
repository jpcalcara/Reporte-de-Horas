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
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 7,
        notes: "Integración de API",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 6,
        notes: "Reuniones de planificación",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Testing y corrección de bugs",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 7,
        notes: "Documentación técnica",
      },
      {
        pmName: "María González",
        date: today,
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Deploy a producción",
      },

      // Carlos Ruiz - Complete
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Análisis de requerimientos",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 9,
        notes: "Diseño de arquitectura",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Delta",
        hours: 7,
        notes: "Code review",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Implementación de features",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 6,
        notes: "Testing automatizado",
      },
      {
        pmName: "Carlos Ruiz",
        date: today,
        project: "Proyecto Delta",
        hours: 8,
        notes: "Optimización de performance",
      },

      // Ana Martínez - Missing entries (último registro hace 3 días)
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 8,
        notes: "Desarrollo frontend",
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 7,
        notes: "Integración con backend",
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Zeta",
        hours: 9,
        notes: "Diseño de componentes",
      },

      // Luis Fernández - Complete
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Setup de infraestructura",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 8,
        notes: "Configuración de CI/CD",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Migración de base de datos",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Monitoreo y alertas",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Backup y recovery",
      },
      {
        pmName: "Luis Fernández",
        date: today,
        project: "Proyecto Eta",
        hours: 9,
        notes: "Optimización de queries",
      },

      // Patricia Sánchez - Missing entries (último registro hace 2 días)
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 8,
        notes: "Análisis de datos",
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 7,
        notes: "Creación de dashboards",
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Kappa",
        hours: 8,
        notes: "Reportes ejecutivos",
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
    const entry: TimeEntry = { ...insertEntry, id };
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
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 7,
        notes: "Integración de API",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 6,
        notes: "Reuniones de planificación",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Testing y corrección de bugs",
      },
      {
        pmName: "María González",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Beta",
        hours: 7,
        notes: "Documentación técnica",
      },
      {
        pmName: "María González",
        date: today,
        project: "Proyecto Alpha",
        hours: 8,
        notes: "Deploy a producción",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Análisis de requerimientos",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 9,
        notes: "Diseño de arquitectura",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Delta",
        hours: 7,
        notes: "Code review",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 8,
        notes: "Implementación de features",
      },
      {
        pmName: "Carlos Ruiz",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Gamma",
        hours: 6,
        notes: "Testing automatizado",
      },
      {
        pmName: "Carlos Ruiz",
        date: today,
        project: "Proyecto Delta",
        hours: 8,
        notes: "Optimización de performance",
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 8,
        notes: "Desarrollo frontend",
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Epsilon",
        hours: 7,
        notes: "Integración con backend",
      },
      {
        pmName: "Ana Martínez",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Zeta",
        hours: 9,
        notes: "Diseño de componentes",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Setup de infraestructura",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 8,
        notes: "Configuración de CI/CD",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Migración de base de datos",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Eta",
        hours: 7,
        notes: "Monitoreo y alertas",
      },
      {
        pmName: "Luis Fernández",
        date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        project: "Proyecto Theta",
        hours: 8,
        notes: "Backup y recovery",
      },
      {
        pmName: "Luis Fernández",
        date: today,
        project: "Proyecto Eta",
        hours: 9,
        notes: "Optimización de queries",
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 8,
        notes: "Análisis de datos",
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        project: "Proyecto Iota",
        hours: 7,
        notes: "Creación de dashboards",
      },
      {
        pmName: "Patricia Sánchez",
        date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        project: "Proyecto Kappa",
        hours: 8,
        notes: "Reportes ejecutivos",
      },
    ];

    await db.insert(timeEntries).values(sampleEntries);
  }
}

export const storage = new DBStorage();
