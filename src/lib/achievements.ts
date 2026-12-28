import {AchievementStatus, Book} from '../types';
import {calculateReadingStreak} from './dates';

export interface AchievementDefinition {
  id: AchievementStatus['id'];
  target: number;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {id: 'first_chapter', target: 1},
  {id: 'seven_day_scholar', target: 7},
  {id: 'century_reader', target: 100},
  {id: 'book_collector', target: 25},
  {id: 'avid_reader', target: 10},
  {id: 'knowledge_seeker', target: 3},
];

export function getTotalPagesRead(books: Book[], readingLogs: Record<string, number>): number {
  const fromBooks = books.reduce((sum, book) => {
    if (book.status === 'completed') {
      return sum + Math.max(book.totalPages, book.currentPage);
    }
    return sum + Math.max(0, Math.min(book.currentPage, book.totalPages || book.currentPage));
  }, 0);
  const fromLogs = Object.values(readingLogs).reduce((sum, p) => sum + Math.max(0, p), 0);
  return Math.max(fromBooks, fromLogs);
}

export function computeAchievements(
  books: Book[],
  readingLogs: Record<string, number>,
  existingDates: Record<string, string>
): AchievementStatus[] {
  const completedBooks = books.filter((b) => b.status === 'completed');
  const streak = calculateReadingStreak(readingLogs);
  const totalPages = getTotalPagesRead(books, readingLogs);
  const distinctGenresRead = new Set(
    books
      .filter((b) => b.status === 'completed' || b.status === 'currently_reading' || b.currentPage > 0)
      .map((b) => b.genre.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const progressMap: Record<AchievementStatus['id'], number> = {
    first_chapter: completedBooks.length,
    seven_day_scholar: streak.longestStreak,
    century_reader: totalPages,
    book_collector: books.length,
    avid_reader: completedBooks.length,
    knowledge_seeker: distinctGenresRead,
  };

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const progress = progressMap[def.id];
    const unlocked = progress >= def.target;
    return {
      id: def.id,
      target: def.target,
      progress: Math.min(progress, def.target),
      unlocked,
      unlockedAt: unlocked ? existingDates[def.id] || null : null,
    };
  });
}
