import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const timeEntries = pgTable("time_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pmName: text("pm_name").notNull(),
  date: timestamp("date").notNull(),
  project: text("project").notNull(),
  hours: integer("hours").notNull(),
  notes: text("notes"),
  asanaLink: text("asana_link"),
  pipefyLink: text("pipefy_link"),
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).omit({
  id: true,
});

export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;

// Frontend-only types for aggregated data
export type PMSummary = {
  pmName: string;
  totalHours: number;
  lastEntryDate: Date | null;
  status: "complete" | "missing";
  entries: TimeEntry[];
};

export type ReportSummary = {
  totalHours: number;
  activePMs: number;
  missingEntries: number;
};
