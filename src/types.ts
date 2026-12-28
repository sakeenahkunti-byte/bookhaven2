export type ReadingStatus =
  | 'unread'
  | 'currently_reading'
  | 'completed';

export const READING_STATUS_ORDER: readonly ReadingStatus[] = [
  'unread',
  'currently_reading',
  'completed',
] as const;

export type Language = 'en' | 'id';
export type ThemeMode = 'light' | 'dark';

export type NavSection =
  | 'home'
  | 'library'
  | 'favorites'
  | 'journal'
  | 'quotes'
  | 'statistics'
  | 'collections'
  | 'listening_room'
  | 'settings';

export type CoverPalette = 'navy' | 'forest' | 'ivory' | 'umber' | 'slate' | 'plum';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publisher: string;
  publicationYear: number | null;
  totalPages: number;
  currentPage: number;
  status: ReadingStatus;
  rating: number; // 0 = unrated, 1-5
  coverUrl: string;
  coverPalette: CoverPalette;
  dateAdded: string; // YYYY-MM-DD
  startDate: string; // YYYY-MM-DD or ''
  completionDate: string; // YYYY-MM-DD or ''
  review: string;
  notes: string;
  isFavorite: boolean;
  updatedAt: string; // ISO string
}

/**
 * Separate collection for books the user plans to BUY (not owned books).
 * Never counted in owned books, completed books, streaks, or reading statistics.
 */
export interface WishlistItem {
  id: string;
  title: string;
  author: string;
  isbn: string;
  coverUrl: string;
  coverPalette: CoverPalette;
  price: string; // Optional price (e.g. "Rp 129.000" or "$18.00")
  storeOrUrl: string; // Optional store name or purchase URL
  notes: string;
  dateAdded: string; // YYYY-MM-DD
  updatedAt: string; // ISO string
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  bookId: string | null;
  promptUsed: string | null;
  mode: 'free' | 'guided';
  createdAt: string;
  updatedAt: string;
}

export interface Quote {
  id: string;
  text: string;
  bookTitle: string;
  author: string;
  bookId: string | null;
  pageNumber: number | null;
  dateSaved: string; // YYYY-MM-DD
  note: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  bookIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Playlist {
  id: string;
  name: string;
  spotifyUrl: string;
  youtubeUrl: string;
  description: string;
  mood: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DeletedEntityType = 'book' | 'journal' | 'quote' | 'collection' | 'playlist';

export interface DeletedItem {
  id: string;
  entityType: DeletedEntityType;
  label: string;
  deletedAt: string; // ISO timestamp
  payload: Book | JournalEntry | Quote | Collection | Playlist;
}

export interface ReadingGoals {
  enabled: boolean;
  yearlyBooksTarget: number | null;
  dailyPagesTarget: number | null;
}

export interface ReadingReminders {
  enabled: boolean;
  time: string; // HH:MM
  days: number[]; // 0 = Sun ... 6 = Sat
}

export interface UserProfile {
  displayName: string;
  avatarUrl: string;
  bio: string;
  favoriteGenres: string[];
  favoriteQuote: string;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  goals: ReadingGoals;
  reminders: ReadingReminders;
  libraryViewMode: 'grid' | 'list';
}

export interface AchievementStatus {
  id:
    | 'first_chapter'
    | 'seven_day_scholar'
    | 'century_reader'
    | 'book_collector'
    | 'avid_reader'
    | 'knowledge_seeker';
  unlocked: boolean;
  progress: number;
  target: number;
  unlockedAt: string | null;
}

export interface LocalSession {
  isAuthenticated: boolean;
  email: string;
  enteredAt: string | null;
}

export interface AppState {
  version: number;
  mode: 'demo' | 'local';
  session: LocalSession;
  profile: UserProfile;
  settings: AppSettings;
  books: Book[];
  wishlist: WishlistItem[];
  journal: JournalEntry[];
  quotes: Quote[];
  collections: Collection[];
  playlists: Playlist[];
  readingLogs: Record<string, number>; // local YYYY-MM-DD -> pages read
  achievementDates: Record<string, string>; // achievement id -> ISO unlock date
  recentlyDeleted: DeletedItem[];
}

export interface LookedUpBook {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publisher: string;
  publicationYear: number | null;
  totalPages: number;
  coverUrl: string;
}
