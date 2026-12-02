import { useState, useEffect, useRef } from 'react';

export const GEEKTABS_DATA_CHANGED_EVENT = 'geektabs-data-changed';
export const GEEKTABS_STORAGE_SYNC_EVENT = 'geektabs-storage-sync';
export const LOCAL_MUTATION_TS_KEY = 'GeekTabs-last-local-mutation-at';

const NON_SYNCED_INTERNAL_KEYS = new Set([
  LOCAL_MUTATION_TS_KEY,
  'GeekTabs-workspace-meta',
  'GeekTabs-light-grey-restore-point',
  'GeekTabs-migrated-to-earth-default-v4',
  'GeekTabs-pwa-install-dismissed',
]);

let suppressCloudSyncBroadcast = false;

export function setSuppressCloudSyncBroadcast(suppress: boolean): void {
  suppressCloudSyncBroadcast = suppress;
}

export function isCloudSyncBroadcastSuppressed(): boolean {
  return suppressCloudSyncBroadcast;
}

export function notifyLocalDataChanged(keys: string[]): void {
  if (typeof window === 'undefined' || suppressCloudSyncBroadcast) return;
  const relevantKeys = keys.filter((k) => !NON_SYNCED_INTERNAL_KEYS.has(k));
  if (relevantKeys.length === 0) return;
  try {
    window.localStorage.setItem(LOCAL_MUTATION_TS_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(
    new CustomEvent(GEEKTABS_DATA_CHANGED_EVENT, { detail: { keys: relevantKeys } })
  );
}

export function notifyStorageHydratedFromCloud(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(GEEKTABS_STORAGE_SYNC_EVENT));
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Storage error:', error);
      return initialValue;
    }
  });

  const isFirstRenderRef = useRef(true);
  const skipNextNotifyRef = useRef(false);
  const latestSerializedRef = useRef<string | null>(null);

  useEffect(() => {
    const handleCloudSync = () => {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return;
        if (raw === latestSerializedRef.current) return;
        const parsed = JSON.parse(raw) as T;
        skipNextNotifyRef.current = true;
        latestSerializedRef.current = raw;
        setStoredValue(parsed);
      } catch (error) {
        console.warn('Cloud sync local state refresh warning:', error);
      }
    };

    window.addEventListener(GEEKTABS_STORAGE_SYNC_EVENT, handleCloudSync);
    return () => window.removeEventListener(GEEKTABS_STORAGE_SYNC_EVENT, handleCloudSync);
  }, [key]);

  useEffect(() => {
    try {
      const nextSerialized = JSON.stringify(storedValue);
      const prevRaw = window.localStorage.getItem(key);
      latestSerializedRef.current = nextSerialized;

      const changed = prevRaw !== nextSerialized;
      if (changed) {
        window.localStorage.setItem(key, nextSerialized);
      }

      if (isFirstRenderRef.current) {
        isFirstRenderRef.current = false;
        return;
      }

      if (skipNextNotifyRef.current) {
        skipNextNotifyRef.current = false;
        return;
      }

      if (changed) {
        notifyLocalDataChanged([key]);
      }
    } catch (error: unknown) {
      const err = error as { name?: string; code?: number };
      if (err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22)) {
        console.warn(`Storage quota exceeded for key "${key}". Some changes might not persist across reloads.`);
      } else {
        console.warn('Storage sync warning:', error);
      }
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
