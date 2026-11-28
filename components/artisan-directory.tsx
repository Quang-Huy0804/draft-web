'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  artisanDirectory,
  generationOptions,
  specialtyOptions,
  type ArtisanProfile,
} from '@/lib/artisan-directory';
import { formatPrice, techniques, type Product } from '@/lib/products';
import { matchesSearch } from '@/lib/search';
import styles from '@/app/nghe-nhan/artisans.module.css';
import BrandIdentity from './brand-identity';
import Modal from './modal';
import QuoteDialog from './quote-dialog';
import SiteHeader from './site-header';

type SortOption = 'featured' | 'generations' | 'name';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Tiêu biểu' },
  { value: 'generations', label: 'Nhiều thế hệ nhất' },
  { value: 'name', label: 'Tên: A – Z' },
];

const savedStorageKey = 'vcraft-saved-artisans';

const specialtyCounts: Record<string, number> = Object.fromEntries(
  specialtyOptions.map(name => [
    name,
    artisanDirectory.filter(item => item.specialty === name).length,
  ]),
);

const techniqueCounts: Record<string, number> = Object.fromEntries(
  techniques.map(name => [
    name,
    artisanDirectory.filter(item => item.product.technique === name).length,
  ]),
);

const generationCounts: Record<string, number> = Object.fromEntries(
  generationOptions.map(name => [
    name,
    artisanDirectory.filter(item => item.generation === name).length,
  ]),
);

function clearQueryParam(param: string) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(param)) return;
  url.searchParams.delete(param);
  window.history.replaceState(null, '', url);
}

type SwipeTrackState = {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  axis: 'x' | 'y' | null;
  lastDx: number;
};

function ArtisanCard({
  profile,
  index,
  isLead,
  isSaved,
  photoIdx,
  onSetPhotoIdx,
  onStepPhoto,
  onOpenDetail,
  onToggleSaved,
}: {
  profile: ArtisanProfile;
  index: number;
  isLead: boolean;
  isSaved: boolean;
  photoIdx: number;
  onSetPhotoIdx: (nextIdx: number) => void;
  onStepPhoto: (direction: number) => void;
  onOpenDetail: (trigger: HTMLButtonElement | null) => void;
  onToggleSaved: () => void;
}) {
  const totalPhotos = profile.photos.length;
  const activePhoto = profile.photos[photoIdx] ?? profile.photos[0];
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const mediaRef = useRef<HTMLDivElement>(null);
  const swipeRef = useRef<SwipeTrackState | null>(null);
  const lastSwipeTimeRef = useRef(0);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    onStepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (totalPhotos < 2) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.closest(`.${styles.cardFavorite}`) || target.closest(`.${styles.photoControls}`))
    ) {
      return;
    }

    const mediaRect = mediaRef.current?.getBoundingClientRect();
    if (mediaRect && (event.clientY < mediaRect.top || event.clientY > mediaRect.bottom)) {
      swipeRef.current = null;
      return;
    }

    swipeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: Date.now(),
      axis: null,
      lastDx: 0,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    const state = swipeRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      state.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (state.axis === 'x') {
        setIsDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* Capture is optional if pointer is already released. */
        }
      }
    }

    if (state.axis !== 'x') return;

    state.lastDx = dx;
    const atStart = photoIdx === 0 && dx > 0;
    const atEnd = photoIdx === totalPhotos - 1 && dx < 0;
    setDragOffset(atStart || atEnd ? dx * 0.28 : dx);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLElement>) {
    const state = swipeRef.current;
    if (!state || state.pointerId !== event.pointerId) return;
    swipeRef.current = null;

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* Safe to ignore when already released. */
      }
    }

    if (state.axis === 'x') {
      const dx = state.lastDx;
      const elapsed = Math.max(1, Date.now() - state.startTime);
      const velocity = Math.abs(dx) / elapsed;
      const width = mediaRef.current?.clientWidth ?? 320;
      const threshold = Math.min(54, width * 0.16);

      if (Math.abs(dx) > 10) {
        lastSwipeTimeRef.current = Date.now();
      }

      if (Math.abs(dx) >= threshold || (velocity > 0.32 && Math.abs(dx) > 20)) {
        if (dx < 0 && photoIdx < totalPhotos - 1) {
          onSetPhotoIdx(photoIdx + 1);
        } else if (dx > 0 && photoIdx > 0) {
          onSetPhotoIdx(photoIdx - 1);
        }
      }
    }

    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <article
      className={`${styles.card} ${isLead ? styles.cardLead : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div
        ref={mediaRef}
        className={styles.cardMedia}
        role="group"
        aria-label={`Ảnh của ${profile.name}`}
      >
        <div
          className={`${styles.cardTrack} ${isDragging ? styles.trackDragging : ''}`}
          style={{
            transform: `translate3d(calc(${-photoIdx * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {profile.photos.map((photo, slideIdx) => (
            <div key={photo.src} className={styles.cardSlide}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                draggable={false}
                priority={index < 4 && slideIdx === 0}
                sizes={
                  isLead
                    ? '(max-width: 640px) 92vw, (max-width: 1023px) 48vw, 640px'
                    : '(max-width: 640px) 92vw, (max-width: 1023px) 48vw, 420px'
                }
                style={photo.position ? { objectPosition: photo.position } : undefined}
              />
            </div>
          ))}
        </div>

        {totalPhotos > 1 && (
          <>
            <div className={styles.photoControls} onKeyDown={handleKeyDown}>
              <button
                type="button"
                className={styles.photoPrevious}
                aria-label="Ảnh trước"
                onClick={event => {
                  event.stopPropagation();
                  onStepPhoto(-1);
                }}
              >
                <ChevronLeft size={17} strokeWidth={1.85} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.photoNext}
                aria-label="Ảnh tiếp theo"
                onClick={event => {
                  event.stopPropagation();
                  onStepPhoto(1);
                }}
              >
                <ChevronRight size={17} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.photoDotsWrap} aria-hidden="true">
              <div className={styles.photoDots}>
                {profile.photos.map((_, dotIndex) => (
                  <span key={dotIndex} data-active={dotIndex === photoIdx} />
                ))}
              </div>
            </div>
            <span className={styles.srOnly} role="status">
              Ảnh {photoIdx + 1} trên {totalPhotos}. {activePhoto.alt}
            </span>
          </>
        )}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardTitleGroup}>
          <div className={styles.cardMeta}>
            <span>{profile.product.technique}</span>
            <span className={styles.metaDot} aria-hidden="true" />
            <span>{profile.specialty}</span>
          </div>
          <h2 className={styles.cardHeading}>
            <button
              type="button"
              className={styles.cardTrigger}
              aria-haspopup="dialog"
              onKeyDown={handleKeyDown}
              onClick={event => {
                if (Date.now() - lastSwipeTimeRef.current < 350) return;
                onOpenDetail(event.currentTarget);
              }}
            >
              {profile.name}
            </button>
          </h2>
        </div>
        <span className={styles.cardArrow} aria-hidden="true">
          <ArrowUpRight size={15} strokeWidth={1.8} />
        </span>
      </div>

      <button
        type="button"
        className={styles.cardFavorite}
        aria-label={isSaved ? `Bỏ lưu ${profile.name}` : `Lưu hồ sơ ${profile.name}`}
        aria-pressed={isSaved}
        onClick={event => {
          event.stopPropagation();
          onToggleSaved();
        }}
      >
        <Heart size={16} strokeWidth={1.75} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </article>
  );
}

export default function ArtisanDirectory() {
  const searchParams = useSearchParams();
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedTechniques, setSelectedTechniques] = useState<string[]>([]);
  const [selectedGenerations, setSelectedGenerations] = useState<string[]>([]);
  const [visitOnly, setVisitOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<number[]>([]);
  const [savedReady, setSavedReady] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [cardPhotoIndices, setCardPhotoIndices] = useState<Record<number, number>>({});
  const [detail, setDetail] = useState<ArtisanProfile | null>(null);
  const [detailPhotoIndex, setDetailPhotoIndex] = useState(0);
  const [detailDragOffset, setDetailDragOffset] = useState(0);
  const [detailDragging, setDetailDragging] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const detailTriggerRef = useRef<HTMLButtonElement | null>(null);
  const detailMediaRef = useRef<HTMLDivElement>(null);
  const detailSwipeRef = useRef<SwipeTrackState | null>(null);
  const filterWrapRef = useRef<HTMLDivElement>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const sortWrapRef = useRef<HTMLDivElement>(null);
  const sortTriggerRef = useRef<HTMLButtonElement>(null);

  const profileParam = searchParams.get('ho-so');
  const queryParam = searchParams.get('q');
  const wantsSaved = searchParams.has('yeu-thich') || searchParams.has('da-luu');
  const wantsSearch = searchParams.has('tim-kiem');
  const wantsQuote = searchParams.has('gio-hang');

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(savedStorageKey) || '[]');
      if (Array.isArray(stored)) setSaved(stored.filter(id => typeof id === 'number'));
    } catch {
      /* Local storage is optional. */
    }
    setSavedReady(true);
  }, []);

  useEffect(() => {
    if (!savedReady) return;
    try {
      localStorage.setItem(savedStorageKey, JSON.stringify(saved));
    } catch {
      /* Browsing remains available without storage. */
    }
  }, [saved, savedReady]);

  useEffect(() => {
    if (!profileParam) return;
    const matched = artisanDirectory.find(item => item.id === Number(profileParam));
    if (matched) {
      setDetail(matched);
      setDetailPhotoIndex(0);
    }
  }, [profileParam]);

  useEffect(() => {
    if (wantsSaved) setSavedOnly(true);
  }, [wantsSaved]);

  useEffect(() => {
    if (!wantsSearch) return;
    searchInputRef.current?.focus();
    clearQueryParam('tim-kiem');
  }, [wantsSearch]);

  useEffect(() => {
    if (queryParam !== null) setQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    if (!wantsQuote) return;
    setQuoteProduct(null);
    setQuoteOpen(true);
  }, [wantsQuote]);

  useEffect(() => {
    if (!filterOpen) return;

    function handleOutside(event: Event) {
      if (event.target instanceof Node && !filterWrapRef.current?.contains(event.target)) {
        setFilterOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setFilterOpen(false);
        filterTriggerRef.current?.focus({ preventScroll: true });
      }
    }

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterOpen]);

  useEffect(() => {
    if (!sortOpen) return;

    function handleOutside(event: Event) {
      if (event.target instanceof Node && !sortWrapRef.current?.contains(event.target)) {
        setSortOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSortOpen(false);
        sortTriggerRef.current?.focus({ preventScroll: true });
      }
    }

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [sortOpen]);

  const filtered = useMemo(() => {
    const result = artisanDirectory.filter(profile => {
      if (selectedSpecialties.length > 0 && !selectedSpecialties.includes(profile.specialty)) return false;
      if (selectedTechniques.length > 0 && !selectedTechniques.includes(profile.product.technique)) return false;
      if (selectedGenerations.length > 0 && !selectedGenerations.includes(profile.generation)) return false;
      if (visitOnly && !profile.visit) return false;
      if (savedOnly && !saved.includes(profile.id)) return false;
      return matchesSearch(
        query,
        profile.name,
        profile.specialty,
        profile.product.technique,
        profile.product.name,
        profile.status,
        profile.summary,
      );
    });

    if (sort === 'generations') result.sort((a, b) => b.generations - a.generations);
    if (sort === 'name') result.sort((a, b) => a.sortName.localeCompare(b.sortName, 'vi'));
    return result;
  }, [
    selectedSpecialties,
    selectedTechniques,
    selectedGenerations,
    visitOnly,
    savedOnly,
    saved,
    query,
    sort,
  ]);

  const modalList = useMemo(() => {
    if (!detail) return [];
    return filtered.some(item => item.id === detail.id) ? filtered : artisanDirectory;
  }, [detail, filtered]);

  const detailIndex = detail ? modalList.findIndex(item => item.id === detail.id) : -1;

  useEffect(() => {
    if (!detail || modalList.length < 2) return;

    function onModalKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIndex = (detailIndex - 1 + modalList.length) % modalList.length;
        setDetail(modalList[prevIndex]);
        setDetailPhotoIndex(0);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIndex = (detailIndex + 1) % modalList.length;
        setDetail(modalList[nextIndex]);
        setDetailPhotoIndex(0);
      }
    }

    window.addEventListener('keydown', onModalKeyDown);
    return () => window.removeEventListener('keydown', onModalKeyDown);
  }, [detail, detailIndex, modalList]);

  const hasActiveFilters =
    selectedSpecialties.length > 0 ||
    selectedTechniques.length > 0 ||
    selectedGenerations.length > 0 ||
    visitOnly ||
    query.trim() !== '' ||
    savedOnly;

  const activeFilterCount =
    selectedSpecialties.length +
    selectedTechniques.length +
    selectedGenerations.length +
    (visitOnly ? 1 : 0);

  const isEditorialDefault = !hasActiveFilters && sort === 'featured' && filtered.length >= 5;

  function toggleSaved(id: number) {
    setSaved(previous => (previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]));
  }

  function setCardPhotoIndex(profileId: number, nextIdx: number) {
    setCardPhotoIndices(previous => ({ ...previous, [profileId]: nextIdx }));
  }

  function stepCardPhoto(profile: ArtisanProfile, direction: number) {
    const total = profile.photos.length;
    if (total < 2) return;
    setCardPhotoIndices(previous => ({
      ...previous,
      [profile.id]: ((previous[profile.id] ?? 0) + direction + total) % total,
    }));
  }

  function handleDetailPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!detail || detail.photos.length < 2) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('button')) return;
    detailSwipeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: Date.now(),
      axis: null,
      lastDx: 0,
    };
  }

  function handleDetailPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = detailSwipeRef.current;
    if (!state || !detail || state.pointerId !== event.pointerId) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      state.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (state.axis === 'x') {
        setDetailDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* Capture is optional. */
        }
      }
    }

    if (state.axis !== 'x') return;

    state.lastDx = dx;
    const total = detail.photos.length;
    const atStart = detailPhotoIndex === 0 && dx > 0;
    const atEnd = detailPhotoIndex === total - 1 && dx < 0;
    setDetailDragOffset(atStart || atEnd ? dx * 0.28 : dx);
  }

  function handleDetailPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const state = detailSwipeRef.current;
    if (!state || !detail || state.pointerId !== event.pointerId) return;
    detailSwipeRef.current = null;

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* Safe to ignore. */
      }
    }

    if (state.axis === 'x') {
      const dx = state.lastDx;
      const elapsed = Math.max(1, Date.now() - state.startTime);
      const velocity = Math.abs(dx) / elapsed;
      const width = detailMediaRef.current?.clientWidth ?? 360;
      const threshold = Math.min(54, width * 0.16);
      const total = detail.photos.length;

      if (Math.abs(dx) >= threshold || (velocity > 0.32 && Math.abs(dx) > 20)) {
        if (dx < 0 && detailPhotoIndex < total - 1) {
          setDetailPhotoIndex(detailPhotoIndex + 1);
        } else if (dx > 0 && detailPhotoIndex > 0) {
          setDetailPhotoIndex(detailPhotoIndex - 1);
        }
      }
    }

    setDetailDragging(false);
    setDetailDragOffset(0);
  }

  function toggleSpecialty(name: string) {
    setSelectedSpecialties(previous =>
      previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name],
    );
  }

  function toggleTechnique(name: string) {
    setSelectedTechniques(previous =>
      previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name],
    );
  }

  function toggleGeneration(name: string) {
    setSelectedGenerations(previous =>
      previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name],
    );
  }

  function toggleSavedOnly() {
    setSavedOnly(previous => {
      const next = !previous;
      if (!next) {
        clearQueryParam('yeu-thich');
        clearQueryParam('da-luu');
      }
      return next;
    });
    document.getElementById('ho-so-nghe-nhan')?.scrollIntoView({ behavior: 'smooth' });
  }

  function clearFilters() {
    setSelectedSpecialties([]);
    setSelectedTechniques([]);
    setSelectedGenerations([]);
    setVisitOnly(false);
    setQuery('');
    setSavedOnly(false);
    clearQueryParam('yeu-thich');
    clearQueryParam('da-luu');
    clearQueryParam('tim-kiem');
    clearQueryParam('q');
  }

  function stepDetail(direction: number) {
    if (!detail || modalList.length < 2) return;
    const nextIndex = (detailIndex + direction + modalList.length) % modalList.length;
    setDetail(modalList[nextIndex]);
    setDetailPhotoIndex(0);
    setDetailDragOffset(0);
    setDetailDragging(false);
  }

  function openDetail(profile: ArtisanProfile, trigger?: HTMLButtonElement | null) {
    detailTriggerRef.current = trigger ?? null;
    setDetail(profile);
    setDetailPhotoIndex(cardPhotoIndices[profile.id] ?? 0);
    setDetailDragOffset(0);
    setDetailDragging(false);
  }

  function closeDetail() {
    const trigger = detailTriggerRef.current;
    setDetail(null);
    clearQueryParam('ho-so');
    if (trigger?.isConnected) {
      requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }

  function openQuote(product: Product | null = null) {
    setQuoteProduct(product);
    setDetail(null);
    clearQueryParam('ho-so');
    setQuoteOpen(true);
  }

  function closeQuote() {
    setQuoteOpen(false);
    clearQueryParam('gio-hang');
  }

  const trimmedQuery = query.trim();

  const countText = savedOnly
    ? `Đã lưu · ${filtered.length} hồ sơ`
    : filtered.length === artisanDirectory.length
      ? `${artisanDirectory.length} hồ sơ`
      : `${filtered.length} / ${artisanDirectory.length} hồ sơ`;

  const activeSortLabel = sortOptions.find(option => option.value === sort)?.label ?? sortOptions[0].label;

  return (
    <div className={`home-page ${styles.page}`}>
      <SiteHeader
        active="artisans"
        onQuote={() => openQuote()}
        favoritesCount={saved.length}
      />

      <main id="ho-so-nghe-nhan" className={styles.main}>
        <div className="home-container">
          <header className={styles.masthead}>
            <h1 className={styles.heading}>Nghệ nhân &amp; Xưởng gốm</h1>
          </header>

          <section className={styles.controlsBar} aria-label="Tìm kiếm và bộ lọc nghệ nhân">
            <div className={styles.utilityRow}>
              <div className={styles.searchField}>
                <label className={styles.srOnly} htmlFor="artisan-search">
                  Tìm tên nghệ nhân, xưởng gốm hoặc kỹ thuật
                </label>
                <Search className={styles.searchIcon} size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="artisan-search"
                  type="search"
                  className={styles.searchInput}
                  placeholder="Tìm nghệ nhân, kỹ thuật, xưởng gốm…"
                  value={query}
                  onChange={event => {
                    const next = event.target.value;
                    setQuery(next);
                    if (!next) clearQueryParam('q');
                  }}
                />
                {query && (
                  <button
                    type="button"
                    className={styles.searchClear}
                    aria-label="Xóa từ khóa tìm kiếm"
                    onClick={() => {
                      setQuery('');
                      clearQueryParam('q');
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className={styles.utilityActions}>
                <p className={styles.resultCount} role="status">{countText}</p>
                <span className={styles.utilityDivider} aria-hidden="true" />
                <div className={styles.popoverWrap} ref={filterWrapRef}>
                  <button
                    ref={filterTriggerRef}
                    type="button"
                    className={`${styles.toolTrigger} ${activeFilterCount > 0 ? styles.toolTriggerActive : ''}`}
                    aria-haspopup="dialog"
                    aria-expanded={filterOpen}
                    aria-controls={filterOpen ? 'artisan-filter-popover' : undefined}
                    onClick={() => {
                      setSortOpen(false);
                      setFilterOpen(open => !open);
                    }}
                  >
                    <SlidersHorizontal size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Bộ lọc</span>
                    {activeFilterCount > 0 && <span className={styles.toolBadge}>{activeFilterCount}</span>}
                  </button>

                  {filterOpen && (
                    <div
                      id="artisan-filter-popover"
                      role="dialog"
                      aria-label="Lọc theo chuyên môn, kỹ thuật, thế hệ và tham quan"
                      className={styles.filterPopover}
                    >
                      <fieldset className={styles.filterFieldset}>
                        <legend>Chuyên môn</legend>
                        <div className={styles.filterChipList}>
                          {specialtyOptions.map(name => {
                            const selected = selectedSpecialties.includes(name);
                            return (
                              <button
                                key={name}
                                type="button"
                                className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                                aria-pressed={selected}
                                onClick={() => toggleSpecialty(name)}
                              >
                                <span>{name}</span>
                                <span className={styles.filterChipCount}>{specialtyCounts[name]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <fieldset className={styles.filterFieldset}>
                        <legend>Kỹ thuật chế tác</legend>
                        <div className={styles.filterChipList}>
                          {techniques.map(name => {
                            const selected = selectedTechniques.includes(name);
                            return (
                              <button
                                key={name}
                                type="button"
                                className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                                aria-pressed={selected}
                                onClick={() => toggleTechnique(name)}
                              >
                                <span>{name}</span>
                                <span className={styles.filterChipCount}>{techniqueCounts[name]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <fieldset className={styles.filterFieldset}>
                        <legend>Truyền thống làm nghề</legend>
                        <div className={styles.filterChipList}>
                          {generationOptions.map(name => {
                            const selected = selectedGenerations.includes(name);
                            return (
                              <button
                                key={name}
                                type="button"
                                className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                                aria-pressed={selected}
                                onClick={() => toggleGeneration(name)}
                              >
                                <span>{name}</span>
                                <span className={styles.filterChipCount}>{generationCounts[name]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <label className={styles.availabilityToggle}>
                        <input
                          type="checkbox"
                          checked={visitOnly}
                          onChange={event => setVisitOnly(event.currentTarget.checked)}
                        />
                        <span>Chỉ hiển thị xưởng đón khách tham quan</span>
                      </label>

                      <div className={styles.popoverFooter}>
                        {activeFilterCount > 0 && (
                          <button
                            type="button"
                            className={styles.popoverReset}
                            onClick={() => {
                              setSelectedSpecialties([]);
                              setSelectedTechniques([]);
                              setSelectedGenerations([]);
                              setVisitOnly(false);
                            }}
                          >
                            Đặt lại
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.popoverDone}
                          onClick={() => {
                            setFilterOpen(false);
                            filterTriggerRef.current?.focus({ preventScroll: true });
                          }}
                        >
                          {activeFilterCount > 0 ? `Xem ${filtered.length} hồ sơ` : 'Xong'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {(saved.length > 0 || savedOnly) && (
                  <button
                    type="button"
                    className={`${styles.savedChip} ${savedOnly ? styles.savedChipActive : ''}`}
                    aria-pressed={savedOnly}
                    onClick={() => {
                      setSavedOnly(previous => {
                        const next = !previous;
                        if (!next) {
                          clearQueryParam('yeu-thich');
                          clearQueryParam('da-luu');
                        }
                        return next;
                      });
                    }}
                  >
                    <Heart size={14} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
                    <span>Đã lưu</span>
                    <span className={styles.savedCount}>{saved.length}</span>
                  </button>
                )}

                <div className={styles.sortControl} ref={sortWrapRef}>
                  <button
                    ref={sortTriggerRef}
                    type="button"
                    className={styles.toolTrigger}
                    aria-label={`Sắp xếp: ${activeSortLabel}`}
                    aria-haspopup="listbox"
                    aria-expanded={sortOpen}
                    aria-controls={sortOpen ? 'artisan-sort-menu' : undefined}
                    onClick={() => {
                      setFilterOpen(false);
                      setSortOpen(open => !open);
                    }}
                  >
                    <ArrowUpDown size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{activeSortLabel}</span>
                    <ChevronDown className={styles.sortChevron} size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  {sortOpen && (
                    <ul
                      id="artisan-sort-menu"
                      role="listbox"
                      aria-label="Sắp xếp hồ sơ nghệ nhân"
                      className={styles.sortMenu}
                    >
                      {sortOptions.map(option => {
                        const selected = sort === option.value;
                        return (
                          <li key={option.value} role="none">
                            <button
                              type="button"
                              role="option"
                              aria-selected={selected}
                              className={styles.sortOption}
                              onClick={() => {
                                setSort(option.value);
                                setSortOpen(false);
                                sortTriggerRef.current?.focus({ preventScroll: true });
                              }}
                            >
                              <span>{option.label}</span>
                              {selected && <Check size={15} strokeWidth={2} aria-hidden="true" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className={styles.activeFilters} role="region" aria-label="Bộ lọc đang áp dụng">
                {selectedSpecialties.map(name => (
                  <button
                    key={name}
                    type="button"
                    className={styles.activeChip}
                    onClick={() => toggleSpecialty(name)}
                  >
                    <span>{name}</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                ))}
                {selectedTechniques.map(name => (
                  <button
                    key={name}
                    type="button"
                    className={styles.activeChip}
                    onClick={() => toggleTechnique(name)}
                  >
                    <span>Kỹ thuật: {name}</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                ))}
                {selectedGenerations.map(name => (
                  <button
                    key={name}
                    type="button"
                    className={styles.activeChip}
                    onClick={() => toggleGeneration(name)}
                  >
                    <span>{name}</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                ))}
                {visitOnly && (
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => setVisitOnly(false)}
                  >
                    <span>Đón khách tham quan</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                )}
                {savedOnly && (
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => {
                      setSavedOnly(false);
                      clearQueryParam('yeu-thich');
                      clearQueryParam('da-luu');
                    }}
                  >
                    <span>Hồ sơ đã lưu</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                )}
                {trimmedQuery !== '' && (
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => {
                      setQuery('');
                      clearQueryParam('q');
                    }}
                  >
                    <span>Từ khóa: “{trimmedQuery}”</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                )}
                <button type="button" className={styles.activeClearAll} onClick={clearFilters}>
                  Xóa tất cả
                </button>
              </div>
            )}
          </section>

          {filtered.length > 0 ? (
            <section aria-label="Danh sách nghệ nhân và xưởng gốm Bát Tràng">
              <div className={`${styles.grid} ${isEditorialDefault ? styles.gridEditorial : styles.gridUniform}`}>
                {filtered.map((profile, index) => (
                  <ArtisanCard
                    key={profile.id}
                    profile={profile}
                    index={index}
                    isLead={isEditorialDefault && index < 2}
                    isSaved={saved.includes(profile.id)}
                    photoIdx={cardPhotoIndices[profile.id] ?? 0}
                    onSetPhotoIdx={nextIdx => setCardPhotoIndex(profile.id, nextIdx)}
                    onStepPhoto={direction => stepCardPhoto(profile, direction)}
                    onOpenDetail={trigger => openDetail(profile, trigger)}
                    onToggleSaved={() => toggleSaved(profile.id)}
                  />
                ))}
              </div>
              <p className={styles.sampleNote}>
                Ảnh tư liệu chụp thực tế tại làng gốm Bát Tràng &amp; làng nghề Việt Nam (CC BY-SA). Thông tin tham quan mang tính minh họa.
              </p>
            </section>
          ) : (
            <div className={styles.emptyState}>
              <h2>{savedOnly && !saved.length ? 'Chưa có hồ sơ đã lưu' : 'Chưa tìm thấy hồ sơ phù hợp'}</h2>
              <p>
                {savedOnly && !saved.length
                  ? 'Chạm vào biểu tượng trái tim trên hồ sơ nghệ nhân hoặc xưởng gốm bạn quan tâm để lưu lại xem sau.'
                  : 'Thử thay đổi từ khóa, chọn chuyên môn khác hoặc xóa bộ lọc để xem toàn bộ danh bạ nghệ nhân.'}
              </p>
              <button type="button" className="home-button primary" onClick={clearFilters}>
                Xem tất cả hồ sơ
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          )}

          <section className={styles.bespokeBand} aria-labelledby="artisan-bespoke-heading" data-topbar-tone="dark">
            <div className={styles.bespokeMedia} aria-hidden="true">
              <img
                src="/media/artisans-real/bat-trang-banner-real.webp"
                alt=""
                className={styles.bespokeBg}
                loading="lazy"
              />
            </div>
            <div className={styles.bespokeContent}>
              <span className={`home-eyebrow ${styles.bespokeEyebrow}`}>Trải nghiệm &amp; đặt chế tác</span>
              <h2 id="artisan-bespoke-heading" className={styles.bespokeTitle}>
                Ghé thăm xưởng gốm Bát Tràng
              </h2>
              <p className={styles.bespokeCopy}>
                Trao đổi ý tưởng chế tác riêng với các hộ làm nghề hoặc tra cứu vị trí xưởng mở cửa tham quan trên bản đồ làng nghề.
              </p>
              <div className={styles.bespokeActions}>
                <button type="button" className="home-button cream" onClick={() => openQuote()} aria-haspopup="dialog">
                  Gửi yêu cầu báo giá
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <Link href="/ban-do/" className={styles.bespokeSecondaryLink}>
                  Mở bản đồ làng nghề
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className={`home-footer ${styles.footer}`}>
        <div className={`home-container footer-columns ${styles.footerColumns}`}>
          <Link href="/" className="home-footer-brand" aria-label="Bát Tràng — Làng Gốm — Trang chủ">
            <BrandIdentity />
          </Link>
          <div>
            <h3>Khám phá</h3>
            <Link href="/san-pham/">Sản phẩm</Link>
            <Link href="/nghe-nhan/" aria-current="page">Nghệ nhân</Link>
            <Link href="/ban-do/">Bản đồ làng nghề</Link>
          </div>
          <div>
            <h3>Làng nghề</h3>
            <Link href="/trien-lam/">Triển lãm</Link>
            <Link href="/cau-chuyen/">Câu chuyện làng gốm</Link>
            <Link href="/#quy-trinh">Quy trình chế tác</Link>
          </div>
          <div>
            <h3>Hỗ trợ</h3>
            <button type="button" onClick={() => openQuote()}>Yêu cầu báo giá</button>
            <button type="button" onClick={toggleSavedOnly}>
              Hồ sơ đã lưu{saved.length > 0 ? ` (${saved.length})` : ''}
            </button>
          </div>
        </div>
      </footer>

      {detail && (
        <Modal close={closeDetail} label={detail.name} className={styles.detailModal}>
          <div
            ref={detailMediaRef}
            className={styles.detailMedia}
            onPointerDown={handleDetailPointerDown}
            onPointerMove={handleDetailPointerMove}
            onPointerUp={handleDetailPointerEnd}
            onPointerCancel={handleDetailPointerEnd}
          >
            <div
              key={detail.id}
              className={`${styles.detailTrack} ${detailDragging ? styles.trackDragging : ''}`}
              style={{
                transform: `translate3d(calc(${-detailPhotoIndex * 100}% + ${detailDragOffset}px), 0, 0)`,
              }}
            >
              {detail.photos.map((photo, idx) => (
                <div key={photo.src} className={styles.detailSlide}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    draggable={false}
                    priority={idx === detailPhotoIndex}
                    sizes="(max-width: 759px) 92vw, 540px"
                    style={photo.position ? { objectPosition: photo.position } : undefined}
                  />
                </div>
              ))}
            </div>

            {detail.photos.length > 1 && (
              <div className={styles.detailThumbs} role="group" aria-label="Chuyển ảnh trong hồ sơ">
                {detail.photos.map((photo, idx) => {
                  const active = idx === detailPhotoIndex;
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      className={`${styles.detailThumbBtn} ${active ? styles.detailThumbBtnActive : ''}`}
                      aria-label={`Ảnh ${idx + 1}: ${photo.alt}`}
                      aria-pressed={active}
                      onClick={() => setDetailPhotoIndex(idx)}
                    >
                      <img
                        src={photo.src}
                        alt=""
                        className={styles.detailThumbImg}
                        loading="lazy"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {modalList.length > 1 && (
              <div className={styles.detailNav} role="group" aria-label="Chuyển giữa các hồ sơ nghệ nhân">
                <button
                  type="button"
                  className={styles.detailNavButton}
                  aria-label="Hồ sơ trước"
                  onClick={() => stepDetail(-1)}
                >
                  <ChevronLeft size={19} strokeWidth={1.8} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={styles.detailNavButton}
                  aria-label="Hồ sơ tiếp theo"
                  onClick={() => stepDetail(1)}
                >
                  <ChevronRight size={19} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className={styles.detailBody}>
            <div className={styles.detailTopMeta}>
              <span className={`home-eyebrow ${styles.detailEyebrow}`}>
                {detail.specialty} · {detail.product.technique}
              </span>
              {modalList.length > 0 && detailIndex >= 0 && (
                <span className={styles.detailCounter}>
                  {String(detailIndex + 1).padStart(2, '0')} / {String(modalList.length).padStart(2, '0')}
                </span>
              )}
            </div>
            <h2 className={styles.detailTitle}>{detail.name}</h2>
            <Link href="/ban-do/" className={styles.detailMakerLink}>
              <span>Làng gốm Bát Tràng · Xem bản đồ làng nghề</span>
              <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <p className={styles.detailDescription}>{detail.summary}</p>

            <dl className={styles.detailSpecs}>
              <div>
                <dt>Chuyên môn</dt>
                <dd>{detail.specialty}</dd>
              </div>
              <div>
                <dt>Kỹ thuật chủ đạo</dt>
                <dd>{detail.product.technique}</dd>
              </div>
              <div>
                <dt>Tham quan xưởng</dt>
                <dd>
                  <span className={styles.detailStatus}>
                    <span className={detail.visit ? styles.dotAvailable : styles.dotOrder} aria-hidden="true" />
                    {detail.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Truyền thống</dt>
                <dd>{detail.generations} thế hệ làm nghề</dd>
              </div>
            </dl>

            <Link href={`/san-pham/?tac-pham=${detail.id}`} className={styles.detailWorkCard}>
              <div className={styles.detailWorkThumb} aria-hidden="true">
                <img
                  src={(detail.photos[detail.photos.length - 1] ?? detail.photos[0]).src}
                  alt=""
                  className={styles.detailThumbImg}
                  loading="lazy"
                />
              </div>
              <div className={styles.detailWorkInfo}>
                <span className={styles.detailPriceLabel}>Tác phẩm tiêu biểu</span>
                <strong className={styles.detailWorkName}>{detail.product.name}</strong>
                <span className={styles.detailWorkPrice}>
                  {detail.product.price !== null ? formatPrice(detail.product.price) : 'Chế tác theo yêu cầu'}
                </span>
              </div>
              <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </Link>

            <div className={styles.detailActions}>
              <button
                type="button"
                className={`home-button primary ${styles.detailPrimaryAction}`}
                onClick={() => openQuote(detail.product)}
              >
                <FileText size={17} aria-hidden="true" />
                Yêu cầu báo giá
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`home-button outline ${styles.detailSaveAction}`}
                aria-pressed={saved.includes(detail.id)}
                onClick={() => toggleSaved(detail.id)}
              >
                <Heart size={17} fill={saved.includes(detail.id) ? 'currentColor' : 'none'} aria-hidden="true" />
                {saved.includes(detail.id) ? 'Đã lưu hồ sơ' : 'Lưu hồ sơ'}
              </button>
            </div>

            <p className={styles.detailNote}>
              Thông tin tham quan và số thế hệ làm nghề là dữ liệu minh họa.
            </p>
          </div>
        </Modal>
      )}

      {quoteOpen && <QuoteDialog product={quoteProduct} close={closeQuote} />}
    </div>
  );
}
