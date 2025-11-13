import { fetchTimeEntriesFromPipefy } from "./pipefy-integration";
import { storage } from "./storage";
import type { TimeEntry } from "@shared/schema";

let syncInterval: NodeJS.Timeout | null = null;
let lastSyncTime: Date | null = null;
let isSyncing = false;

export async function syncPipefyToDatabase(): Promise<{ success: boolean; entriesCount: number; error?: string }> {
  if (isSyncing) {
    console.log('Sync already in progress, skipping...');
    return { success: false, entriesCount: 0, error: 'Sync already in progress' };
  }

  try {
    isSyncing = true;
    console.log('🔄 Starting Pipefy → PostgreSQL sync...');
    
    const pipefyEntries = await fetchTimeEntriesFromPipefy();
    console.log(`📥 Fetched ${pipefyEntries.length} entries from Pipefy`);
    
    await storage.clearAllData();
    console.log('🗑️  Cleared existing database entries');
    
    let insertedCount = 0;
    for (const entry of pipefyEntries) {
      await storage.createTimeEntry({
        pmName: entry.pmName,
        date: entry.date,
        project: entry.project,
        hours: entry.hours,
        notes: entry.notes,
        pipefyLink: entry.pipefyLink,
      });
      insertedCount++;
    }
    
    lastSyncTime = new Date();
    console.log(`✅ Sync completed: ${insertedCount} entries saved to PostgreSQL`);
    console.log(`⏰ Last sync time: ${lastSyncTime.toISOString()}`);
    
    return { success: true, entriesCount: insertedCount };
  } catch (error) {
    console.error('❌ Sync failed:', error);
    return { success: false, entriesCount: 0, error: error instanceof Error ? error.message : 'Unknown error' };
  } finally {
    isSyncing = false;
  }
}

export function startAutoSync(intervalMinutes: number = 10) {
  if (syncInterval) {
    console.log('Auto-sync already running');
    return;
  }

  console.log(`🚀 Starting auto-sync every ${intervalMinutes} minutes`);
  
  syncPipefyToDatabase();
  
  syncInterval = setInterval(() => {
    syncPipefyToDatabase();
  }, intervalMinutes * 60 * 1000);
}

export function stopAutoSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
    console.log('🛑 Auto-sync stopped');
  }
}

export function getLastSyncTime(): Date | null {
  return lastSyncTime;
}

export function isSyncInProgress(): boolean {
  return isSyncing;
}
