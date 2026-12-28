import {AppState, Book, DeletedItem, ReadingStatus, WishlistItem} from '../types';
import {createEmptyState} from '../data/demoData';
import {daysSinceISO, getLocalDateString} from './dates';

const STORAGE_KEY = 'bookhaven_state_v2';
const LEGACY_STORAGE_KEY = 'bookhaven_state_v1';
const TRASH_RETENTION_DAYS = 30;

function isLegacyWishlistStatus(rawStatus: unknown): boolean {
  return rawStatus === 'wishlist' || rawStatus === 'on_hold' || rawStatus === 'want_to_read';
}

/**
 * Safely normalizes an owned book's reading status without losing data:
 * - 'unread' -> 'unread' (Belum Dibaca)
 * - 'currently_reading' -> 'currently_reading' (Sedang Dibaca)
 * - 'completed' -> 'completed' (Selesai)
 * - Legacy 'dnf' or unknown -> inferred safely from reading progress
 */
export function normalizeReadingStatus(
  rawStatus: unknown,
  currentPage = 0,
  totalPages = 0
): ReadingStatus {
  if (rawStatus === 'unread') return 'unread';
  if (rawStatus === 'currently_reading') return 'currently_reading';
  if (rawStatus === 'completed') return 'completed';
  if (rawStatus === 'dnf') {
    if (totalPages > 0 && currentPage >= totalPages) return 'completed';
    if (currentPage > 0) return 'currently_reading';
    return 'unread';
  }
  return totalPages > 0 && currentPage >= totalPages
    ? 'completed'
    : currentPage > 0
    ? 'currently_reading'
    : 'unread';
}

function normalizeBookRecord(book: Book): Book {
  return {
    ...book,
    status: normalizeReadingStatus(book.status, book.currentPage, book.totalPages),
  };
}

function normalizeWishlistItem(item: Partial<WishlistItem>): WishlistItem | null {
  if (!item || typeof item !== 'object' || !item.title) return null;
  const today = getLocalDateString();
  const nowIso = new Date().toISOString();
  return {
    id: item.id || `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(item.title),
    author: String(item.author || ''),
    isbn: String(item.isbn || ''),
    coverUrl: String(item.coverUrl || ''),
    coverPalette: item.coverPalette || 'navy',
    price: String(item.price || ''),
    storeOrUrl: String(item.storeOrUrl || ''),
    notes: String(item.notes || ''),
    dateAdded: String(item.dateAdded || today),
    updatedAt: String(item.updatedAt || nowIso),
  };
}

function migrateBooksAndWishlist(
  rawBooks: unknown,
  rawWishlist: unknown
): {books: Book[]; wishlist: WishlistItem[]} {
  const existingWishlist: WishlistItem[] = Array.isArray(rawWishlist)
    ? rawWishlist
        .map((w) => normalizeWishlistItem(w as Partial<WishlistItem>))
        .filter((w): w is WishlistItem => w !== null)
    : [];

  const seenWishlistIds = new Set(existingWishlist.map((w) => w.id));
  const ownedBooks: Book[] = [];

  if (Array.isArray(rawBooks)) {
    for (const raw of rawBooks) {
      if (!raw || typeof raw !== 'object') continue;
      const b = raw as Book & {status?: unknown};
      if (isLegacyWishlistStatus(b.status)) {
        // Move legacy wishlist books out of owned books into the separate Wishlist collection
        const wishId = b.id && !seenWishlistIds.has(b.id)
          ? b.id
          : `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        seenWishlistIds.add(wishId);
        existingWishlist.push({
          id: wishId,
          title: b.title || '',
          author: b.author || '',
          isbn: b.isbn || '',
          coverUrl: b.coverUrl || '',
          coverPalette: b.coverPalette || 'navy',
          price: '',
          storeOrUrl: '',
          notes: b.notes || '',
          dateAdded: b.dateAdded || getLocalDateString(),
          updatedAt: b.updatedAt || new Date().toISOString(),
        });
      } else {
        ownedBooks.push(normalizeBookRecord(b));
      }
    }
  }

  return {books: ownedBooks, wishlist: existingWishlist};
}

function normalizeDeletedItem(item: DeletedItem): DeletedItem {
  if (item.entityType === 'book' && item.payload && typeof item.payload === 'object') {
    const book = item.payload as Book;
    return {
      ...item,
      payload: normalizeBookRecord(book),
    };
  }
  return item;
}

export function pruneRecentlyDeleted(state: AppState): AppState {
  const fresh = state.recentlyDeleted.filter(
    (item) => daysSinceISO(item.deletedAt) < TRASH_RETENTION_DAYS
  );
  if (fresh.length === state.recentlyDeleted.length) return state;
  return {...state, recentlyDeleted: fresh};
}

export type LoadStateResult =
  | {ok: true; state: AppState}
  | {ok: false; state: AppState; error: string};

export function peekInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return 'light';
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return parsed.settings?.theme === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function loadAppStateSafe(): LoadStateResult {
  if (typeof window === 'undefined') {
    return {ok: true, state: createEmptyState('local')};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Carry over theme/language/session from v1 without bringing over demo books/journal/quotes
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      const fresh = createEmptyState('local');
      if (legacyRaw) {
        try {
          const legacy = JSON.parse(legacyRaw) as Partial<AppState>;
          fresh.settings = {
            ...fresh.settings,
            ...(legacy.settings || {}),
            goals: {...fresh.settings.goals, ...(legacy.settings?.goals || {})},
            reminders: {...fresh.settings.reminders, ...(legacy.settings?.reminders || {})},
          };
          if (legacy.session) {
            fresh.session = {...fresh.session, ...legacy.session};
          }
          if (
            legacy.profile &&
            legacy.profile.displayName &&
            legacy.profile.displayName !== 'Elena Vance'
          ) {
            fresh.profile = {
              ...fresh.profile,
              displayName: legacy.profile.displayName,
              avatarUrl: legacy.profile.avatarUrl || '',
              bio: legacy.profile.bio || '',
            };
          }
        } catch {
          // Ignore unreadable legacy data
        }
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
      return {ok: true, state: fresh};
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Stored library data is unreadable.');
    }
    const base = createEmptyState(parsed.mode === 'demo' ? 'demo' : 'local');
    const {books, wishlist} = migrateBooksAndWishlist(parsed.books, parsed.wishlist);
    const merged: AppState = {
      ...base,
      ...parsed,
      session: {
        ...base.session,
        ...(parsed.session || {}),
      },
      profile: {...base.profile, ...(parsed.profile || {})},
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        goals: {...base.settings.goals, ...(parsed.settings?.goals || {})},
        reminders: {...base.settings.reminders, ...(parsed.settings?.reminders || {})},
      },
      books,
      wishlist,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      collections: Array.isArray(parsed.collections) ? parsed.collections : [],
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
      readingLogs:
        parsed.readingLogs && typeof parsed.readingLogs === 'object' ? parsed.readingLogs : {},
      achievementDates:
        parsed.achievementDates && typeof parsed.achievementDates === 'object'
          ? parsed.achievementDates
          : {},
      recentlyDeleted: Array.isArray(parsed.recentlyDeleted)
        ? parsed.recentlyDeleted.map(normalizeDeletedItem)
        : [],
    };
    return {ok: true, state: pruneRecentlyDeleted(merged)};
  } catch (err) {
    return {
      ok: false,
      state: createEmptyState('local'),
      error:
        err instanceof Error
          ? err.message
          : 'Unable to access saved library data on this device.',
    };
  }
}

export function loadAppState(): AppState {
  return loadAppStateSafe().state;
}

export function saveAppState(state: AppState): {ok: boolean; error?: string} {
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return {ok: true};
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Unable to save to local storage. Storage may be full.',
    };
  }
}

export function estimateStorageKB(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || '';
    return Math.round((new Blob([raw]).size / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}
