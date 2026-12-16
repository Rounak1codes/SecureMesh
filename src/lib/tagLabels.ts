import type { Severity, SyncStatus } from "../types/core";

/** Severity as printed on an incident tag's stub. */
export const SEVERITY_WORD: Record<Severity, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

/** Sync state in plain words, for tag footers. */
export const SYNC_WORD: Record<SyncStatus, string> = {
  PENDING: "Pending sync",
  SYNCING: "Syncing",
  SYNCED: "Synced",
  FAILED: "Sync failed",
};

/** An enum value as words: NOT_INDEXED reads "Not indexed". Display only. */
export function enumWords(value: string): string {
  const words = value.replace(/_/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
