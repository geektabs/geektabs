import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  LOCAL_MUTATION_TS_KEY,
  notifyStorageHydratedFromCloud,
  setSuppressCloudSyncBroadcast,
} from '../hooks/useLocalStorage';
import {
  hydrateWorkspaceStorage,
  readWorkspaceSnapshotForExport,
  saveWorkspaceBatch,
  WorkspaceStorageKey,
} from './workspaceStorage';

const CLIENT_INSTANCE_STORAGE_KEY = 'geektabs-client-instance-id';

function generateClientInstanceId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `gt_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function getClientInstanceId(): string {
  if (typeof window === 'undefined') return 'gt_ssr';
  try {
    const existing = window.sessionStorage.getItem(CLIENT_INSTANCE_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{1,128}$/.test(existing)) {
      return existing;
    }
    const created = generateClientInstanceId();
    window.sessionStorage.setItem(CLIENT_INSTANCE_STORAGE_KEY, created);
    return created;
  } catch {
    return generateClientInstanceId();
  }
}

export interface CloudCalendarPayload {
  events: Record<string, unknown>[];
  country1Mode: string;
  country1: string;
  country2: string;
  calendarCountry: string;
}

export interface CloudNotesPayload {
  sections: Record<string, unknown>[];
  notes: Record<string, unknown>[];
  activeSectionId: string;
  activeNoteId: string;
}

export interface CloudSettingsPayload {
  theme: string;
  isDarkMode: boolean;
  cardBgMode: string;
  textColor: string;
  pageName: string;
  language: string;
  searchEngine: string;
  deletedDefaultWallpapers: string[];
  weatherTempUnit: string;
  weatherForecastMode: string;
  weatherLocation: string;
  weatherInputs: string[];
}

export interface CloudWorkspaceBackupDoc {
  ownerId: string;
  version: number;
  clientUpdatedAt: number;
  clientInstanceId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  bookmarks: Record<string, unknown>[];
  calendar: CloudCalendarPayload;
  todo: Record<string, unknown>[];
  todoSections: Record<string, unknown>[];
  todoActiveSection: string;
  todoSeeded: boolean;
  notes: CloudNotesPayload;
  settings: CloudSettingsPayload;
}

function parseLocalJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function getLocalMutationTimestamp(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(LOCAL_MUTATION_TS_KEY);
    const num = raw ? Number(raw) : 0;
    return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

export function hasSubstantialLocalData(): boolean {
  if (getLocalMutationTimestamp() > 0) return true;
  if (typeof window === 'undefined') return false;
  try {
    const keysToCheck = [
      'GeekTabs-link-categories',
      'GeekTabs-events',
      'GeekTabs-tasks',
      'GeekTabs-one-notes',
      'GeekTabs-page-name',
    ];
    return keysToCheck.some((k) => window.localStorage.getItem(k) !== null);
  } catch {
    return false;
  }
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeObjectArray(raw: unknown, maxLen: number): Record<string, unknown>[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item))
    .slice(0, maxLen)
    .map((item) => stripUndefinedDeep(item));
}

function sanitizeStringArray(raw: unknown, maxLen: number, maxItemLen = 128): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item !== null && item !== undefined)
    .map((item) => String(item).slice(0, maxItemLen))
    .slice(0, maxLen);
}

function sanitizeString(raw: unknown, fallback: string, maxLen: number): string {
  if (typeof raw !== 'string') return fallback.slice(0, maxLen);
  return raw.slice(0, maxLen);
}

function sanitizeCloudTheme(rawTheme: unknown): string {
  const themeStr = typeof rawTheme === 'string' ? rawTheme : 'studio-light';
  if (
    themeStr.startsWith('data:') ||
    themeStr.startsWith('blob:') ||
    themeStr.startsWith('idb-wall://') ||
    themeStr.length > 2048
  ) {
    return 'studio-light';
  }
  return themeStr || 'studio-light';
}

export async function buildLocalWorkspacePayload(
  uid: string,
  clientUpdatedAtOverride?: number
): Promise<Omit<CloudWorkspaceBackupDoc, 'createdAt' | 'updatedAt'>> {
  const workspaceSnapshot = await readWorkspaceSnapshotForExport();

  const rawBookmarks = parseLocalJson<unknown>('GeekTabs-link-categories');
  const rawEvents = parseLocalJson<unknown>('GeekTabs-events');

  const rawTodo = workspaceSnapshot['GeekTabs-tasks'] ?? parseLocalJson<unknown>('GeekTabs-tasks');
  const rawTodoSections =
    workspaceSnapshot['GeekTabs-todo-sections'] ?? parseLocalJson<unknown>('GeekTabs-todo-sections');
  const rawTodoActive =
    workspaceSnapshot['GeekTabs-todo-active-section'] ??
    parseLocalJson<unknown>('GeekTabs-todo-active-section');
  const rawTodoSeeded =
    workspaceSnapshot['GeekTabs-todo-seeded'] ?? parseLocalJson<unknown>('GeekTabs-todo-seeded');

  const rawNotesSections =
    workspaceSnapshot['GeekTabs-one-sections'] ?? parseLocalJson<unknown>('GeekTabs-one-sections');
  const rawNotesList =
    workspaceSnapshot['GeekTabs-one-notes'] ?? parseLocalJson<unknown>('GeekTabs-one-notes');
  const rawNotesActiveSection =
    workspaceSnapshot['GeekTabs-one-active-section'] ??
    parseLocalJson<unknown>('GeekTabs-one-active-section');
  const rawNotesActiveNote =
    workspaceSnapshot['GeekTabs-one-active-note'] ??
    parseLocalJson<unknown>('GeekTabs-one-active-note');

  const sanitizedNotes = sanitizeObjectArray(rawNotesList, 300).map((note) => {
    const copy = { ...note };
    if (typeof copy.content === 'string' && copy.content.length > 150000) {
      // Prevent oversized embedded base64 media inside a single note from hitting Firestore's 1MB doc cap
      copy.content = copy.content.replace(/data:image\/[^"')\s]+/gi, '').slice(0, 150000);
    }
    return copy;
  });

  const mutatedAt = clientUpdatedAtOverride ?? (getLocalMutationTimestamp() || Date.now());

  return {
    ownerId: uid,
    version: 1,
    clientUpdatedAt: Math.max(0, Math.floor(mutatedAt)),
    clientInstanceId: getClientInstanceId(),
    bookmarks: sanitizeObjectArray(rawBookmarks, 40),
    calendar: {
      events: sanitizeObjectArray(rawEvents, 500),
      country1Mode: sanitizeString(parseLocalJson('GeekTabs-cal-country1-mode'), 'auto', 20),
      country1: sanitizeString(parseLocalJson('GeekTabs-cal-country1'), 'USA', 20),
      country2: sanitizeString(parseLocalJson('GeekTabs-cal-country2-v3'), 'UK', 20),
      calendarCountry: sanitizeString(parseLocalJson('GeekTabs-cal-country-v4'), 'GLOBAL', 20),
    },
    todo: sanitizeObjectArray(rawTodo, 500),
    todoSections: sanitizeObjectArray(rawTodoSections, 50),
    todoActiveSection: sanitizeString(rawTodoActive, 'Today', 128),
    todoSeeded: Boolean(rawTodoSeeded),
    notes: {
      sections: sanitizeObjectArray(rawNotesSections, 50),
      notes: sanitizedNotes,
      activeSectionId: sanitizeString(rawNotesActiveSection, 'sec-quick', 128),
      activeNoteId: sanitizeString(rawNotesActiveNote, '', 128),
    },
    settings: {
      theme: sanitizeCloudTheme(parseLocalJson('GeekTabs-theme')),
      isDarkMode:
        typeof parseLocalJson<unknown>('GeekTabs-dark-mode') === 'boolean'
          ? (parseLocalJson<boolean>('GeekTabs-dark-mode') as boolean)
          : true,
      cardBgMode: sanitizeString(parseLocalJson('GeekTabs-card-bg-mode'), 'white', 32),
      textColor: sanitizeString(parseLocalJson('GeekTabs-text-color'), 'default', 64),
      pageName: sanitizeString(parseLocalJson('GeekTabs-page-name'), '', 200),
      language: sanitizeString(parseLocalJson('GeekTabs-language'), 'English', 64),
      searchEngine: sanitizeString(parseLocalJson('GeekTabs-search-engine'), 'google', 64),
      deletedDefaultWallpapers: sanitizeStringArray(
        parseLocalJson('GeekTabs-deleted-default-wallpapers'),
        50,
        128
      ),
      weatherTempUnit: sanitizeString(parseLocalJson('GeekTabs-weather-temp-unit'), 'C', 16),
      weatherForecastMode: sanitizeString(
        parseLocalJson('GeekTabs-weather-forecast-mode'),
        'daily',
        32
      ),
      weatherLocation: sanitizeString(parseLocalJson('GeekTabs-location'), '', 200),
      weatherInputs: sanitizeStringArray(parseLocalJson('GeekTabs-weather-inputs'), 20, 128),
    },
  };
}

export async function ensureUserProfileDoc(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const email = (user.email || '').slice(0, 320);
  const displayName = (user.displayName || '').slice(0, 120);
  const photoURL = (user.photoURL || '').slice(0, 1024);

  if (!email) return;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email,
        displayName,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (
        existing.email !== email ||
        existing.displayName !== displayName ||
        existing.photoURL !== photoURL
      ) {
        await updateDoc(userRef, {
          email,
          displayName,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function fetchCloudBackup(uid: string): Promise<CloudWorkspaceBackupDoc | null> {
  const backupPath = `users/${uid}/backups/workspace`;
  const backupRef = doc(db, 'users', uid, 'backups', 'workspace');
  try {
    const snap = await getDoc(backupRef);
    if (!snap.exists()) return null;
    return snap.data() as CloudWorkspaceBackupDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, backupPath);
  }
}

export async function uploadCloudBackup(
  user: User,
  clientUpdatedAtOverride?: number
): Promise<number> {
  if (!user.emailVerified) {
    throw new Error('Email verification is required before cloud sync.');
  }

  await ensureUserProfileDoc(user);

  const backupPath = `users/${user.uid}/backups/workspace`;
  const backupRef = doc(db, 'users', user.uid, 'backups', 'workspace');
  const payload = await buildLocalWorkspacePayload(user.uid, clientUpdatedAtOverride);

  try {
    const existingSnap = await getDoc(backupRef);
    if (!existingSnap.exists()) {
      await setDoc(backupRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(backupRef, {
        version: payload.version,
        clientUpdatedAt: payload.clientUpdatedAt,
        clientInstanceId: payload.clientInstanceId,
        updatedAt: serverTimestamp(),
        bookmarks: payload.bookmarks,
        calendar: payload.calendar,
        todo: payload.todo,
        todoSections: payload.todoSections,
        todoActiveSection: payload.todoActiveSection,
        todoSeeded: payload.todoSeeded,
        notes: payload.notes,
        settings: payload.settings,
      });
    }
    return payload.clientUpdatedAt;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, backupPath);
  }
}

export async function applyCloudBackupToLocal(backup: CloudWorkspaceBackupDoc): Promise<void> {
  if (typeof window === 'undefined') return;

  setSuppressCloudSyncBroadcast(true);
  try {
    await hydrateWorkspaceStorage();

    if (Array.isArray(backup.bookmarks) && backup.bookmarks.length > 0) {
      window.localStorage.setItem('GeekTabs-link-categories', JSON.stringify(backup.bookmarks));
    }

    if (backup.calendar) {
      if (Array.isArray(backup.calendar.events)) {
        window.localStorage.setItem('GeekTabs-events', JSON.stringify(backup.calendar.events));
      }
      if (backup.calendar.country1Mode) {
        window.localStorage.setItem(
          'GeekTabs-cal-country1-mode',
          JSON.stringify(backup.calendar.country1Mode)
        );
      }
      if (backup.calendar.country1) {
        window.localStorage.setItem(
          'GeekTabs-cal-country1',
          JSON.stringify(backup.calendar.country1)
        );
      }
      if (backup.calendar.country2) {
        window.localStorage.setItem(
          'GeekTabs-cal-country2-v3',
          JSON.stringify(backup.calendar.country2)
        );
      }
      if (backup.calendar.calendarCountry) {
        window.localStorage.setItem(
          'GeekTabs-cal-country-v4',
          JSON.stringify(backup.calendar.calendarCountry)
        );
      }
    }

    const workspacePatch: Partial<Record<WorkspaceStorageKey, unknown>> = {};
    if (Array.isArray(backup.todo)) {
      workspacePatch['GeekTabs-tasks'] = backup.todo;
    }
    if (Array.isArray(backup.todoSections) && backup.todoSections.length > 0) {
      workspacePatch['GeekTabs-todo-sections'] = backup.todoSections;
    }
    if (backup.todoActiveSection) {
      workspacePatch['GeekTabs-todo-active-section'] = backup.todoActiveSection;
    }
    if (typeof backup.todoSeeded === 'boolean') {
      workspacePatch['GeekTabs-todo-seeded'] = backup.todoSeeded;
    }
    if (backup.notes) {
      if (Array.isArray(backup.notes.sections) && backup.notes.sections.length > 0) {
        workspacePatch['GeekTabs-one-sections'] = backup.notes.sections;
      }
      if (Array.isArray(backup.notes.notes)) {
        workspacePatch['GeekTabs-one-notes'] = backup.notes.notes;
      }
      if (backup.notes.activeSectionId) {
        workspacePatch['GeekTabs-one-active-section'] = backup.notes.activeSectionId;
      }
      if (typeof backup.notes.activeNoteId === 'string') {
        workspacePatch['GeekTabs-one-active-note'] = backup.notes.activeNoteId || null;
      }
    }

    if (Object.keys(workspacePatch).length > 0) {
      await saveWorkspaceBatch(workspacePatch);
    }

    if (backup.settings) {
      const s = backup.settings;
      const currentTheme = parseLocalJson<string>('GeekTabs-theme');
      const preserveLocalWallpaper =
        typeof currentTheme === 'string' &&
        (currentTheme.startsWith('idb-wall://') ||
          currentTheme.startsWith('data:') ||
          currentTheme.startsWith('blob:')) &&
        (s.theme === 'studio-light' || s.theme === 'default-earth');

      if (s.theme && !preserveLocalWallpaper) {
        window.localStorage.setItem('GeekTabs-theme', JSON.stringify(s.theme));
      }
      if (typeof s.isDarkMode === 'boolean') {
        window.localStorage.setItem('GeekTabs-dark-mode', JSON.stringify(s.isDarkMode));
      }
      if (s.cardBgMode) {
        window.localStorage.setItem('GeekTabs-card-bg-mode', JSON.stringify(s.cardBgMode));
      }
      if (s.textColor) {
        window.localStorage.setItem('GeekTabs-text-color', JSON.stringify(s.textColor));
      }
      if (typeof s.pageName === 'string') {
        window.localStorage.setItem('GeekTabs-page-name', JSON.stringify(s.pageName));
      }
      if (s.language) {
        window.localStorage.setItem('GeekTabs-language', JSON.stringify(s.language));
      }
      if (s.searchEngine) {
        window.localStorage.setItem('GeekTabs-search-engine', JSON.stringify(s.searchEngine));
      }
      if (Array.isArray(s.deletedDefaultWallpapers)) {
        window.localStorage.setItem(
          'GeekTabs-deleted-default-wallpapers',
          JSON.stringify(s.deletedDefaultWallpapers)
        );
      }
      if (s.weatherTempUnit) {
        window.localStorage.setItem(
          'GeekTabs-weather-temp-unit',
          JSON.stringify(s.weatherTempUnit)
        );
      }
      if (s.weatherForecastMode) {
        window.localStorage.setItem(
          'GeekTabs-weather-forecast-mode',
          JSON.stringify(s.weatherForecastMode)
        );
      }
      if (typeof s.weatherLocation === 'string') {
        window.localStorage.setItem('GeekTabs-location', JSON.stringify(s.weatherLocation));
      }
      if (Array.isArray(s.weatherInputs)) {
        window.localStorage.setItem('GeekTabs-weather-inputs', JSON.stringify(s.weatherInputs));
      }
    }

    if (backup.clientUpdatedAt > 0) {
      window.localStorage.setItem(LOCAL_MUTATION_TS_KEY, String(Math.floor(backup.clientUpdatedAt)));
    }

    notifyStorageHydratedFromCloud();
  } finally {
    window.setTimeout(() => {
      setSuppressCloudSyncBroadcast(false);
    }, 50);
  }
}

export function subscribeToCloudBackup(
  uid: string,
  onBackupUpdate: (backup: CloudWorkspaceBackupDoc | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const backupPath = `users/${uid}/backups/workspace`;
  const backupRef = doc(db, 'users', uid, 'backups', 'workspace');

  return onSnapshot(
    backupRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onBackupUpdate(null);
        return;
      }
      onBackupUpdate(snapshot.data() as CloudWorkspaceBackupDoc);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, backupPath);
      } catch (wrapped) {
        if (onError) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}
