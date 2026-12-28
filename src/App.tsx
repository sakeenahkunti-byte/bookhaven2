import {useState} from 'react';
import {BookhavenProvider, useBookhaven} from './context/BookhavenContext';
import {Book, NavSection} from './types';
import {AppShell} from './components/layout/AppShell';
import {WelcomePage} from './components/auth/WelcomePage';
import {AuthMode, AuthPage} from './components/auth/AuthPage';
import {SplashScreen} from './components/brand/SplashScreen';
import {HomeView} from './components/views/HomeView';
import {LibraryView} from './components/views/LibraryView';
import {FavoritesView} from './components/views/FavoritesView';
import {JournalView} from './components/views/JournalView';
import {QuotesView} from './components/views/QuotesView';
import {StatisticsView} from './components/views/StatisticsView';
import {CollectionsView} from './components/views/CollectionsView';
import {ListeningRoomView} from './components/views/ListeningRoomView';
import {SettingsView} from './components/views/SettingsView';
import {BookDetailView} from './components/books/BookDetailView';
import {BookFormModal} from './components/books/BookFormModal';
import {BarcodeScannerModal} from './components/books/BarcodeScannerModal';
import {Toast} from './components/ui/Toast';
import {OfflineIndicator} from './components/ui/OfflineIndicator';

type EntryScreen = 'welcome' | AuthMode;

function BookhavenApp() {
  const {
    state,
    t,
    isInitializing,
    initError,
    retryInitialization,
    continueFreshLocal,
  } = useBookhaven();
  const [splashMounted, setSplashMounted] = useState(true);
  const [entryScreen, setEntryScreen] = useState<EntryScreen>('welcome');
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  const [journalComposeBookId, setJournalComposeBookId] = useState<string | null>(null);
  const [quoteComposeBook, setQuoteComposeBook] = useState<Book | null>(null);

  const splashStatus = initError ? 'error' : isInitializing ? 'loading' : 'ready';
  const showSplash = splashMounted || isInitializing || Boolean(initError);

  const splashOverlay = showSplash ? (
    <SplashScreen
      status={splashStatus}
      loadingLabel={t.splash.loadingLabel}
      errorTitle={t.splash.errorTitle}
      errorDescription={t.splash.errorDesc}
      errorDetail={initError}
      retryLabel={t.splash.retry}
      continueFreshLabel={t.splash.continueFresh}
      onRetry={retryInitialization}
      onContinueFresh={continueFreshLocal}
      onExited={() => setSplashMounted(false)}
    />
  ) : null;

  // Resolved destination is only mounted after initialization finishes (prevents flash of wrong screen)
  const renderDestination = () => {
    if (isInitializing || initError) return null;

    if (!state.session.isAuthenticated) {
      return (
        <>
          {entryScreen === 'welcome' ? (
            <WelcomePage
              onGetStarted={() => setEntryScreen('register')}
              onLogin={() => setEntryScreen('login')}
            />
          ) : (
            <AuthPage
              mode={entryScreen}
              onChangeMode={(m) => setEntryScreen(m)}
              onBackToWelcome={() => setEntryScreen('welcome')}
            />
          )}
          <Toast />
          <OfflineIndicator />
        </>
      );
    }

    const selectedBook = selectedBookId
      ? state.books.find((b) => b.id === selectedBookId) || null
      : null;

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setSelectedBookId(null);
  };

  const handleSelectBook = (book: Book) => {
    setSelectedBookId(book.id);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenAddBook = () => {
    setEditingBook(null);
    setBookModalOpen(true);
  };

  const handleOpenEditBook = (book: Book) => {
    setEditingBook(book);
    setBookModalOpen(true);
  };

  const handleOpenJournalForBook = (bookId: string) => {
    setSelectedBookId(null);
    setActiveSection('journal');
    setJournalComposeBookId(bookId);
  };

  const handleOpenQuoteForBook = (book: Book) => {
    setSelectedBookId(null);
    setActiveSection('quotes');
    setQuoteComposeBook(book);
  };

    return (
      <AppShell
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAddBook={handleOpenAddBook}
        onOpenScanner={() => setScannerOpen(true)}
      >
      <div className="animate-bh-fade-in">
        {selectedBook ? (
          <BookDetailView
            book={selectedBook}
            onBack={() => setSelectedBookId(null)}
            onEdit={handleOpenEditBook}
            onOpenJournalForBook={handleOpenJournalForBook}
            onOpenQuoteForBook={handleOpenQuoteForBook}
          />
        ) : activeSection === 'home' ? (
          <HomeView
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
            onOpenAddBook={handleOpenAddBook}
            onOpenNewJournal={() => {
              setActiveSection('journal');
              setJournalComposeBookId('');
            }}
            onOpenNewQuote={() => {
              setActiveSection('quotes');
              setQuoteComposeBook({
                id: '',
                title: '',
                author: '',
                isbn: '',
                genre: '',
                publisher: '',
                publicationYear: null,
                totalPages: 0,
                currentPage: 0,
                status: 'unread',
                rating: 0,
                coverUrl: '',
                coverPalette: 'navy',
                dateAdded: '',
                startDate: '',
                completionDate: '',
                review: '',
                notes: '',
                isFavorite: false,
                updatedAt: '',
              });
            }}
          />
        ) : activeSection === 'library' ? (
          <LibraryView
            onSelectBook={handleSelectBook}
            onOpenAddBook={handleOpenAddBook}
            onOpenScanner={() => setScannerOpen(true)}
          />
        ) : activeSection === 'favorites' ? (
          <FavoritesView onSelectBook={handleSelectBook} />
        ) : activeSection === 'journal' ? (
          <JournalView
            initialComposeBookId={journalComposeBookId}
            onClearInitialCompose={() => setJournalComposeBookId(null)}
          />
        ) : activeSection === 'quotes' ? (
          <QuotesView
            initialComposeBook={quoteComposeBook}
            onClearInitialCompose={() => setQuoteComposeBook(null)}
          />
        ) : activeSection === 'statistics' ? (
          <StatisticsView />
        ) : activeSection === 'collections' ? (
          <CollectionsView onSelectBook={handleSelectBook} />
        ) : activeSection === 'listening_room' ? (
          <ListeningRoomView />
        ) : (
          <SettingsView />
        )}
      </div>

      <BookFormModal
        open={bookModalOpen}
        onClose={() => {
          setBookModalOpen(false);
          setEditingBook(null);
        }}
        editingBook={editingBook}
        onSaved={(saved) => {
          if (!editingBook) {
            setSelectedBookId(saved.id);
          }
        }}
      />

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onSaved={(saved) => {
          setSelectedBookId(saved.id);
        }}
      />

        <Toast />
        <OfflineIndicator />
      </AppShell>
    );
  };

  return (
    <>
      {renderDestination()}
      {splashOverlay}
    </>
  );
}

export default function App() {
  return (
    <BookhavenProvider>
      <BookhavenApp />
    </BookhavenProvider>
  );
}
