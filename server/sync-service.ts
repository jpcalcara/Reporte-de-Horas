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
    
    if (pipefyEntries.length === 0) {
      console.log('⚠️  No entries fetched from Pipefy, skipping sync to preserve existing data');
      lastSyncTime = new Date();
      return { success: true, entriesCount: 0, error: 'No entries fetched from Pipefy - preserved existing cache' };
    }
    
    const entriesToInsert = pipefyEntries.map(entry => ({
      pmName: entry.pmName,
      date: entry.date,
      project: entry.project,
      hours: entry.hours,
      notes: entry.notes,
      pipefyLink: entry.pipefyLink,
    }));
    
    const insertedCount = await storage.bulkReplaceAllEntries(entriesToInsert);
    console.log(`💾 Bulk replaced ${insertedCount} entries in database`);
    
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

export async function startAutoSync(intervalMinutes: number = 10): Promise<void> {
  if (syncInterval) {
    console.log('Auto-sync already running');
    return;
  }

  console.log(`🚀 Starting auto-sync every ${intervalMinutes} minutes`);
  
  let retries = 0;
  const maxRetries = 3;
  
  while (retries < maxRetries) {
    const result = await syncPipefyToDatabase();
    if (result.success) {
      break;
    }
    retries++;
    if (retries < maxRetries) {
      console.log(`⚠️  Sync attempt ${retries} failed, retrying in 5 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    } else {
      throw new Error(`Failed to sync data after ${maxRetries} attempts. Cannot start server without cache.`);
    }
  }
  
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
