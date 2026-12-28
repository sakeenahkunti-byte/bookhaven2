import {Book, READING_STATUS_ORDER, ReadingStatus} from '../types';
import {getTotalPagesRead} from './achievements';
import {calculateReadingStreak, getLocalDateString} from './dates';

export interface GenreDatum {
  genre: string;
  count: number;
}

export interface MonthlyActivityDatum {
  monthKey: string;
  label: string;
  pages: number;
  completed: number;
}

export interface YearlyActivityDatum {
  year: string;
  pages: number;
  completed: number;
}

export interface StatusDatum {
  status: ReadingStatus;
  count: number;
}

export function computeReadingStats(
  books: Book[],
  readingLogs: Record<string, number>,
  language: 'en' | 'id'
) {
  const totalBooks = books.length;
  const completedBooks = books.filter((b) => b.status === 'completed').length;
  const currentlyReading = books.filter((b) => b.status === 'currently_reading').length;
  const unreadBooks = books.filter((b) => b.status === 'unread').length;
  const totalPagesRead = getTotalPagesRead(books, readingLogs);
  const ratedBooks = books.filter((b) => b.rating > 0);
  const averageRating =
    ratedBooks.length > 0
      ? Math.round((ratedBooks.reduce((s, b) => s + b.rating, 0) / ratedBooks.length) * 10) / 10
      : 0;
  const streak = calculateReadingStreak(readingLogs);

  // Genre distribution
  const genreCounts = new Map<string, number>();
  for (const book of books) {
    const g = book.genre.trim() || (language === 'id' ? 'Lainnya' : 'Uncategorized');
    genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
  }
  const genreDistribution: GenreDatum[] = Array.from(genreCounts.entries())
    .map(([genre, count]) => ({genre, count}))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Last 6 months activity
  const locale = language === 'id' ? 'id-ID' : 'en-US';
  const now = new Date();
  const monthlyActivity: MonthlyActivityDatum[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString(locale, {month: 'short'});
    const pages = Object.entries(readingLogs)
      .filter(([date]) => date.startsWith(monthKey))
      .reduce((sum, [, p]) => sum + Math.max(0, p), 0);
    const completed = books.filter(
      (b) => b.status === 'completed' && b.completionDate && b.completionDate.startsWith(monthKey)
    ).length;
    monthlyActivity.push({monthKey, label, pages, completed});
  }

  // Yearly activity
  const yearsSet = new Set<string>([String(now.getFullYear())]);
  for (const date of Object.keys(readingLogs)) {
    yearsSet.add(date.slice(0, 4));
  }
  for (const b of books) {
    if (b.completionDate) yearsSet.add(b.completionDate.slice(0, 4));
    if (b.dateAdded) yearsSet.add(b.dateAdded.slice(0, 4));
  }
  const yearlyActivity: YearlyActivityDatum[] = Array.from(yearsSet)
    .filter((y) => /^\d{4}$/.test(y))
    .sort()
    .slice(-5)
    .map((year) => ({
      year,
      pages: Object.entries(readingLogs)
        .filter(([date]) => date.startsWith(year))
        .reduce((sum, [, p]) => sum + Math.max(0, p), 0),
      completed: books.filter(
        (b) => b.status === 'completed' && b.completionDate && b.completionDate.startsWith(year)
      ).length,
    }));

  // Status distribution for OWNED books only (Belum Dibaca, Sedang Dibaca, Selesai)
  const statusBreakdown: StatusDatum[] = READING_STATUS_ORDER.map((status) => ({
    status,
    count: books.filter((b) => b.status === status).length,
  }));

  // Today's pages & current year completed
  const todayKey = getLocalDateString();
  const pagesToday = Math.max(0, readingLogs[todayKey] || 0);
  const currentYear = String(now.getFullYear());
  const completedThisYear = books.filter(
    (b) => b.status === 'completed' && b.completionDate?.startsWith(currentYear)
  ).length;

  // Overall progress across active books
  const activeBooks = books.filter((b) => b.status === 'currently_reading');
  const activeTotalPages = activeBooks.reduce((s, b) => s + Math.max(b.totalPages, 0), 0);
  const activeReadPages = activeBooks.reduce(
    (s, b) => s + Math.min(Math.max(b.currentPage, 0), b.totalPages || b.currentPage),
    0
  );
  const activeProgressPct =
    activeTotalPages > 0 ? Math.round((activeReadPages / activeTotalPages) * 100) : 0;

  return {
    totalBooks,
    completedBooks,
    currentlyReading,
    unreadBooks,
    totalPagesRead,
    averageRating,
    streak,
    genreDistribution,
    monthlyActivity,
    yearlyActivity,
    statusBreakdown,
    pagesToday,
    completedThisYear,
    activeProgressPct,
  };
}
