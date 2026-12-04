import type { CustomWallpaper } from '../services/wallpaperStorage';

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const EXPLICIT_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const SAFE_RASTER_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpe?g|webp|gif|avif|bmp|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=\s]+$/i;

export function stripPrototypeKeysDeep<T>(value: T, maxDepth = 10): T {
  if (maxDepth <= 0 || value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripPrototypeKeysDeep(item, maxDepth - 1)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (BLOCKED_KEYS.has(key)) continue;
    clean[key] = stripPrototypeKeysDeep(val, maxDepth - 1);
  }
  return clean as T;
}

export function sanitizeHttpUrl(rawUrl: unknown, allowBareHost = true): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || CONTROL_CHAR_REGEX.test(trimmed)) {
    return null;
  }

  let candidate = trimmed;
  if (EXPLICIT_SCHEME_REGEX.test(trimmed)) {
    if (!/^https?:\/\//i.test(trimmed)) {
      return null;
    }
  } else if (trimmed.startsWith('//')) {
    return null;
  } else if (allowBareHost) {
    candidate = `https://${trimmed}`;
  } else {
    return null;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeMediaUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 8_000_000 || CONTROL_CHAR_REGEX.test(trimmed)) {
    return null;
  }
  if (SAFE_RASTER_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/assets/') && !trimmed.includes('..')) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed, false);
}

export function sanitizeNoteHtml(rawHtml: unknown): string {
  if (typeof rawHtml !== 'string') return '';
  let clean = rawHtml.slice(0, 500_000);
  clean = clean
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<(object|embed|meta|base|form)\b[^>]*>/gi, '')
    .replace(/<\/(object|embed|form)>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\b(href|src|xlink:href|formaction)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html|data\s*:\s*image\/svg\+xml)[\s\S]*?\2/gi,
      '$1=$2#$2'
    )
    .replace(
      /\b(href|src|xlink:href|formaction)\s*=\s*(?:javascript|vbscript):[^\s>]*/gi,
      '$1="#"'
    );
  return clean;
}

export function sanitizeBookmarksBackup(rawBookmarks: unknown): unknown[] | null {
  if (!Array.isArray(rawBookmarks)) return null;
  const sanitizedCategories: unknown[] = [];

  for (const rawCategory of rawBookmarks.slice(0, 50)) {
    if (!rawCategory || typeof rawCategory !== 'object' || Array.isArray(rawCategory)) continue;
    const cat = stripPrototypeKeysDeep(rawCategory as Record<string, unknown>);
    const rawLinks = Array.isArray(cat.links) ? cat.links : [];
    const safeLinks: unknown[] = [];

    for (const rawLink of rawLinks.slice(0, 300)) {
      if (!rawLink || typeof rawLink !== 'object' || Array.isArray(rawLink)) continue;
      const linkObj = stripPrototypeKeysDeep(rawLink as Record<string, unknown>);
      const safeUrl = sanitizeHttpUrl(linkObj.url, true);
      if (!safeUrl) continue;

      const safeLink: Record<string, unknown> = {
        ...linkObj,
        id: typeof linkObj.id === 'string' && linkObj.id.trim() ? linkObj.id.slice(0, 128) : String(Date.now()),
        title: typeof linkObj.title === 'string' ? linkObj.title.slice(0, 200) : safeUrl,
        url: safeUrl,
      };
      if (typeof linkObj.icon === 'string') {
        const safeIcon = sanitizeMediaUrl(linkObj.icon);
        if (safeIcon) {
          safeLink.icon = safeIcon;
        } else {
          delete safeLink.icon;
        }
      }
      safeLinks.push(safeLink);
    }

    sanitizedCategories.push({
      ...cat,
      links: safeLinks,
    });
  }

  return sanitizedCategories;
}

export function sanitizeThemeValue(rawTheme: unknown): string | null {
  if (typeof rawTheme !== 'string') return null;
  const trimmed = rawTheme.trim();
  if (!trimmed || trimmed.length > 2048 || CONTROL_CHAR_REGEX.test(trimmed)) return null;
  if (/^idb-wall:\/\/[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) {
    return trimmed;
  }
  if (EXPLICIT_SCHEME_REGEX.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('data:')) {
    return sanitizeMediaUrl(trimmed) || 'studio-light';
  }
  if (/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) {
    return trimmed;
  }
  return 'studio-light';
}

export function sanitizeWallpapersBackup(rawWallpapers: unknown): CustomWallpaper[] | null {
  if (!Array.isArray(rawWallpapers)) return null;
  const sanitized: CustomWallpaper[] = [];

  for (const item of rawWallpapers.slice(0, 200)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const wp = stripPrototypeKeysDeep(item as Record<string, unknown>);
    const safeUrl = sanitizeMediaUrl(wp.url);
    if (!safeUrl || typeof wp.id !== 'string' || !wp.id.trim()) continue;
    sanitized.push({
      id: wp.id.slice(0, 128),
      url: safeUrl,
      category: typeof wp.category === 'string' && wp.category.trim() ? wp.category.slice(0, 64) : 'Favorites',
      createdAt: typeof wp.createdAt === 'number' && Number.isFinite(wp.createdAt) ? wp.createdAt : Date.now(),
    });
  }

  return sanitized;
}

export interface SanitizedImportData {
  bookmarks: unknown[] | null;
  calendar: {
    events: unknown[] | null;
    country1Mode: string | null;
    country1: string | null;
    country2: string | null;
    calendarCountry: string | null;
  } | null;
  todo: unknown[] | null;
  todoSections: unknown[] | null;
  notes: {
    sections: unknown[] | null;
    notes: unknown[] | null;
    activeSectionId: string | null;
    activeNoteId: string | null;
  } | null;
  settings: {
    theme: string | null;
    isDarkMode: boolean | null;
    cardBgMode: string | null;
    textColor: string | null;
    pageName: string | null;
    language: string | null;
    searchEngine: string | null;
    deletedDefaultWallpapers: string[] | null;
    weatherTempUnit: string | null;
    weatherForecastMode: string | null;
    weatherLocation: string | null;
    weatherInputs: string[] | null;
  } | null;
  wallpapers: CustomWallpaper[] | null;
}

const sanitizeShortString = (val: unknown, maxLen: number): string | null => {
  if (typeof val !== 'string') return null;
  if (CONTROL_CHAR_REGEX.test(val)) return null;
  return val.slice(0, maxLen);
};

export function sanitizeBackupImportPayload(rawObj: unknown): SanitizedImportData | null {
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
  const obj = stripPrototypeKeysDeep(rawObj as Record<string, unknown>);
  if (obj.appName !== 'GeekTabs') return null;

  const rawCal =
    obj.calendar && typeof obj.calendar === 'object' && !Array.isArray(obj.calendar)
      ? (obj.calendar as Record<string, unknown>)
      : null;

  const rawNotes =
    obj.notes && typeof obj.notes === 'object' && !Array.isArray(obj.notes)
      ? (obj.notes as Record<string, unknown>)
      : null;

  const sanitizedNoteItems = Array.isArray(rawNotes?.notes)
    ? rawNotes.notes.slice(0, 500).map((note) => {
        if (!note || typeof note !== 'object' || Array.isArray(note)) return note;
        const n = stripPrototypeKeysDeep(note as Record<string, unknown>);
        return {
          ...n,
          content: typeof n.content === 'string' ? sanitizeNoteHtml(n.content) : n.content,
        };
      })
    : null;

  const rawSettings =
    obj.settings && typeof obj.settings === 'object' && !Array.isArray(obj.settings)
      ? (obj.settings as Record<string, unknown>)
      : null;

  return {
    bookmarks: obj.bookmarks !== undefined && obj.bookmarks !== null ? sanitizeBookmarksBackup(obj.bookmarks) : null,
    calendar: rawCal
      ? {
          events: Array.isArray(rawCal.events)
            ? rawCal.events.slice(0, 1000).map((ev) => stripPrototypeKeysDeep(ev))
            : null,
          country1Mode: sanitizeShortString(rawCal.country1Mode, 32),
          country1: sanitizeShortString(rawCal.country1, 32),
          country2: sanitizeShortString(rawCal.country2, 32),
          calendarCountry: sanitizeShortString(rawCal.calendarCountry, 32),
        }
      : null,
    todo: Array.isArray(obj.todo) ? obj.todo.slice(0, 1000).map((item) => stripPrototypeKeysDeep(item)) : null,
    todoSections: Array.isArray(obj.todoSections)
      ? obj.todoSections.slice(0, 100).map((item) => stripPrototypeKeysDeep(item))
      : null,
    notes: rawNotes
      ? {
          sections: Array.isArray(rawNotes.sections)
            ? rawNotes.sections.slice(0, 100).map((sec) => stripPrototypeKeysDeep(sec))
            : null,
          notes: sanitizedNoteItems,
          activeSectionId: sanitizeShortString(rawNotes.activeSectionId, 128),
          activeNoteId: sanitizeShortString(rawNotes.activeNoteId, 128),
        }
      : null,
    settings: rawSettings
      ? {
          theme: sanitizeThemeValue(rawSettings.theme),
          isDarkMode: typeof rawSettings.isDarkMode === 'boolean' ? rawSettings.isDarkMode : null,
          cardBgMode: sanitizeShortString(rawSettings.cardBgMode, 32),
          textColor: sanitizeShortString(rawSettings.textColor, 64),
          pageName: sanitizeShortString(rawSettings.pageName, 200),
          language: sanitizeShortString(rawSettings.language, 64),
          searchEngine: sanitizeShortString(rawSettings.searchEngine, 64),
          deletedDefaultWallpapers: Array.isArray(rawSettings.deletedDefaultWallpapers)
            ? rawSettings.deletedDefaultWallpapers
                .filter((x): x is string => typeof x === 'string')
                .map((x) => x.slice(0, 128))
                .slice(0, 100)
            : null,
          weatherTempUnit: sanitizeShortString(rawSettings.weatherTempUnit, 16),
          weatherForecastMode: sanitizeShortString(rawSettings.weatherForecastMode, 32),
          weatherLocation: sanitizeShortString(rawSettings.weatherLocation, 200),
          weatherInputs: Array.isArray(rawSettings.weatherInputs)
            ? rawSettings.weatherInputs
                .filter((x): x is string => typeof x === 'string')
                .map((x) => x.slice(0, 128))
                .slice(0, 50)
            : null,
        }
      : null,
    wallpapers: obj.wallpapers !== undefined ? sanitizeWallpapersBackup(obj.wallpapers) : null,
  };
}
