import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Camera, CameraOff, Check, Loader2, Search, AlertTriangle} from 'lucide-react';
import {Html5Qrcode} from 'html5-qrcode';
import {Book, CoverPalette, LookedUpBook, READING_STATUS_ORDER, ReadingStatus} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {isValidIsbn, lookupBookByIsbn, normalizeIsbn} from '../../lib/isbnLookup';
import {Modal} from '../ui/Modal';
import {BookCover} from '../ui/BookCover';

interface BarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (book: Book) => void;
}

type Step = 'scan' | 'preview' | 'status';

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  open,
  onClose,
  onSaved,
}) => {
  const {state, t, addBook} = useBookhaven();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerRegionId = 'bookhaven-isbn-reader';

  const [step, setStep] = useState<Step>('scan');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualIsbn, setManualIsbn] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [preview, setPreview] = useState<LookedUpBook>({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    publisher: '',
    publicationYear: null,
    totalPages: 0,
    coverUrl: '',
  });
  const [status, setStatus] = useState<ReadingStatus>('unread');

  const stopCamera = useCallback(async () => {
    const inst = scannerRef.current;
    if (inst) {
      scannerRef.current = null;
      try {
        if (inst.isScanning) {
          await inst.stop();
        }
        await inst.clear();
      } catch {
        // Ignore cleanup errors
      }
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!open) {
      void stopCamera();
      setStep('scan');
      setCameraError('');
      setLookupError('');
      setManualIsbn('');
      setStatus('unread');
    }
    return () => {
      void stopCamera();
    };
  }, [open, stopCamera]);

  const handleLookup = useCallback(
    async (isbnRaw: string) => {
      const cleaned = normalizeIsbn(isbnRaw);
      setLookupError('');
      if (!isValidIsbn(cleaned)) {
        setLookupError('Please enter a valid 10- or 13-digit ISBN.');
        return;
      }
      await stopCamera();
      setLookingUp(true);
      try {
        const result = await lookupBookByIsbn(cleaned);
        if (result) {
          setPreview(result);
          setStep('preview');
        } else {
          setPreview({
            title: '',
            author: '',
            isbn: cleaned,
            genre: '',
            publisher: '',
            publicationYear: null,
            totalPages: 0,
            coverUrl: '',
          });
          setLookupError(t.scanner.notFound);
          setStep('preview');
        }
      } catch {
        setLookupError(t.scanner.notFound);
        setPreview({
          title: '',
          author: '',
          isbn: cleaned,
          genre: '',
          publisher: '',
          publicationYear: null,
          totalPages: 0,
          coverUrl: '',
        });
        setStep('preview');
      } finally {
        setLookingUp(false);
      }
    },
    [stopCamera, t.scanner.notFound]
  );

  const startCamera = async () => {
    setCameraError('');
    setLookupError('');
    try {
      await stopCamera();
      const html5Qr = new Html5Qrcode(scannerRegionId);
      scannerRef.current = html5Qr;
      setCameraActive(true);
      await html5Qr.start(
        {facingMode: 'environment'},
        {
          fps: 10,
          qrbox: {width: 240, height: 120},
        },
        (decodedText) => {
          const clean = normalizeIsbn(decodedText);
          if (isValidIsbn(clean)) {
            setManualIsbn(clean);
            void handleLookup(clean);
          }
        },
        () => {
          // Ignore frame decode misses
        }
      );
    } catch {
      setCameraActive(false);
      setCameraError(t.scanner.cameraError);
    }
  };

  const duplicateBook = preview.isbn
    ? state.books.find((b) => normalizeIsbn(b.isbn) === normalizeIsbn(preview.isbn))
    : undefined;

  const handleSave = () => {
    if (!preview.title.trim()) return;
    const palettes: CoverPalette[] = ['navy', 'forest', 'ivory', 'umber', 'slate', 'plum'];
    const created = addBook({
      title: preview.title.trim(),
      author: preview.author.trim() || t.common.unknownAuthor,
      isbn: normalizeIsbn(preview.isbn),
      genre: preview.genre.trim(),
      publisher: preview.publisher.trim(),
      publicationYear: preview.publicationYear,
      totalPages: Math.max(0, Number(preview.totalPages) || 0),
      currentPage: status === 'completed' ? Math.max(0, Number(preview.totalPages) || 0) : 0,
      status,
      rating: 0,
      coverUrl: preview.coverUrl.trim(),
      coverPalette: palettes[Math.floor(Math.random() * palettes.length)],
      startDate: '',
      completionDate: '',
      review: '',
      notes: '',
      isFavorite: false,
    });
    onSaved?.(created);
    onClose();
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm text-[#111B2E] focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7]';

  const stepOrder: {key: Step; label: string}[] = [
    {key: 'scan', label: t.scanner.stepScan},
    {key: 'preview', label: t.scanner.stepPreview},
    {key: 'status', label: t.scanner.stepStatus},
  ];
  const currentStepIdx = stepOrder.findIndex((s) => s.key === step);

  return (
    <Modal open={open} onClose={onClose} title={t.scanner.title} maxWidth="lg">
      {/* Workflow Step Indicator */}
      <div className="mb-5 flex items-center gap-2 text-xs">
        {stepOrder.map((s, idx) => (
          <React.Fragment key={s.key}>
            <span
              className={`font-medium ${
                idx <= currentStepIdx
                  ? 'text-[#111B2E] dark:text-[#F4EFE7]'
                  : 'text-[#111B2E]/40 dark:text-[#F4EFE7]/40'
              }`}
            >
              {idx + 1}. {s.label}
            </span>
            {idx < stepOrder.length - 1 && (
              <span className="h-px w-6 bg-[#111B2E]/15 dark:bg-[#F4EFE7]/15" />
            )}
          </React.Fragment>
        ))}
      </div>

      {step === 'scan' && (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl border border-[#111B2E]/12 bg-[#0B111C] dark:border-[#F4EFE7]/12">
            <div
              id={scannerRegionId}
              className={cameraActive ? 'min-h-[240px] w-full' : 'hidden'}
            />
            {!cameraActive && (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center text-[#FAF7F2]">
                <Camera className="mb-3 h-7 w-7 text-[#C6A979]" />
                <p className="max-w-xs text-sm text-[#FAF7F2]/80">{t.scanner.cameraNotice}</p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#C6A979] px-5 text-sm font-medium text-[#0B111C] transition-colors hover:bg-[#DFC9A1]"
                >
                  <Camera className="h-4 w-4" />
                  {t.scanner.startCamera}
                </button>
              </div>
            )}
          </div>

          {cameraActive && (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#111B2E]/15 text-sm font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7]"
            >
              <CameraOff className="h-4 w-4" />
              {t.scanner.stopCamera}
            </button>
          )}

          {cameraError && (
            <div className="rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
              {cameraError}
            </div>
          )}

          <div className="border-t border-[#111B2E]/10 pt-5 dark:border-[#F4EFE7]/10">
            <label className="mb-2 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.scanner.manualEntry}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={manualIsbn}
                onChange={(e) => setManualIsbn(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleLookup(manualIsbn);
                  }
                }}
                placeholder={t.scanner.isbnPlaceholder}
                className={`${inputCls} tabular-nums`}
              />
              <button
                type="button"
                disabled={lookingUp || !manualIsbn.trim()}
                onClick={() => handleLookup(manualIsbn)}
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-sm font-medium text-[#FAF7F2] disabled:opacity-50 dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                {lookingUp ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {lookingUp ? t.scanner.lookingUp : t.scanner.lookup}
              </button>
            </div>
            {lookupError && (
              <p className="mt-2 text-xs text-[#8F2D2D] dark:text-[#F3B0B0]">{lookupError}</p>
            )}
          </div>
        </div>
      )}

      {step === 'preview' && (
        <div className="space-y-4">
          {lookupError && (
            <div className="rounded-lg border border-[#C6A979]/35 bg-[#C6A979]/10 px-3.5 py-2.5 text-xs text-[#755A31] dark:text-[#E5CCA0]">
              {lookupError}
            </div>
          )}

          {duplicateBook && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {t.scanner.duplicateFound} <strong>{duplicateBook.title}</strong>
              </span>
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row">
            <BookCover
              title={preview.title || 'Preview'}
              author={preview.author}
              coverUrl={preview.coverUrl}
              size="md"
              className="mx-auto w-28 shrink-0 sm:mx-0"
            />
            <div className="flex-1 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                  {t.bookForm.title}
                </label>
                <input
                  type="text"
                  value={preview.title}
                  onChange={(e) => setPreview((p) => ({...p, title: e.target.value}))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                  {t.bookForm.author}
                </label>
                <input
                  type="text"
                  value={preview.author}
                  onChange={(e) => setPreview((p) => ({...p, author: e.target.value}))}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                    {t.bookForm.genre}
                  </label>
                  <input
                    type="text"
                    value={preview.genre}
                    onChange={(e) => setPreview((p) => ({...p, genre: e.target.value}))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                    {t.bookForm.totalPages}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={preview.totalPages || ''}
                    onChange={(e) =>
                      setPreview((p) => ({...p, totalPages: Number(e.target.value) || 0}))
                    }
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                    {t.bookForm.publisher}
                  </label>
                  <input
                    type="text"
                    value={preview.publisher}
                    onChange={(e) => setPreview((p) => ({...p, publisher: e.target.value}))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                    {t.bookForm.publicationYear}
                  </label>
                  <input
                    type="number"
                    value={preview.publicationYear || ''}
                    onChange={(e) =>
                      setPreview((p) => ({
                        ...p,
                        publicationYear: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => setStep('scan')}
              className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7]"
            >
              {t.scanner.scanAnother}
            </button>
            <button
              type="button"
              disabled={!preview.title.trim()}
              onClick={() => setStep('status')}
              className="h-10 rounded-lg bg-[#111B2E] px-6 text-sm font-medium text-[#FAF7F2] disabled:opacity-50 dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.scanner.chooseStatus}
            </button>
          </div>
        </div>
      )}

      {step === 'status' && (
        <div className="space-y-5">
          <p className="text-sm text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
            {t.scanner.chooseStatus}:{' '}
            <strong className="font-serif-editorial text-[#111B2E] dark:text-[#F4EFE7]">
              {preview.title}
            </strong>
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {READING_STATUS_ORDER.map((s) => {
              const selected = status === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-[#111B2E] bg-[#111B2E] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                      : 'border-[#111B2E]/15 text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8'
                  }`}
                >
                  <span>{t.status[s]}</span>
                  {selected && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => setStep('preview')}
              className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7]"
            >
              {t.common.back}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="h-10 rounded-lg bg-[#223F35] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#2E5547] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
            >
              {t.scanner.confirmAdd}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
