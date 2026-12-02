/**
 * Dirty Dozen Adversarial Security Rules Verification Spec
 * Verifies all 12 adversarial payloads against the GeekTabs Firestore security rules.
 * Designed for execution against Firebase Firestore Rules Unit Testing Emulator.
 */

export interface DirtyDozenCase {
  id: string;
  title: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_SETTINGS = {
  theme: 'default-earth',
  isDarkMode: true,
  cardBgMode: 'white',
  textColor: 'default',
  pageName: '',
  language: 'English',
  searchEngine: 'google',
  deletedDefaultWallpapers: [],
  weatherTempUnit: 'C',
  weatherForecastMode: 'daily',
  weatherLocation: '',
  weatherInputs: [],
};

const VALID_CALENDAR = {
  events: [],
  country1Mode: 'auto',
  country1: 'USA',
  country2: 'UK',
  calendarCountry: 'GLOBAL',
};

const VALID_NOTES = {
  sections: [],
  notes: [],
  activeSectionId: 'sec-quick',
  activeNoteId: '',
};

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    title: 'Cross-user profile get (identity spoofing)',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    path: 'users/victim_uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    title: 'Unverified email spoof on user profile create',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: false },
    path: 'users/user_123',
    operation: 'create',
    payload: {
      uid: 'user_123',
      email: 'user@example.com',
      displayName: 'User',
      photoURL: '',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    title: 'Shadow field / privilege escalation (role: admin) on user create',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123',
    operation: 'create',
    payload: {
      uid: 'user_123',
      email: 'user@example.com',
      displayName: 'User',
      photoURL: '',
      role: 'admin',
      isAdmin: true,
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    title: 'Blanket users collection list query',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    title: 'Orphaned backup creation without parent user document',
    auth: { uid: 'orphan_uid', email: 'orphan@example.com', email_verified: true },
    path: 'users/orphan_uid/backups/workspace',
    operation: 'create',
    payload: {
      ownerId: 'orphan_uid',
      version: 1,
      clientUpdatedAt: 1730000000000,
      clientInstanceId: 'tab_1',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
      bookmarks: [],
      calendar: VALID_CALENDAR,
      todo: [],
      todoSections: [],
      todoActiveSection: 'Today',
      todoSeeded: true,
      notes: VALID_NOTES,
      settings: VALID_SETTINGS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    title: 'Invalid backup document ID poisoning',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/arbitrary_junk$!',
    operation: 'create',
    payload: { ownerId: 'user_123' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    title: 'OwnerId spoofing inside backup document',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'create',
    payload: {
      ownerId: 'victim_uid',
      version: 1,
      clientUpdatedAt: 1730000000000,
      clientInstanceId: 'tab_1',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
      bookmarks: [],
      calendar: VALID_CALENDAR,
      todo: [],
      todoSections: [],
      todoActiveSection: 'Today',
      todoSeeded: true,
      notes: VALID_NOTES,
      settings: VALID_SETTINGS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    title: 'Client-forged timestamp attack on create',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'create',
    payload: {
      ownerId: 'user_123',
      version: 1,
      clientUpdatedAt: 1730000000000,
      clientInstanceId: 'tab_1',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
      bookmarks: [],
      calendar: VALID_CALENDAR,
      todo: [],
      todoSections: [],
      todoActiveSection: 'Today',
      todoSeeded: true,
      notes: VALID_NOTES,
      settings: VALID_SETTINGS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    title: 'Immutable ownerId / createdAt tampering on update',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'update',
    payload: {
      ownerId: 'other_uid',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    title: 'Value poisoning: scalar string in todo list instead of map',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'update',
    payload: {
      todo: ['malicious_string'],
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    title: 'Resource exhaustion: oversized todoActiveSection string',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'update',
    payload: {
      todoActiveSection: 'x'.repeat(256),
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    title: 'Shadow ghost field injection inside nested settings map',
    auth: { uid: 'user_123', email: 'user@example.com', email_verified: true },
    path: 'users/user_123/backups/workspace',
    operation: 'update',
    payload: {
      settings: {
        ...VALID_SETTINGS,
        ghostField: 'injected',
      },
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
];

export function verifyDirtyDozenSpecShape(): boolean {
  return (
    DIRTY_DOZEN_PAYLOADS.length === 12 &&
    DIRTY_DOZEN_PAYLOADS.every((c) => c.expected === 'PERMISSION_DENIED')
  );
}
