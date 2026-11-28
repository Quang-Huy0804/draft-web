'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { museumName } from '@/lib/exhibition';
import { formatPrice } from '@/lib/products';
import { searchArtisans, searchExhibits, searchProducts } from '@/lib/search';
import styles from './global-search-dialog.module.css';

type Scope = 'all' | 'products' | 'artisans' | 'exhibits';
type AnimPhase = 'entering' | 'open' | 'closing';

type Props = {
  open: boolean;
  close: (restoreFocus?: boolean) => void;
  anchorRef: RefObject<HTMLButtonElement | null>;
  headerRef: RefObject<HTMLElement | null>;
};

type AnchorMetrics = {
  top: number;
  topbarLeft: number;
  topbarBottom: number;
  left: number;
  width: number;
  originX: number;
  originY: number;
};

type ResultEntry = {
  key: string;
  href: string;
  title: string;
  meta: string;
  thumb: string;
  trailing?: string;
};

const quickKeywords = ['Men lam', 'Bình hoa', 'Ấm chén', 'Đắp nổi'];

export default function GlobalSearchDialog({ open, close, anchorRef, headerRef }: Props) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(false);
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<AnimPhase>('entering');
  const [metrics, setMetrics] = useState<AnchorMetrics>({
    top: 74,
    topbarLeft: 0,
    topbarBottom: 68,
    left: 860,
    width: 560,
    originX: 480,
    originY: -36,
  });

  const measureAnchor = useCallback((): AnchorMetrics => {
    const vw = document.documentElement.clientWidth;
    const edgePad = vw <= 640 ? 8 : 16;
    const width = Math.min(560, vw - edgePad * 2);
    const anchorRect = anchorRef.current?.getBoundingClientRect();
    const headerRect = headerRef.current?.getBoundingClientRect();
    const topbarLeft = Math.round(headerRect ? headerRect.left : 0);
    const topbarBottom = Math.round(headerRect ? headerRect.bottom : 68);
    const top = topbarBottom + 6;
    const anchorRight = anchorRect ? anchorRect.right : vw - edgePad;
    const anchorCenterX = anchorRect ? anchorRect.left + anchorRect.width / 2 : vw - edgePad - 20;
    const anchorCenterY = anchorRect ? anchorRect.top + anchorRect.height / 2 : topbarBottom / 2;
    const desiredLeft = anchorRight + 24 - width;
    const left = Math.round(Math.max(edgePad, Math.min(vw - edgePad - width, desiredLeft)));
    const originX = Math.round(Math.max(24, Math.min(width - 16, anchorCenterX - left)));
    const originY = Math.round(anchorCenterY - top);
    return { top, topbarLeft, topbarBottom, left, width, originX, originY };
  }, [anchorRef, headerRef]);

  useEffect(() => {
    if (open) {
      setMetrics(measureAnchor());
      mountedRef.current = true;
      setMounted(true);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setPhase('open');
        const raf = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
        return () => cancelAnimationFrame(raf);
      }

      setPhase('entering');
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setPhase('open');
          inputRef.current?.focus({ preventScroll: true });
        });
      });

      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    if (!mountedRef.current) return;

    const resetAndUnmount = () => {
      mountedRef.current = false;
      setMounted(false);
      setQuery('');
      setScope('all');
      setActiveIndex(-1);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resetAndUnmount();
      return;
    }

    setPhase('closing');
    const timer = window.setTimeout(resetAndUnmount, 200);
    return () => window.clearTimeout(timer);
  }, [open, measureAnchor]);

  useEffect(() => {
    if (!mounted) return;
    const update = () => setMetrics(measureAnchor());
    window.addEventListener('resize', update);
    const header = headerRef.current;
    const observer = header && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (header && observer) observer.observe(header);
    return () => {
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, [mounted, measureAnchor, headerRef]);

  useEffect(() => {
    if (!open) return;

    function onDocumentKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      close(false);
    }

    document.addEventListener('keydown', onDocumentKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onDocumentKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, close, anchorRef]);

  const trimmed = query.trim();

  const matchedProducts = useMemo(() => (trimmed ? searchProducts(trimmed) : []), [trimmed]);
  const matchedArtisans = useMemo(() => (trimmed ? searchArtisans(trimmed) : []), [trimmed]);
  const matchedExhibits = useMemo(() => (trimmed ? searchExhibits(trimmed) : []), [trimmed]);

  const sections = useMemo(() => {
    if (!trimmed) return [];

    const limit = scope === 'all' ? 4 : 12;
    const list: { id: Exclude<Scope, 'all'>; title: string; moreHref?: string; items: ResultEntry[] }[] = [];

    if ((scope === 'all' || scope === 'products') && matchedProducts.length > 0) {
      list.push({
        id: 'products',
        title: 'Sản phẩm',
        moreHref: `/san-pham/?q=${encodeURIComponent(trimmed)}`,
        items: matchedProducts.slice(0, limit).map(product => ({
          key: `product-${product.id}`,
          href: `/san-pham/?tac-pham=${product.id}`,
          title: product.name,
          meta: product.maker,
          thumb: product.image,
          trailing: product.price === null ? 'Báo giá' : formatPrice(product.price),
        })),
      });
    }

    if ((scope === 'all' || scope === 'artisans') && matchedArtisans.length > 0) {
      list.push({
        id: 'artisans',
        title: 'Nghệ nhân & Hộ gia đình',
        moreHref: `/nghe-nhan/?q=${encodeURIComponent(trimmed)}`,
        items: matchedArtisans.slice(0, limit).map(artisan => {
          const photo = artisan.photos.find((item): item is { src: string; alt: string } => 'src' in item);
          return {
            key: `artisan-${artisan.id}`,
            href: `/nghe-nhan/?ho-so=${artisan.id}`,
            title: artisan.name,
            meta: `${artisan.product.technique} · ${artisan.status}`,
            thumb: photo ? photo.src : artisan.product.image,
          };
        }),
      });
    }

    if ((scope === 'all' || scope === 'exhibits') && matchedExhibits.length > 0) {
      list.push({
        id: 'exhibits',
        title: 'Triển lãm Bát Tràng',
        moreHref: '/trien-lam/',
        items: matchedExhibits.slice(0, limit).map(exhibit => ({
          key: `exhibit-${exhibit.slug}`,
          href: `/trien-lam/?hien-vat=${encodeURIComponent(exhibit.slug)}`,
          title: exhibit.title,
          meta: `${exhibit.technique} · ${museumName}`,
          thumb: exhibit.thumbnail,
        })),
      });
    }

    return list;
  }, [trimmed, scope, matchedProducts, matchedArtisans, matchedExhibits]);

  const flatItems = useMemo(() => sections.flatMap(section => section.items), [sections]);

  useEffect(() => {
    setActiveIndex(flatItems.length > 0 ? 0 : -1);
  }, [flatItems.length, trimmed, scope]);

  function navigateTo(href: string) {
    close(false);
    router.push(href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!flatItems.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(prev => (prev + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(prev => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === 'Enter' && document.activeElement === inputRef.current) {
      const target = flatItems[activeIndex] ?? flatItems[0];
      if (target) {
        event.preventDefault();
        navigateTo(target.href);
      }
    }
  }

  const totalMatches = matchedProducts.length + matchedArtisans.length + matchedExhibits.length;

  const scopeItems: { id: Scope; label: string; count?: number }[] = [
    { id: 'all', label: 'Tất cả', count: trimmed ? totalMatches : undefined },
    { id: 'products', label: 'Sản phẩm', count: trimmed ? matchedProducts.length : undefined },
    { id: 'artisans', label: 'Nghệ nhân', count: trimmed ? matchedArtisans.length : undefined },
    { id: 'exhibits', label: 'Triển lãm', count: trimmed ? matchedExhibits.length : undefined },
  ];

  if (!mounted || typeof document === 'undefined') return null;

  let runningIndex = 0;

  return createPortal(
    <>
      <div
        className={styles.backdrop}
        data-state={phase}
        style={
          {
            '--search-topbar-left': `${metrics.topbarLeft}px`,
            '--search-topbar-bottom': `${metrics.topbarBottom}px`,
          } as CSSProperties
        }
        aria-hidden="true"
        onClick={() => close(false)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label="Tìm kiếm toàn trang vCraft"
        className={styles.panel}
        data-state={phase}
        style={
          {
            '--search-top': `${metrics.top}px`,
            '--search-left': `${metrics.left}px`,
            '--search-width': `${metrics.width}px`,
            '--search-origin-x': `${metrics.originX}px`,
            '--search-origin-y': `${metrics.originY}px`,
          } as CSSProperties
        }
        onKeyDown={handleKeyDown}
      >
      <div className={styles.header}>
        <label htmlFor={inputId} className={styles.srOnly}>
          Tìm sản phẩm, nghệ nhân hoặc hiện vật triển lãm
        </label>
        <Search className={styles.searchIcon} size={19} strokeWidth={1.75} aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className={styles.input}
          placeholder="Tìm sản phẩm, nghệ nhân…"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        {query && (
          <button
            type="button"
            className={styles.iconAction}
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            <X size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className={`${styles.iconAction} ${styles.closeAction}`}
          aria-label="Đóng tìm kiếm"
          onClick={() => close(true)}
        >
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.scopes} role="tablist" aria-label="Phạm vi tìm kiếm">
        {scopeItems.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={scope === item.id}
            className={styles.scopePill}
            onClick={() => setScope(item.id)}
          >
            <span>{item.label}</span>
            {item.count !== undefined && <span className={styles.scopeCount}>{item.count}</span>}
          </button>
        ))}
      </div>

      <div className={styles.body}>
        {!trimmed ? (
          <section className={styles.section} aria-label="Gợi ý tìm nhanh">
            <h2 className={styles.sectionTitle}>Gợi ý tìm nhanh</h2>
            <div className={styles.chips} style={{ marginTop: '0.5rem' }}>
              {quickKeywords.map(keyword => (
                <button
                  key={keyword}
                  type="button"
                  className={styles.chip}
                  onClick={() => {
                    setQuery(keyword);
                    inputRef.current?.focus();
                  }}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </section>
        ) : sections.length > 0 ? (
          sections.map(section => (
            <section key={section.id} className={styles.section} aria-label={section.title}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{section.title}</h2>
                {section.moreHref && (
                  <Link href={section.moreHref} className={styles.sectionMore} onClick={() => close(false)}>
                    Xem tất cả
                    <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className={styles.resultList} role="list">
                {section.items.map(item => {
                  const itemIndex = runningIndex++;
                  const isActive = itemIndex === activeIndex;
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        className={`${styles.resultItem} ${isActive ? styles.resultItemActive : ''}`}
                        onMouseEnter={() => setActiveIndex(itemIndex)}
                        onClick={() => close(false)}
                      >
                        <span className={styles.thumb}>
                          <img src={item.thumb} alt="" loading="lazy" />
                        </span>
                        <span className={styles.resultCopy}>
                          <span className={styles.resultTitle}>{item.title}</span>
                          <span className={styles.resultMeta}>{item.meta}</span>
                        </span>
                        {item.trailing ? (
                          <span className={styles.resultTrailing}>{item.trailing}</span>
                        ) : (
                          <ArrowUpRight className={styles.resultTrailing} size={16} strokeWidth={1.7} aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        ) : (
          <div className={styles.empty}>
            <p>Không tìm thấy nội dung phù hợp với “{trimmed}”.</p>
            <button
              type="button"
              className={styles.chip}
              onClick={() => {
                setQuery('');
                setScope('all');
                inputRef.current?.focus();
              }}
            >
              Xóa từ khóa tìm kiếm
            </button>
          </div>
        )}
      </div>
      </div>
    </>,
    document.body,
  );
}
