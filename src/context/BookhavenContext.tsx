import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  AchievementStatus,
  AppSettings,
  AppState,
  Book,
  Collection,
  DeletedItem,
  JournalEntry,
  Playlist,
  Quote,
  ReadingStatus,
  UserProfile,
  WishlistItem,
} from '../types';
import {createDemoState, createEmptyState} from '../data/demoData';
import {computeAchievements} from '../lib/achievements';
import {getLocalDateString} from '../lib/dates';
import {loadAppStateSafe, peekInitialTheme, pruneRecentlyDeleted, saveAppState} from '../lib/storage';
import {getTranslations, Translations} from '../i18n/translations';
import {useReminders} from '../hooks/useReminders';

interface ToastMessage {
  id: string;
  message: string;
  tone: 'neutral' | 'error';
}

interface BookhavenContextValue {
  state: AppState;
  t: Translations;
  achievements: AchievementStatus[];
  toast: ToastMessage | null;
  dismissToast: () => void;
  notify: (message: string, tone?: 'neutral' | 'error') => void;
  isInitializing: boolean;
  initError: string | null;
  retryInitialization: () => void;
  continueFreshLocal: () => void;

  // Local session navigation (Welcome / Auth -> Dashboard)
  signInLocal: (email: string) => void;
  registerLocal: (displayName: string, email: string) => void;
  signOutLocal: () => void;

  // Profile & settings
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  loadDemoLibrary: () => void;
  clearToEmptyLibrary: () => void;

  // Books
  addBook: (data: Omit<Book, 'id' | 'dateAdded' | 'updatedAt'>) => Book;
  updateBook: (id: string, patch: Partial<Book>) => void;
  updateBookProgress: (id: string, newCurrentPage: number, newStatus?: ReadingStatus) => void;
  toggleBookFavorite: (id: string) => void;
  deleteBook: (id: string) => void;

  // Wishlist (separate to-buy collection — never counted as owned books or stats)
  addWishlistItem: (data: Omit<WishlistItem, 'id' | 'dateAdded' | 'updatedAt'>) => WishlistItem;
  updateWishlistItem: (id: string, patch: Partial<WishlistItem>) => void;
  deleteWishlistItem: (id: string) => void;
  purchaseWishlistItem: (id: string, initialStatus?: ReadingStatus) => Book | null;

  // Journal
  addJournalEntry: (data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => JournalEntry;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;

  // Quotes
  addQuote: (data: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>) => Quote;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  toggleQuoteFavorite: (id: string) => void;
  deleteQuote: (id: string) => void;

  // Collections
  addCollection: (name: string, description: string, bookIds?: string[]) => Collection;
  updateCollection: (id: string, patch: Partial<Pick<Collection, 'name' | 'description' | 'bookIds'>>) => void;
  toggleBookInCollection: (collectionId: string, bookId: string) => void;
  deleteCollection: (id: string) => void;

  // Playlists
  addPlaylist: (data: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => Playlist;
  updatePlaylist: (id: string, patch: Partial<Playlist>) => void;
  togglePlaylistFavorite: (id: string) => void;
  deletePlaylist: (id: string) => void;

  // Recently deleted
  restoreDeletedItem: (deletedId: string) => void;
  permanentlyDeleteItem: (deletedId: string) => void;
}

const BookhavenContext = createContext<BookhavenContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const BookhavenProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [state, setState] = useState<AppState>(() => {
    const initial = createEmptyState('local');
    initial.settings.theme = peekInitialTheme();
    return initial;
  });
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [initAttempt, setInitAttempt] = useState(0);
  const hasHydratedRef = useRef(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string, tone: 'neutral' | 'error' = 'neutral') => {
    setToast({id: makeId('toast'), message, tone});
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Resolve persisted state & auth session before rendering destination screens
  useEffect(() => {
    let cancelled = false;
    setIsInitializing(true);
    setInitError(null);

    const resolve = async () => {
      try {
        const result = loadAppStateSafe();

        // Allow local/cached fonts (including Canela) a brief moment to settle without blocking offline launches
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await Promise.race([
            document.fonts.ready,
            new Promise((r) => window.setTimeout(r, 380)),
          ]);
        }

        if (cancelled) return;

        if (!result.ok) {
          setInitError(result.error);
          setIsInitializing(false);
          return;
        }

        setState(result.state);
        hasHydratedRef.current = true;
        setIsInitializing(false);
      } catch (err) {
        if (cancelled) return;
        setInitError(
          err instanceof Error
            ? err.message
            : 'Unable to initialize your reading space.'
        );
        setIsInitializing(false);
      }
    };

    void resolve();

    return () => {
      cancelled = true;
    };
  }, [initAttempt]);

  const retryInitialization = useCallback(() => {
    setInitAttempt((n) => n + 1);
  }, []);

  const continueFreshLocal = useCallback(() => {
    const fresh = createEmptyState('local');
    fresh.settings.theme = state.settings.theme;
    setState(fresh);
    hasHydratedRef.current = true;
    setInitError(null);
    setIsInitializing(false);
  }, [state.settings.theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist state on change only after hydration succeeds
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    const result = saveAppState(state);
    if (!result.ok && result.error) {
      notify(result.error, 'error');
    }
  }, [state, notify]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.settings.theme === 'dark' ? '#050D1E' : '#111B2E');
    }
  }, [state.settings.theme]);

  // Sync document language
  useEffect(() => {
    document.documentElement.lang = state.settings.language;
  }, [state.settings.language]);

  // Browser notification reminders (only active when enabled & granted while tab open)
  useReminders(state.settings.reminders, state.settings.language);

  // Unlock achievements automatically when conditions are met
  const achievements = useMemo(
    () => computeAchievements(state.books, state.readingLogs, state.achievementDates),
    [state.books, state.readingLogs, state.achievementDates]
  );

  useEffect(() => {
    const newlyUnlocked = achievements.filter((a) => a.unlocked && !state.achievementDates[a.id]);
    if (newlyUnlocked.length === 0) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextDates = {...prev.achievementDates};
      for (const a of newlyUnlocked) {
        if (!nextDates[a.id]) nextDates[a.id] = nowIso;
      }
      return {...prev, achievementDates: nextDates};
    });
  }, [achievements, state.achievementDates]);

  const t = useMemo(() => getTranslations(state.settings.language), [state.settings.language]);

  const signInLocal = useCallback((email: string) => {
    setState((prev) => ({
      ...prev,
      session: {
        isAuthenticated: true,
        email: email.trim(),
        enteredAt: new Date().toISOString(),
      },
    }));
  }, []);

  const registerLocal = useCallback((displayName: string, email: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: displayName.trim() || prev.profile.displayName || 'Reader',
      },
      session: {
        isAuthenticated: true,
        email: email.trim(),
        enteredAt: new Date().toISOString(),
      },
    }));
  }, []);

  const signOutLocal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        isAuthenticated: false,
      },
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: {...prev.profile, ...patch},
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        goals: patch.goals ? {...prev.settings.goals, ...patch.goals} : prev.settings.goals,
        reminders: patch.reminders
          ? {...prev.settings.reminders, ...patch.reminders}
          : prev.settings.reminders,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const loadDemoLibrary = useCallback(() => {
    setState((prev) => {
      const demo = createDemoState();
      return {
        ...demo,
        session: prev.session,
        settings: {...demo.settings, language: prev.settings.language, theme: prev.settings.theme},
      };
    });
    notify(t.common.updated);
  }, [notify, t.common.updated]);

  const clearToEmptyLibrary = useCallback(() => {
    setState((prev) => {
      const empty = createEmptyState('local');
      return {
        ...empty,
        session: prev.session,
        profile: {...empty.profile, displayName: prev.profile.displayName || 'Reader'},
        settings: {...empty.settings, language: prev.settings.language, theme: prev.settings.theme},
      };
    });
    notify(t.common.updated);
  }, [notify, t.common.updated]);

  const addBook = useCallback(
    (data: Omit<Book, 'id' | 'dateAdded' | 'updatedAt'>): Book => {
      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      const normalizedPage =
        data.status === 'completed' && data.totalPages > 0
          ? data.totalPages
          : Math.max(0, Math.min(data.currentPage, data.totalPages || data.currentPage));
      const newBook: Book = {
        ...data,
        id: makeId('book'),
        currentPage: normalizedPage,
        dateAdded: today,
        startDate:
          data.startDate || (data.status === 'currently_reading' || data.status === 'completed' ? today : ''),
        completionDate: data.completionDate || (data.status === 'completed' ? today : ''),
        updatedAt: nowIso,
      };
      setState((prev) => {
        const nextLogs = {...prev.readingLogs};
        if (normalizedPage > 0 && data.status === 'currently_reading') {
          nextLogs[today] = (nextLogs[today] || 0) + normalizedPage;
        }
        return {
          ...prev,
          books: [newBook, ...prev.books],
          readingLogs: nextLogs,
        };
      });
      notify(t.common.updated);
      return newBook;
    },
    [notify, t.common.updated]
  );

  const updateBook = useCallback(
    (id: string, patch: Partial<Book>) => {
      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const nextLogs = {...prev.readingLogs};
        const books = prev.books.map((book) => {
          if (book.id !== id) return book;
          const nextTotal = patch.totalPages !== undefined ? patch.totalPages : book.totalPages;
          const nextStatus = patch.status !== undefined ? patch.status : book.status;
          let nextCurrent =
            patch.currentPage !== undefined ? patch.currentPage : book.currentPage;
          if (nextStatus === 'completed' && nextTotal > 0) {
            nextCurrent = nextTotal;
          }
          if (nextTotal > 0) {
            nextCurrent = Math.max(0, Math.min(nextCurrent, nextTotal));
          } else {
            nextCurrent = Math.max(0, nextCurrent);
          }

          const delta = nextCurrent - book.currentPage;
          if (delta > 0) {
            nextLogs[today] = (nextLogs[today] || 0) + delta;
          }

          return {
            ...book,
            ...patch,
            totalPages: nextTotal,
            currentPage: nextCurrent,
            status: nextStatus,
            startDate:
              patch.startDate !== undefined
                ? patch.startDate
                : nextStatus === 'currently_reading' && !book.startDate
                ? today
                : book.startDate,
            completionDate:
              patch.completionDate !== undefined
                ? patch.completionDate
                : nextStatus === 'completed' && !book.completionDate
                ? today
                : book.completionDate,
            updatedAt: nowIso,
          };
        });
        return {...prev, books, readingLogs: nextLogs};
      });
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const updateBookProgress = useCallback(
    (id: string, newCurrentPage: number, newStatus?: ReadingStatus) => {
      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const nextLogs = {...prev.readingLogs};
        const books = prev.books.map((book) => {
          if (book.id !== id) return book;
          const clamped =
            book.totalPages > 0
              ? Math.max(0, Math.min(newCurrentPage, book.totalPages))
              : Math.max(0, newCurrentPage);
          const delta = clamped - book.currentPage;
          if (delta > 0) {
            nextLogs[today] = (nextLogs[today] || 0) + delta;
          }
          const isFinished = book.totalPages > 0 && clamped >= book.totalPages;
          const status: ReadingStatus =
            newStatus ||
            (isFinished ? 'completed' : clamped > 0 && book.status === 'unread' ? 'currently_reading' : book.status);
          return {
            ...book,
            currentPage: status === 'completed' && book.totalPages > 0 ? book.totalPages : clamped,
            status,
            startDate: book.startDate || (clamped > 0 ? today : ''),
            completionDate: status === 'completed' ? book.completionDate || today : '',
            updatedAt: nowIso,
          };
        });
        return {...prev, books, readingLogs: nextLogs};
      });
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const toggleBookFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === id ? {...b, isFavorite: !b.isFavorite, updatedAt: new Date().toISOString()} : b
      ),
    }));
  }, []);

  const addWishlistItem = useCallback(
    (data: Omit<WishlistItem, 'id' | 'dateAdded' | 'updatedAt'>): WishlistItem => {
      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      const newItem: WishlistItem = {
        ...data,
        id: makeId('wish'),
        dateAdded: today,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        wishlist: [newItem, ...prev.wishlist],
      }));
      notify(t.common.updated);
      return newItem;
    },
    [notify, t.common.updated]
  );

  const updateWishlistItem = useCallback(
    (id: string, patch: Partial<WishlistItem>) => {
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        wishlist: prev.wishlist.map((item) =>
          item.id === id ? {...item, ...patch, updatedAt: nowIso} : item
        ),
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const deleteWishlistItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        wishlist: prev.wishlist.filter((item) => item.id !== id),
      }));
      notify(t.wishlist.removedToast);
    },
    [notify, t.wishlist.removedToast]
  );

  const purchaseWishlistItem = useCallback(
    (id: string, initialStatus: ReadingStatus = 'unread'): Book | null => {
      const item = state.wishlist.find((w) => w.id === id);
      if (!item) return null;

      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      const metaParts: string[] = [];
      if (item.notes.trim()) metaParts.push(item.notes.trim());
      const purchaseInfo: string[] = [];
      if (item.price.trim()) purchaseInfo.push(item.price.trim());
      if (item.storeOrUrl.trim()) purchaseInfo.push(item.storeOrUrl.trim());
      if (purchaseInfo.length > 0) metaParts.push(`Purchased: ${purchaseInfo.join(' · ')}`);

      const movedBook: Book = {
        id: makeId('book'),
        title: item.title,
        author: item.author,
        isbn: item.isbn,
        genre: '',
        publisher: '',
        publicationYear: null,
        totalPages: 0,
        currentPage: 0,
        status: initialStatus,
        rating: 0,
        coverUrl: item.coverUrl,
        coverPalette: item.coverPalette,
        dateAdded: today,
        startDate: initialStatus === 'currently_reading' || initialStatus === 'completed' ? today : '',
        completionDate: initialStatus === 'completed' ? today : '',
        review: '',
        notes: metaParts.join('\n\n'),
        isFavorite: false,
        updatedAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        wishlist: prev.wishlist.filter((w) => w.id !== id),
        books: [movedBook, ...prev.books],
      }));
      notify(t.wishlist.purchasedToast);
      return movedBook;
    },
    [state.wishlist, notify, t.wishlist.purchasedToast]
  );

  const deleteBook = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.books.find((b) => b.id === id);
        if (!target) return prev;
        const deleted: DeletedItem = {
          id: makeId('del'),
          entityType: 'book',
          label: target.title,
          deletedAt: new Date().toISOString(),
          payload: target,
        };
        return pruneRecentlyDeleted({
          ...prev,
          books: prev.books.filter((b) => b.id !== id),
          collections: prev.collections.map((c) => ({
            ...c,
            bookIds: c.bookIds.filter((bid) => bid !== id),
          })),
          recentlyDeleted: [deleted, ...prev.recentlyDeleted],
        });
      });
      notify(t.common.movedToTrash);
    },
    [notify, t.common.movedToTrash]
  );

  // Journal
  const addJournalEntry = useCallback(
    (data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>): JournalEntry => {
      const nowIso = new Date().toISOString();
      const entry: JournalEntry = {
        ...data,
        id: makeId('journal'),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({...prev, journal: [entry, ...prev.journal]}));
      notify(t.common.updated);
      return entry;
    },
    [notify, t.common.updated]
  );

  const updateJournalEntry = useCallback(
    (id: string, patch: Partial<JournalEntry>) => {
      setState((prev) => ({
        ...prev,
        journal: prev.journal.map((j) =>
          j.id === id ? {...j, ...patch, updatedAt: new Date().toISOString()} : j
        ),
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.journal.find((j) => j.id === id);
        if (!target) return prev;
        const deleted: DeletedItem = {
          id: makeId('del'),
          entityType: 'journal',
          label: target.title || target.content.slice(0, 48),
          deletedAt: new Date().toISOString(),
          payload: target,
        };
        return pruneRecentlyDeleted({
          ...prev,
          journal: prev.journal.filter((j) => j.id !== id),
          recentlyDeleted: [deleted, ...prev.recentlyDeleted],
        });
      });
      notify(t.common.movedToTrash);
    },
    [notify, t.common.movedToTrash]
  );

  // Quotes
  const addQuote = useCallback(
    (data: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>): Quote => {
      const nowIso = new Date().toISOString();
      const q: Quote = {
        ...data,
        id: makeId('quote'),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({...prev, quotes: [q, ...prev.quotes]}));
      notify(t.common.updated);
      return q;
    },
    [notify, t.common.updated]
  );

  const updateQuote = useCallback(
    (id: string, patch: Partial<Quote>) => {
      setState((prev) => ({
        ...prev,
        quotes: prev.quotes.map((q) =>
          q.id === id ? {...q, ...patch, updatedAt: new Date().toISOString()} : q
        ),
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const toggleQuoteFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === id ? {...q, isFavorite: !q.isFavorite, updatedAt: new Date().toISOString()} : q
      ),
    }));
  }, []);

  const deleteQuote = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.quotes.find((q) => q.id === id);
        if (!target) return prev;
        const deleted: DeletedItem = {
          id: makeId('del'),
          entityType: 'quote',
          label: target.text.slice(0, 56),
          deletedAt: new Date().toISOString(),
          payload: target,
        };
        return pruneRecentlyDeleted({
          ...prev,
          quotes: prev.quotes.filter((q) => q.id !== id),
          recentlyDeleted: [deleted, ...prev.recentlyDeleted],
        });
      });
      notify(t.common.movedToTrash);
    },
    [notify, t.common.movedToTrash]
  );

  // Collections
  const addCollection = useCallback(
    (name: string, description: string, bookIds: string[] = []): Collection => {
      const nowIso = new Date().toISOString();
      const col: Collection = {
        id: makeId('col'),
        name: name.trim(),
        description: description.trim(),
        bookIds,
        createdAt: getLocalDateString(),
        updatedAt: nowIso,
      };
      setState((prev) => ({...prev, collections: [col, ...prev.collections]}));
      notify(t.common.updated);
      return col;
    },
    [notify, t.common.updated]
  );

  const updateCollection = useCallback(
    (id: string, patch: Partial<Pick<Collection, 'name' | 'description' | 'bookIds'>>) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === id ? {...c, ...patch, updatedAt: new Date().toISOString()} : c
        ),
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const toggleBookInCollection = useCallback((collectionId: string, bookId: string) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.map((c) => {
        if (c.id !== collectionId) return c;
        const exists = c.bookIds.includes(bookId);
        return {
          ...c,
          bookIds: exists ? c.bookIds.filter((id) => id !== bookId) : [...c.bookIds, bookId],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const deleteCollection = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.collections.find((c) => c.id === id);
        if (!target) return prev;
        const deleted: DeletedItem = {
          id: makeId('del'),
          entityType: 'collection',
          label: target.name,
          deletedAt: new Date().toISOString(),
          payload: target,
        };
        return pruneRecentlyDeleted({
          ...prev,
          collections: prev.collections.filter((c) => c.id !== id),
          recentlyDeleted: [deleted, ...prev.recentlyDeleted],
        });
      });
      notify(t.common.movedToTrash);
    },
    [notify, t.common.movedToTrash]
  );

  // Playlists
  const addPlaylist = useCallback(
    (data: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>): Playlist => {
      const nowIso = new Date().toISOString();
      const pl: Playlist = {
        ...data,
        id: makeId('pl'),
        createdAt: getLocalDateString(),
        updatedAt: nowIso,
      };
      setState((prev) => ({...prev, playlists: [pl, ...prev.playlists]}));
      notify(t.common.updated);
      return pl;
    },
    [notify, t.common.updated]
  );

  const updatePlaylist = useCallback(
    (id: string, patch: Partial<Playlist>) => {
      setState((prev) => ({
        ...prev,
        playlists: prev.playlists.map((p) =>
          p.id === id ? {...p, ...patch, updatedAt: new Date().toISOString()} : p
        ),
      }));
      notify(t.common.updated);
    },
    [notify, t.common.updated]
  );

  const togglePlaylistFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      playlists: prev.playlists.map((p) =>
        p.id === id ? {...p, isFavorite: !p.isFavorite, updatedAt: new Date().toISOString()} : p
      ),
    }));
  }, []);

  const deletePlaylist = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.playlists.find((p) => p.id === id);
        if (!target) return prev;
        const deleted: DeletedItem = {
          id: makeId('del'),
          entityType: 'playlist',
          label: target.name,
          deletedAt: new Date().toISOString(),
          payload: target,
        };
        return pruneRecentlyDeleted({
          ...prev,
          playlists: prev.playlists.filter((p) => p.id !== id),
          recentlyDeleted: [deleted, ...prev.recentlyDeleted],
        });
      });
      notify(t.common.movedToTrash);
    },
    [notify, t.common.movedToTrash]
  );

  // Recently deleted
  const restoreDeletedItem = useCallback(
    (deletedId: string) => {
      setState((prev) => {
        const item = prev.recentlyDeleted.find((d) => d.id === deletedId);
        if (!item) return prev;
        const nextDeleted = prev.recentlyDeleted.filter((d) => d.id !== deletedId);
        if (item.entityType === 'book') {
          return {...prev, books: [item.payload as Book, ...prev.books], recentlyDeleted: nextDeleted};
        }
        if (item.entityType === 'journal') {
          return {
            ...prev,
            journal: [item.payload as JournalEntry, ...prev.journal],
            recentlyDeleted: nextDeleted,
          };
        }
        if (item.entityType === 'quote') {
          return {
            ...prev,
            quotes: [item.payload as Quote, ...prev.quotes],
            recentlyDeleted: nextDeleted,
          };
        }
        if (item.entityType === 'collection') {
          return {
            ...prev,
            collections: [item.payload as Collection, ...prev.collections],
            recentlyDeleted: nextDeleted,
          };
        }
        return {
          ...prev,
          playlists: [item.payload as Playlist, ...prev.playlists],
          recentlyDeleted: nextDeleted,
        };
      });
      notify(t.common.restored);
    },
    [notify, t.common.restored]
  );

  const permanentlyDeleteItem = useCallback(
    (deletedId: string) => {
      setState((prev) => ({
        ...prev,
        recentlyDeleted: prev.recentlyDeleted.filter((d) => d.id !== deletedId),
      }));
      notify(t.common.permanentlyDeleted);
    },
    [notify, t.common.permanentlyDeleted]
  );

  const value: BookhavenContextValue = {
    state,
    t,
    achievements,
    toast,
    dismissToast,
    notify,
    isInitializing,
    initError,
    retryInitialization,
    continueFreshLocal,
    signInLocal,
    registerLocal,
    signOutLocal,
    updateProfile,
    updateSettings,
    toggleTheme,
    loadDemoLibrary,
    clearToEmptyLibrary,
    addBook,
    updateBook,
    updateBookProgress,
    toggleBookFavorite,
    deleteBook,
    addWishlistItem,
    updateWishlistItem,
    deleteWishlistItem,
    purchaseWishlistItem,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    addQuote,
    updateQuote,
    toggleQuoteFavorite,
    deleteQuote,
    addCollection,
    updateCollection,
    toggleBookInCollection,
    deleteCollection,
    addPlaylist,
    updatePlaylist,
    togglePlaylistFavorite,
    deletePlaylist,
    restoreDeletedItem,
    permanentlyDeleteItem,
  };

  return <BookhavenContext.Provider value={value}>{children}</BookhavenContext.Provider>;
};

export function useBookhaven(): BookhavenContextValue {
  const ctx = useContext(BookhavenContext);
  if (!ctx) {
    throw new Error('useBookhaven must be used within a BookhavenProvider');
  }
  return ctx;
}
