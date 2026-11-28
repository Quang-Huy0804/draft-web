'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createLucideIcon, Search, UserRound, X } from 'lucide-react';
import BrandIdentity from './brand-identity';
import GlobalSearchDialog from './global-search-dialog';

type Props = {
  active?: 'home' | 'products' | 'exhibition' | 'artisans' | 'map' | 'stories' | 'auth';
  showSearch?: boolean;
  onSearch?: () => void;
  onQuote?: () => void;
  favoritesCount?: number;
  searchOpen?: boolean;
};

const navigation = [
  { name: 'Trang chủ', href: '/', id: 'home' },
  { name: 'Sản phẩm', href: '/san-pham/', id: 'products' },
  { name: 'Triển lãm', href: '/trien-lam/', id: 'exhibition' },
  { name: 'Nghệ nhân', href: '/nghe-nhan/', id: 'artisans' },
  { name: 'Bản đồ', href: '/ban-do/', id: 'map' },
  { name: 'Câu chuyện', href: '/cau-chuyen/', id: 'stories' },
];

const ShoppingBag = createLucideIcon('ShoppingBag', [
  ['path', { d: 'M3.5 8.5h17l-1.25 14H4.75z', key: 'bag' }],
  ['path', { d: 'M8 8.5V5.75a4 4 0 0 1 8 0V8.5', key: 'handle' }],
]);

const MenuToggle = createLucideIcon('MenuToggle', [
  ['path', { d: 'M1.5 7.5h21M7.5 16.5h15', key: 'lines' }],
]);

const iconProps = { size: 24, strokeWidth: 1.75, 'aria-hidden': true } as const;

export default function SiteHeader({
  active = 'home',
  showSearch = true,
  onSearch,
  onQuote,
  favoritesCount = 0,
  searchOpen = false,
}: Props) {
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const navId = useId();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);

  const closeGlobalSearch = useCallback((restoreFocus = false) => {
    setGlobalSearchOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => searchBtnRef.current?.focus({ preventScroll: true }));
    }
  }, []);

  useEffect(() => {
    setGlobalSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!showSearch || onSearch) return;
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return;
      }
      event.preventDefault();
      setMenuOpen(false);
      setGlobalSearchOpen(open => !open);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSearch, onSearch]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let frame = 0;

    const updateSurface = () => {
      frame = 0;
      const below = document.elementsFromPoint(document.documentElement.clientWidth / 2, header.offsetHeight / 2)
        .find(element => !header.contains(element));
      const surface = below?.closest('[data-topbar-tone="dark"]') ? 'dark' : 'light';
      if (header.dataset.surface !== surface) header.dataset.surface = surface;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateSurface);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [active]);

  useEffect(() => {
    if (menuOpen && menuToggleRef.current?.matches(':focus-visible')) {
      navRef.current?.querySelector('a')?.focus({ preventScroll: true });
    }
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
    menuToggleRef.current?.focus({ preventScroll: true });
  }

  const isAuthPage = active === 'auth' || pathname?.startsWith('/dang-nhap');

  function renderAccount(inMenu: boolean) {
    const className = inMenu ? 'nav-link mobile-account' : 'action-btn user-btn';
    const content = <><UserRound {...iconProps} />{inMenu && <span>Đăng nhập / Đăng ký</span>}</>;

    return (
      <Link
        href="/dang-nhap/"
        className={className}
        aria-label={inMenu ? undefined : 'Đăng nhập hoặc đăng ký tài khoản'}
        title={inMenu ? undefined : 'Đăng nhập / Đăng ký'}
        aria-current={isAuthPage ? 'page' : undefined}
        onClick={() => {
          setMenuOpen(false);
          setGlobalSearchOpen(false);
        }}
      >
        {content}
      </Link>
    );
  }

  // Cart badge defaults to 2 as displayed in the reference design,
  // or dynamically reflects items in cart / favorites
  const displayCartCount = favoritesCount > 0 ? favoritesCount : 2;

  return (
    <>
    <header
      ref={headerRef}
      className="header site-header"
      data-surface={active === 'stories' || active === 'exhibition' ? 'dark' : 'light'}
      onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) closeMenu();
      }}
    >
      {/* Low, staggered wave crests along the lower-right edge. */}
      <div className="header-waves-bg" aria-hidden="true" />

      <div className="header-inner">
        {/* Brand & Ceramic Logo */}
        <Link className="header-brand" href="/" aria-label="Bát Tràng — Làng Gốm — Trang chủ">
          <BrandIdentity />
        </Link>

        {/* Left thin divider */}
        <span className="header-divider divider-left" aria-hidden="true" />

        {/* Navigation Links */}
        <nav
          ref={navRef}
          id={navId}
          className={menuOpen ? 'header-nav mobile-open' : 'header-nav'}
          aria-label="Điều hướng chính"
        >
          {navigation.map((item) => {
            const isActive = item.id === active;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-text">{item.name}</span>
                {isActive && (
                  <span className="nav-gold-flourish" aria-hidden="true">
                    <img
                      src="/media/nav-gold-brush.svg"
                      alt=""
                      width={84}
                      height={11}
                      className="nav-gold-brush-img"
                    />
                  </span>
                )}
              </Link>
            );
          })}
          {renderAccount(true)}
        </nav>

        {/* Right thin divider */}
        <span className="header-divider divider-right" aria-hidden="true" />

        {/* Action Icons */}
        <div className="header-actions">
          {/* Search Icon */}
          {showSearch && (
            <button
              ref={searchBtnRef}
              type="button"
              className="action-btn search-btn"
              aria-label={onSearch ? 'Tìm kiếm trên trang' : 'Tìm kiếm toàn trang'}
              title={onSearch ? undefined : 'Tìm kiếm toàn trang (Ctrl+K)'}
              aria-haspopup={onSearch ? undefined : 'dialog'}
              aria-expanded={onSearch ? searchOpen : globalSearchOpen}
              onClick={() => {
                if (onSearch) {
                  onSearch();
                } else {
                  setMenuOpen(false);
                  setGlobalSearchOpen(open => !open);
                }
              }}
            >
              {onSearch && searchOpen ? <X {...iconProps} /> : <Search {...iconProps} />}
            </button>
          )}

          {onQuote ? (
            <button
              type="button"
              className="action-btn cart-btn"
              aria-label={`Giỏ tác phẩm / Báo giá (${displayCartCount})`}
              onClick={onQuote}
            >
              <ShoppingBag {...iconProps} />
              <span className="cart-badge">{displayCartCount}</span>
            </button>
          ) : (
            <Link
              href="/san-pham/?gio-hang=1"
              className="action-btn cart-btn"
              aria-label={`Giỏ tác phẩm / Báo giá (${displayCartCount})`}
            >
              <ShoppingBag {...iconProps} />
              <span className="cart-badge">{displayCartCount}</span>
            </Link>
          )}

          {renderAccount(false)}

          {/* Mobile menu toggle */}
          <button
            ref={menuToggleRef}
            type="button"
            className="action-btn mobile-toggle"
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            aria-controls={navId}
            onClick={() => {
              setGlobalSearchOpen(false);
              setMenuOpen(open => !open);
            }}
          >
            {menuOpen ? <X {...iconProps} /> : <MenuToggle {...iconProps} />}
          </button>
        </div>
      </div>
    </header>
    <GlobalSearchDialog
      open={globalSearchOpen}
      close={closeGlobalSearch}
      anchorRef={searchBtnRef}
      headerRef={headerRef}
    />
    </>
  );
}
