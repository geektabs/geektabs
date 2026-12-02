import { notifyLocalDataChanged } from '../hooks/useLocalStorage';

export type WorkspaceStorageKey =
  | 'GeekTabs-tasks'
  | 'GeekTabs-todo-sections'
  | 'GeekTabs-todo-active-section'
  | 'GeekTabs-todo-seeded'
  | 'GeekTabs-one-sections'
  | 'GeekTabs-one-notes'
  | 'GeekTabs-one-active-section'
  | 'GeekTabs-one-active-note';

export const WORKSPACE_STORAGE_KEYS: WorkspaceStorageKey[] = [
  'GeekTabs-tasks',
  'GeekTabs-todo-sections',
  'GeekTabs-todo-active-section',
  'GeekTabs-todo-seeded',
  'GeekTabs-one-sections',
  'GeekTabs-one-notes',
  'GeekTabs-one-active-section',
  'GeekTabs-one-active-note',
];

export interface StoredEnvelope<T = unknown> {
  key: WorkspaceStorageKey;
  value: T;
  updatedAt: number;
  revision: number;
}

const META_STORAGE_KEY = 'GeekTabs-workspace-meta';
const IDB_NAME = 'GeekTabs_WorkspaceDB';
const IDB_VERSION = 1;
const IDB_STORE = 'workspace_records';
const OPFS_FILE_NAME = 'geektabs-workspace-v1.json';
const CACHE_NAME = 'GeekTabs-workspace-v1';
const CACHE_URL = '/__geektabs_workspace_backup__.json';

type MetaMap = Partial<Record<WorkspaceStorageKey, { updatedAt: number; revision: number }>>;
type SnapshotMap = Partial<Record<WorkspaceStorageKey, StoredEnvelope<unknown>>>;

let persistRequested = false;
let writeQueue: Promise<void> = Promise.resolve();
let memoryCache: SnapshotMap = {};
let hydrationPromise: Promise<SnapshotMap> | null = null;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export async function requestPersistentBrowserStorage(): Promise<boolean> {
  if (!isBrowser() || persistRequested) return false;
  persistRequested = true;
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const already =
        typeof navigator.storage.persisted === 'function'
          ? await navigator.storage.persisted()
          : false;
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported storage.persist environments
  }
  return false;
}

function readLocalMeta(): MetaMap {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as MetaMap) : {};
  } catch {
    return {};
  }
}

function writeLocalMeta(meta: MetaMap): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore quota errors
  }
}

export function readLocalStorageEnvelope<T = unknown>(key: WorkspaceStorageKey): StoredEnvelope<T> | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as T;
    const meta = readLocalMeta()[key];
    return {
      key,
      value: parsed,
      updatedAt: meta?.updatedAt ?? 1,
      revision: meta?.revision ?? 1,
    };
  } catch {
    return null;
  }
}

function writeLocalStorageEnvelope<T>(envelope: StoredEnvelope<T>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(envelope.key, JSON.stringify(envelope.value));
    const meta = readLocalMeta();
    meta[envelope.key] = {
      updatedAt: envelope.updatedAt,
      revision: envelope.revision,
    };
    writeLocalMeta(meta);
  } catch {
    // Ignore localStorage quota/private-mode errors; IDB/OPFS/CacheStorage still persist
  }
}

function openWorkspaceDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isBrowser() || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

async function readAllFromIDB(): Promise<SnapshotMap> {
  try {
    const db = await openWorkspaceDB();
    return await new Promise<SnapshotMap>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const out: SnapshotMap = {};
        const rows = (req.result as StoredEnvelope<unknown>[]) || [];
        for (const row of rows) {
          if (row && row.key && WORKSPACE_STORAGE_KEYS.includes(row.key)) {
            out[row.key] = row;
          }
        }
        resolve(out);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return {};
  }
}

async function writeRecordsToIDB(records: StoredEnvelope<unknown>[]): Promise<void> {
  if (records.length === 0) return;
  try {
    const db = await openWorkspaceDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      for (const rec of records) {
        store.put(rec);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore IDB failure and rely on sibling layers
  }
}

async function clearIDB(): Promise<void> {
  try {
    const db = await openWorkspaceDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
}

async function readAllFromOPFS(): Promise<SnapshotMap> {
  try {
    if (!isBrowser() || !navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
      return {};
    }
    const root = await navigator.storage.getDirectory();
    const handle = await root.getFileHandle(OPFS_FILE_NAME, { create: false });
    const file = await handle.getFile();
    const text = await file.text();
    if (!text) return {};
    const parsed = JSON.parse(text) as { records?: SnapshotMap };
    return parsed?.records && typeof parsed.records === 'object' ? parsed.records : {};
  } catch {
    return {};
  }
}

async function writeSnapshotToOPFS(snapshot: SnapshotMap): Promise<void> {
  try {
    if (!isBrowser() || !navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
      return;
    }
    const root = await navigator.storage.getDirectory();
    const handle = await root.getFileHandle(OPFS_FILE_NAME, { create: true });
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify({ version: 1, savedAt: Date.now(), records: snapshot }));
    await writable.close();
  } catch {
    // OPFS may be unavailable in some restricted contexts
  }
}

async function clearOPFS(): Promise<void> {
  try {
    if (!isBrowser() || !navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
      return;
    }
    const root = await navigator.storage.getDirectory();
    await root.removeEntry(OPFS_FILE_NAME);
  } catch {
    // Ignore if missing
  }
}

async function readAllFromCacheStorage(): Promise<SnapshotMap> {
  try {
    if (!isBrowser() || typeof caches === 'undefined') return {};
    const cache = await caches.open(CACHE_NAME);
    const res = await cache.match(CACHE_URL);
    if (!res) return {};
    const parsed = (await res.json()) as { records?: SnapshotMap };
    return parsed?.records && typeof parsed.records === 'object' ? parsed.records : {};
  } catch {
    return {};
  }
}

async function writeSnapshotToCacheStorage(snapshot: SnapshotMap): Promise<void> {
  try {
    if (!isBrowser() || typeof caches === 'undefined') return;
    const cache = await caches.open(CACHE_NAME);
    const body = JSON.stringify({ version: 1, savedAt: Date.now(), records: snapshot });
    await cache.put(
      CACHE_URL,
      new Response(body, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      })
    );
  } catch {
    // Ignore CacheStorage unavailability
  }
}

async function clearCacheStorage(): Promise<void> {
  try {
    if (!isBrowser() || typeof caches === 'undefined') return;
    await caches.delete(CACHE_NAME);
  } catch {
    // Ignore
  }
}

function isNewerEnvelope(candidate: StoredEnvelope<unknown>, current: StoredEnvelope<unknown> | undefined): boolean {
  if (!current) return true;
  if (candidate.updatedAt !== current.updatedAt) {
    return candidate.updatedAt > current.updatedAt;
  }
  return candidate.revision > current.revision;
}

function enqueueDurableWrite(task: () => Promise<void>): Promise<void> {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

/**
 * Reconciles all 4 storage layers (localStorage, IndexedDB, OPFS, CacheStorage).
 * If localStorage was wiped by browser history/site cleanup, any surviving durable layer
 * automatically heals localStorage and all missing layers before components render defaults.
 */
export async function hydrateWorkspaceStorage(): Promise<SnapshotMap> {
  if (!isBrowser()) return {};
  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
    void requestPersistentBrowserStorage();

    const [idbRecords, opfsRecords, cacheRecords] = await Promise.all([
      readAllFromIDB(),
      readAllFromOPFS(),
      readAllFromCacheStorage(),
    ]);

    const localRecords: SnapshotMap = {};
    for (const key of WORKSPACE_STORAGE_KEYS) {
      const env = readLocalStorageEnvelope(key);
      if (env) {
        localRecords[key] = env;
      }
    }

    const reconciled: SnapshotMap = { ...memoryCache };
    const layers = [idbRecords, opfsRecords, cacheRecords, localRecords];

    for (const layer of layers) {
      for (const key of WORKSPACE_STORAGE_KEYS) {
        const candidate = layer[key];
        if (!candidate || candidate.value === undefined) continue;
        if (isNewerEnvelope(candidate, reconciled[key])) {
          reconciled[key] = candidate;
        }
      }
    }

    memoryCache = { ...reconciled };

    // Heal localStorage immediately if any durable layer had fresher/missing data
    const recordsToMirror: StoredEnvelope<unknown>[] = [];
    for (const key of WORKSPACE_STORAGE_KEYS) {
      const best = reconciled[key];
      if (!best) continue;

      const localEnv = localRecords[key];
      if (!localEnv || isNewerEnvelope(best, localEnv)) {
        writeLocalStorageEnvelope(best);
      }

      const missingInAnyDurable =
        !idbRecords[key] ||
        isNewerEnvelope(best, idbRecords[key]) ||
        !opfsRecords[key] ||
        isNewerEnvelope(best, opfsRecords[key]) ||
        !cacheRecords[key] ||
        isNewerEnvelope(best, cacheRecords[key]);

      if (missingInAnyDurable) {
        recordsToMirror.push(best);
      }
    }

    if (recordsToMirror.length > 0) {
      await enqueueDurableWrite(async () => {
        await Promise.all([
          writeRecordsToIDB(recordsToMirror),
          writeSnapshotToOPFS(memoryCache),
          writeSnapshotToCacheStorage(memoryCache),
        ]);
      });
    }

    return { ...memoryCache };
  })();

  try {
    return await hydrationPromise;
  } finally {
    hydrationPromise = null;
  }
}

export function getWorkspaceCachedValue<T>(key: WorkspaceStorageKey): T | null {
  const local = readLocalStorageEnvelope<T>(key);
  const mem = memoryCache[key] as StoredEnvelope<T> | undefined;
  if (local && (!mem || !isNewerEnvelope(mem, local))) {
    return local.value;
  }
  if (mem) {
    return mem.value;
  }
  return local ? local.value : null;
}

export async function saveWorkspaceValue<T>(key: WorkspaceStorageKey, value: T): Promise<void> {
  if (!isBrowser()) return;
  void requestPersistentBrowserStorage();

  const existing = memoryCache[key] || readLocalStorageEnvelope(key);
  let didChange = true;
  try {
    didChange = !existing || JSON.stringify(existing.value) !== JSON.stringify(value);
  } catch {
    didChange = true;
  }

  const now = Date.now();
  const envelope: StoredEnvelope<T> = {
    key,
    value,
    updatedAt: Math.max(now, existing?.updatedAt ?? 0),
    revision: (existing?.revision ?? 0) + 1,
  };

  memoryCache[key] = envelope;
  writeLocalStorageEnvelope(envelope);

  if (didChange) {
    notifyLocalDataChanged([key]);
  }

  await enqueueDurableWrite(async () => {
    const latest = memoryCache[key] || envelope;
    await Promise.all([
      writeRecordsToIDB([latest]),
      writeSnapshotToOPFS(memoryCache),
      writeSnapshotToCacheStorage(memoryCache),
    ]);
  });
}

export async function saveWorkspaceBatch(
  entries: Partial<Record<WorkspaceStorageKey, unknown>>
): Promise<void> {
  if (!isBrowser()) return;
  void requestPersistentBrowserStorage();

  const updatedEnvelopes: StoredEnvelope<unknown>[] = [];
  const changedKeys: WorkspaceStorageKey[] = [];
  const now = Date.now();

  for (const key of Object.keys(entries) as WorkspaceStorageKey[]) {
    const value = entries[key];
    if (value === undefined) continue;
    const existing = memoryCache[key] || readLocalStorageEnvelope(key);
    let didChange = true;
    try {
      didChange = !existing || JSON.stringify(existing.value) !== JSON.stringify(value);
    } catch {
      didChange = true;
    }

    const envelope: StoredEnvelope<unknown> = {
      key,
      value,
      updatedAt: Math.max(now, existing?.updatedAt ?? 0),
      revision: (existing?.revision ?? 0) + 1,
    };
    memoryCache[key] = envelope;
    writeLocalStorageEnvelope(envelope);
    updatedEnvelopes.push(envelope);
    if (didChange) {
      changedKeys.push(key);
    }
  }

  if (updatedEnvelopes.length === 0) return;

  if (changedKeys.length > 0) {
    notifyLocalDataChanged(changedKeys);
  }

  await enqueueDurableWrite(async () => {
    await Promise.all([
      writeRecordsToIDB(updatedEnvelopes),
      writeSnapshotToOPFS(memoryCache),
      writeSnapshotToCacheStorage(memoryCache),
    ]);
  });
}

export async function flushWorkspaceStorage(): Promise<void> {
  if (!isBrowser()) return;
  await writeQueue;
}

export async function readWorkspaceSnapshotForExport(): Promise<Record<WorkspaceStorageKey, unknown>> {
  const hydrated = await hydrateWorkspaceStorage();
  const out = {} as Record<WorkspaceStorageKey, unknown>;
  for (const key of WORKSPACE_STORAGE_KEYS) {
    out[key] = hydrated[key]?.value ?? readLocalStorageEnvelope(key)?.value ?? null;
  }
  return out;
}

/**
 * Explicitly wipes To-Do & Notes records from all durable layers when the user chooses
 * "Reset to Default" in Settings. Browser history cleanups never call this function.
 */
export async function clearWorkspaceDurableStorage(): Promise<void> {
  if (!isBrowser()) return;
  memoryCache = {};
  hydrationPromise = null;

  for (const key of WORKSPACE_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
  try {
    window.localStorage.removeItem(META_STORAGE_KEY);
  } catch {
    // Ignore
  }

  await enqueueDurableWrite(async () => {
    await Promise.all([clearIDB(), clearOPFS(), clearCacheStorage()]);
  });
}
