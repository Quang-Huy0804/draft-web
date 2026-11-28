'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
import { categories, formatPrice, products, techniques, type Product } from '@/lib/products';
import { matchesSearch } from '@/lib/search';
import styles from '@/app/san-pham/catalog.module.css';
import BrandIdentity from './brand-identity';
import CeramicImage from './ceramic-image';
import Modal from './modal';
import QuoteDialog from './quote-dialog';
import SiteHeader from './site-header';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: thấp đến cao' },
  { value: 'price-desc', label: 'Giá: cao đến thấp' },
  { value: 'name', label: 'Tên: A – Z' },
];

const favoritesStorageKey = 'vcraft-favorites';

const productCategories = categories.slice(1);

const categoryCounts: Record<string, number> = Object.fromEntries(
  productCategories.map(name => [
    name,
    products.filter(item => item.category === name).length,
  ]),
);

const techniqueCounts: Record<string, number> = Object.fromEntries(
  techniques.map(name => [
    name,
    products.filter(item => item.technique === name).length,
  ]),
);

function clearQueryParam(param: string) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(param)) return;
  url.searchParams.delete(param);
  window.history.replaceState(null, '', url);
}

export default function Catalog() {
  const searchParams = useSearchParams();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTechniques, setSelectedTechniques] = useState<string[]>([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>('newest');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [savedReady, setSavedReady] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const detailTriggerRef = useRef<HTMLButtonElement | null>(null);
  const filterWrapRef = useRef<HTMLDivElement>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const sortWrapRef = useRef<HTMLDivElement>(null);
  const sortTriggerRef = useRef<HTMLButtonElement>(null);

  const productParam = searchParams.get('tac-pham');
  const queryParam = searchParams.get('q');
  const wantsFavorites = searchParams.has('yeu-thich');
  const wantsSearch = searchParams.has('tim-kiem');
  const wantsQuote = searchParams.has('gio-hang');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(favoritesStorageKey) || '[]');
      if (Array.isArray(saved)) setFavorites(saved.filter(id => typeof id === 'number'));
    } catch {
      /* A new collection starts empty when storage is unavailable. */
    }
    setSavedReady(true);
  }, []);

  useEffect(() => {
    if (!savedReady) return;
    try {
      localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites));
    } catch {
      /* Browsing remains available without storage. */
    }
  }, [favorites, savedReady]);

  useEffect(() => {
    if (!productParam) return;
    const matched = products.find(item => item.id === Number(productParam));
    if (matched) setDetail(matched);
  }, [productParam]);

  useEffect(() => {
    if (wantsFavorites) setFavoritesOnly(true);
  }, [wantsFavorites]);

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
    const result = products.filter(product => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) return false;
      if (selectedTechniques.length > 0 && !selectedTechniques.includes(product.technique)) return false;
      if (availableOnly && !product.available) return false;
      if (favoritesOnly && !favorites.includes(product.id)) return false;
      return matchesSearch(query, product.name, product.maker, product.category, product.technique);
    });

    if (sort === 'price-asc') result.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === 'price-desc') result.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    return result;
  }, [selectedCategories, selectedTechniques, availableOnly, query, sort, favoritesOnly, favorites]);

  const modalList = useMemo(() => {
    if (!detail) return [];
    return filtered.some(item => item.id === detail.id) ? filtered : products;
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
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIndex = (detailIndex + 1) % modalList.length;
        setDetail(modalList[nextIndex]);
      }
    }

    window.addEventListener('keydown', onModalKeyDown);
    return () => window.removeEventListener('keydown', onModalKeyDown);
  }, [detail, detailIndex, modalList]);

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedTechniques.length > 0 ||
    availableOnly ||
    query.trim() !== '' ||
    favoritesOnly;

  const activeFilterCount = selectedCategories.length + selectedTechniques.length + (availableOnly ? 1 : 0);
  const isEditorialDefault = !hasActiveFilters && sort === 'newest' && filtered.length >= 5;

  function toggleFavorite(id: number) {
    setFavorites(previous => (previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]));
  }

  function toggleCategory(name: string) {
    setSelectedCategories(previous =>
      previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name],
    );
  }

  function toggleTechnique(name: string) {
    setSelectedTechniques(previous =>
      previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name],
    );
  }

  function toggleFavoritesOnly() {
    setFavoritesOnly(previous => {
      const next = !previous;
      if (!next) clearQueryParam('yeu-thich');
      return next;
    });
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  function clearFilters() {
    setSelectedCategories([]);
    setSelectedTechniques([]);
    setAvailableOnly(false);
    setQuery('');
    setFavoritesOnly(false);
    clearQueryParam('yeu-thich');
    clearQueryParam('tim-kiem');
    clearQueryParam('q');
  }

  function stepDetail(direction: number) {
    if (!detail || modalList.length < 2) return;
    const nextIndex = (detailIndex + direction + modalList.length) % modalList.length;
    setDetail(modalList[nextIndex]);
  }

  function openDetail(product: Product, trigger?: HTMLButtonElement | null) {
    detailTriggerRef.current = trigger ?? null;
    setDetail(product);
  }

  function closeDetail() {
    const trigger = detailTriggerRef.current;
    setDetail(null);
    clearQueryParam('tac-pham');
    if (trigger?.isConnected) {
      requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }

  function openQuote(product: Product | null = null) {
    setQuoteProduct(product);
    setDetail(null);
    clearQueryParam('tac-pham');
    setQuoteOpen(true);
  }

  function closeQuote() {
    setQuoteOpen(false);
    clearQueryParam('gio-hang');
  }

  const trimmedQuery = query.trim();

  const countText = favoritesOnly
    ? `Đã lưu · ${filtered.length} tác phẩm`
    : filtered.length === products.length
      ? `${products.length} tác phẩm`
      : `${filtered.length} / ${products.length} tác phẩm`;

  const activeSortLabel = sortOptions.find(option => option.value === sort)?.label ?? sortOptions[0].label;

  return (
    <div className={`home-page ${styles.page}`}>
      <SiteHeader
        active="products"
        onQuote={() => openQuote()}
        favoritesCount={favorites.length}
      />

      <main id="catalog" className={styles.main}>
        <div className="home-container">
          <header className={styles.masthead}>
            <h1 className={styles.heading}>Sản phẩm làng nghề</h1>
          </header>

          <section className={styles.controlsBar} aria-label="Tìm kiếm và bộ lọc sản phẩm">
            <div className={styles.utilityRow}>
              <div className={styles.searchField}>
                <label className={styles.srOnly} htmlFor="catalog-search">
                  Tìm sản phẩm, chất men hoặc xưởng gốm
                </label>
                <Search className={styles.searchIcon} size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="catalog-search"
                  type="search"
                  className={styles.searchInput}
                  placeholder="Tìm sản phẩm, chất men, xưởng…"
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
                    aria-controls={filterOpen ? 'catalog-filter-popover' : undefined}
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
                      id="catalog-filter-popover"
                      role="dialog"
                      aria-label="Lọc theo danh mục, kỹ thuật và tình trạng"
                      className={styles.filterPopover}
                    >
                      <fieldset className={styles.filterFieldset}>
                        <legend>Danh mục</legend>
                        <div className={styles.filterChipList}>
                          {productCategories.map(name => {
                            const selected = selectedCategories.includes(name);
                            return (
                              <button
                                key={name}
                                type="button"
                                className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                                aria-pressed={selected}
                                onClick={() => toggleCategory(name)}
                              >
                                <span>{name}</span>
                                <span className={styles.filterChipCount}>{categoryCounts[name]}</span>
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

                      <label className={styles.availabilityToggle}>
                        <input
                          type="checkbox"
                          checked={availableOnly}
                          onChange={event => setAvailableOnly(event.currentTarget.checked)}
                        />
                        <span>Chỉ hiển thị tác phẩm có sẵn</span>
                      </label>

                      <div className={styles.popoverFooter}>
                        {activeFilterCount > 0 && (
                          <button
                            type="button"
                            className={styles.popoverReset}
                            onClick={() => {
                              setSelectedCategories([]);
                              setSelectedTechniques([]);
                              setAvailableOnly(false);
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
                          {activeFilterCount > 0 ? `Xem ${filtered.length} tác phẩm` : 'Xong'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {(favorites.length > 0 || favoritesOnly) && (
                  <button
                    type="button"
                    className={`${styles.savedChip} ${favoritesOnly ? styles.savedChipActive : ''}`}
                    aria-pressed={favoritesOnly}
                    onClick={() => {
                      setFavoritesOnly(previous => {
                        const next = !previous;
                        if (!next) clearQueryParam('yeu-thich');
                        return next;
                      });
                    }}
                  >
                    <Heart size={14} fill={favoritesOnly ? 'currentColor' : 'none'} aria-hidden="true" />
                    <span>Đã lưu</span>
                    <span className={styles.savedCount}>{favorites.length}</span>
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
                    aria-controls={sortOpen ? 'catalog-sort-menu' : undefined}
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
                      id="catalog-sort-menu"
                      role="listbox"
                      aria-label="Sắp xếp sản phẩm"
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
                {selectedCategories.map(name => (
                  <button
                    key={name}
                    type="button"
                    className={styles.activeChip}
                    onClick={() => toggleCategory(name)}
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
                {availableOnly && (
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => setAvailableOnly(false)}
                  >
                    <span>Có sẵn tại xưởng</span>
                    <X size={13} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                )}
                {favoritesOnly && (
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => {
                      setFavoritesOnly(false);
                      clearQueryParam('yeu-thich');
                    }}
                  >
                    <span>Đã lưu yêu thích</span>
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
            <section aria-label="Danh sách sản phẩm gốm Bát Tràng">
              <div className={`${styles.grid} ${isEditorialDefault ? styles.gridEditorial : styles.gridUniform}`}>
                {filtered.map((product, index) => {
                  const isLead = isEditorialDefault && index < 2;
                  const isFavorite = favorites.includes(product.id);
                  return (
                    <article key={product.id} className={`${styles.card} ${isLead ? styles.cardLead : ''}`}>
                      <div className={styles.cardMedia}>
                        <CeramicImage product={product} className={styles.cardImage} priority={index < 4} />
                        {!product.available && (
                          <span className={styles.orderBadge}>Chế tác theo yêu cầu</span>
                        )}
                        <span className={styles.quickCue} aria-hidden="true">
                          Xem chi tiết
                          <ArrowUpRight size={13} strokeWidth={1.9} />
                        </span>
                      </div>

                      <div className={styles.cardBody}>
                        <div className={styles.cardMeta}>
                          <span>{product.technique}</span>
                          <span className={styles.metaDot} aria-hidden="true" />
                          <span>{product.category}</span>
                        </div>
                        <h2 className={styles.cardHeading}>
                          <button
                            type="button"
                            className={styles.cardTrigger}
                            aria-haspopup="dialog"
                            onClick={event => openDetail(product, event.currentTarget)}
                          >
                            {product.name}
                          </button>
                        </h2>
                        {isLead && <p className={styles.cardExcerpt}>{product.description}</p>}
                        <div className={styles.cardFooter}>
                          <p className={styles.cardMaker}>{product.maker}</p>
                          {product.price !== null ? (
                            <strong className={styles.cardPrice}>{formatPrice(product.price)}</strong>
                          ) : (
                            <button
                              type="button"
                              className={styles.quoteLink}
                              aria-haspopup="dialog"
                              onClick={event => {
                                event.stopPropagation();
                                openQuote(product);
                              }}
                            >
                              Liên hệ báo giá
                              <ArrowUpRight size={12} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className={styles.cardFavorite}
                        aria-label={isFavorite ? `Bỏ lưu ${product.name}` : `Lưu yêu thích ${product.name}`}
                        aria-pressed={isFavorite}
                        onClick={event => {
                          event.stopPropagation();
                          toggleFavorite(product.id);
                        }}
                      >
                        <Heart size={17} strokeWidth={1.75} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className={styles.emptyState}>
              <h2>{favoritesOnly && !favorites.length ? 'Chưa có sản phẩm yêu thích' : 'Chưa tìm thấy sản phẩm phù hợp'}</h2>
              <p>
                {favoritesOnly && !favorites.length
                  ? 'Chạm vào biểu tượng trái tim trên tác phẩm bạn quan tâm để lưu lại xem sau.'
                  : 'Thử thay đổi từ khóa, chọn danh mục khác hoặc xóa bộ lọc để xem toàn bộ tác phẩm.'}
              </p>
              <button type="button" className="home-button primary" onClick={clearFilters}>
                Xem tất cả sản phẩm
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          )}

          <section className={styles.bespokeBand} aria-labelledby="catalog-bespoke-heading" data-topbar-tone="dark">
            <div className={styles.bespokeMedia} aria-hidden="true">
              <img
                src="/media/bat-trang-custom-pottery.webp"
                alt=""
                className={styles.bespokeBg}
                loading="lazy"
              />
            </div>
            <div className={styles.bespokeContent}>
              <span className={`home-eyebrow ${styles.bespokeEyebrow}`}>Chế tác theo yêu cầu</span>
              <h2 id="catalog-bespoke-heading" className={styles.bespokeTitle}>
                Đặt tác phẩm mang dấu ấn riêng
              </h2>
              <p className={styles.bespokeCopy}>
                Quà tặng doanh nghiệp, bộ gốm đồng bộ hay dáng bình theo không gian sống — trao đổi ý tưởng để các xưởng Bát Tràng đề xuất phác thảo và báo giá phù hợp.
              </p>
              <div className={styles.bespokeActions}>
                <button type="button" className="home-button cream" onClick={() => openQuote()} aria-haspopup="dialog">
                  Gửi yêu cầu báo giá
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <Link href="/trien-lam/" className={styles.bespokeSecondaryLink}>
                  Khám phá triển lãm 3D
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
            <Link href="/san-pham/" aria-current="page">Sản phẩm</Link>
            <Link href="/nghe-nhan/">Nghệ nhân</Link>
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
            <button type="button" onClick={toggleFavoritesOnly}>
              Sản phẩm đã lưu{favorites.length > 0 ? ` (${favorites.length})` : ''}
            </button>
          </div>
        </div>
      </footer>

      {detail && (
        <Modal close={closeDetail} label={detail.name} className={styles.detailModal}>
          <div className={styles.detailMedia}>
            <CeramicImage product={detail} className={styles.detailImage} priority />
            {modalList.length > 0 && detailIndex >= 0 && (
              <span className={styles.detailCounter}>
                {String(detailIndex + 1).padStart(2, '0')} / {String(modalList.length).padStart(2, '0')}
              </span>
            )}
            {modalList.length > 1 && (
              <div className={styles.detailNav} role="group" aria-label="Chuyển giữa các tác phẩm">
                <button
                  type="button"
                  className={styles.detailNavButton}
                  aria-label="Tác phẩm trước"
                  onClick={() => stepDetail(-1)}
                >
                  <ChevronLeft size={19} strokeWidth={1.8} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={styles.detailNavButton}
                  aria-label="Tác phẩm tiếp theo"
                  onClick={() => stepDetail(1)}
                >
                  <ChevronRight size={19} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className={styles.detailBody}>
            <span className={`home-eyebrow ${styles.detailEyebrow}`}>
              {detail.category} · {detail.technique}
            </span>
            <h2 className={styles.detailTitle}>{detail.name}</h2>
            <Link href={`/nghe-nhan/?ho-so=${detail.id}`} className={styles.detailMakerLink}>
              <span>{detail.maker}</span>
              <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <p className={styles.detailDescription}>{detail.description}</p>

            <dl className={styles.detailSpecs}>
              <div>
                <dt>Kỹ thuật chế tác</dt>
                <dd>{detail.technique}</dd>
              </div>
              <div>
                <dt>Danh mục</dt>
                <dd>{detail.category}</dd>
              </div>
              <div>
                <dt>Tình trạng</dt>
                <dd>
                  <span className={styles.detailStatus}>
                    <span className={detail.available ? styles.dotAvailable : styles.dotOrder} aria-hidden="true" />
                    {detail.available ? 'Có sẵn tại xưởng' : 'Chế tác theo yêu cầu'}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Xuất xứ</dt>
                <dd>Làng gốm Bát Tràng</dd>
              </div>
            </dl>

            <div className={styles.detailPriceBlock}>
              <span className={styles.detailPriceLabel}>
                {detail.price === null ? 'Đặt chế tác' : 'Giá tham khảo'}
              </span>
              <div className={styles.detailPrice}>
                {detail.price === null ? 'Liên hệ báo giá' : formatPrice(detail.price)}
              </div>
            </div>

            <div className={styles.detailActions}>
              <button
                type="button"
                className={`home-button primary ${styles.detailPrimaryAction}`}
                onClick={() => openQuote(detail)}
              >
                <FileText size={17} aria-hidden="true" />
                Yêu cầu báo giá
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`home-button outline ${styles.detailSaveAction}`}
                aria-pressed={favorites.includes(detail.id)}
                onClick={() => toggleFavorite(detail.id)}
              >
                <Heart size={17} fill={favorites.includes(detail.id) ? 'currentColor' : 'none'} aria-hidden="true" />
                {favorites.includes(detail.id) ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}
              </button>
            </div>

            <p className={styles.detailNote}>
              Tác phẩm thủ công có thể có khác biệt nhỏ về sắc men và đường nét.
            </p>
          </div>
        </Modal>
      )}

      {quoteOpen && <QuoteDialog product={quoteProduct} close={closeQuote} />}
    </div>
  );
}
