import {LookedUpBook} from '../types';

export function normalizeIsbn(raw: string): string {
  return raw.replace(/[^0-9Xx]/g, '').toUpperCase();
}

export function isValidIsbn(raw: string): boolean {
  const clean = normalizeIsbn(raw);
  return clean.length === 10 || clean.length === 13;
}

/**
 * Fetches book metadata from Open Library first, falling back to Google Books API.
 * Does not require API keys for basic public ISBN lookups.
 */
export async function lookupBookByIsbn(rawIsbn: string): Promise<LookedUpBook | null> {
  const isbn = normalizeIsbn(rawIsbn);
  if (!isValidIsbn(isbn)) {
    throw new Error('Please enter a valid ISBN-10 or ISBN-13.');
  }

  // Try Open Library API first
  try {
    const olRes = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
    );
    if (olRes.ok) {
      const data = (await olRes.json()) as Record<string, any>;
      const item = data[`ISBN:${isbn}`];
      if (item && item.title) {
        const yearMatch = String(item.publish_date || '').match(/\b(18|19|20)\d{2}\b/);
        return {
          title: String(item.title || '').trim(),
          author: Array.isArray(item.authors)
            ? item.authors.map((a: any) => a.name).filter(Boolean).join(', ')
            : '',
          isbn,
          genre:
            Array.isArray(item.subjects) && item.subjects.length > 0
              ? String(item.subjects[0].name || '').slice(0, 40)
              : '',
          publisher:
            Array.isArray(item.publishers) && item.publishers.length > 0
              ? String(item.publishers[0].name || '')
              : '',
          publicationYear: yearMatch ? Number(yearMatch[0]) : null,
          totalPages: Number(item.number_of_pages) || 0,
          coverUrl: item.cover?.large || item.cover?.medium || '',
        };
      }
    }
  } catch {
    // Fall through to Google Books API
  }

  // Fallback to Google Books public volume search
  try {
    const gbRes = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}`
    );
    if (gbRes.ok) {
      const data = (await gbRes.json()) as {items?: any[]};
      const info = data.items?.[0]?.volumeInfo;
      if (info && info.title) {
        const yearMatch = String(info.publishedDate || '').match(/\b(18|19|20)\d{2}\b/);
        const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
        return {
          title: String(info.title || '').trim(),
          author: Array.isArray(info.authors) ? info.authors.join(', ') : '',
          isbn,
          genre: Array.isArray(info.categories) ? String(info.categories[0] || '') : '',
          publisher: String(info.publisher || ''),
          publicationYear: yearMatch ? Number(yearMatch[0]) : null,
          totalPages: Number(info.pageCount) || 0,
          coverUrl: rawThumb ? rawThumb.replace(/^http:/, 'https:') : '',
        };
      }
    }
  } catch {
    // Handled below
  }

  return null;
}
