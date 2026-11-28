'use client';

import 'leaflet/dist/leaflet.css';
import type { LatLng, LatLngLiteral, Map as LeafletMap } from 'leaflet';
import { Amphora, ArrowRight, Layers3, LocateFixed, MessageCircle, Navigation, Search, Star, UserRound, UsersRound, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { artisanDirectory, type ArtisanProfile } from '@/lib/artisan-directory';
import { matchesSearch } from '@/lib/search';
import { reviewStars, sampleWorkshopLocations, sampleWorkshopReviews, villageBoundary, villageMapBounds } from '@/lib/village-map-data';
import { enableVillageMapWheelZoom } from '@/lib/village-map-wheel-zoom';
import { createVillageMapArtwork } from '@/lib/village-map-artwork';
import Modal from './modal';
import styles from './village-map.module.css';

type WorkshopLocation = (typeof sampleWorkshopLocations)[number]['position'];
type MapProfile = { artisan: ArtisanProfile; position: WorkshopLocation };

type ProfilePanel = {
  open: boolean;
  profile: MapProfile | null;
  previous: MapProfile | null;
};

const workshopTabs = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'reviews', label: 'Bài đánh giá' },
] as const;

const reviewScoreFormat = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const villageDetailZoom = 14;
const villageDefaultMaxZoom = 16.65;

function WorkshopReviews({ artisanId }: { artisanId: number }) {
  const reviews = sampleWorkshopReviews[artisanId];
  const total = reviews ? reviewStars.reduce((sum, stars) => sum + reviews.counts[stars], 0) : 0;

  if (!reviews || !total) {
    return (
      <div className={styles.reviewsEmpty}>
        <Star size={22} strokeWidth={1.55} aria-hidden="true" />
        <h3>Chưa có bài đánh giá</h3>
      </div>
    );
  }

  const points = reviewStars.reduce((sum, stars) => sum + stars * reviews.counts[stars], 0);
  const score = reviewScoreFormat.format(points / total);

  return (
    <>
      <div className={styles.reviewSummary}>
        <div className={styles.reviewScore}>
          <strong role="img" aria-label={`${score} trên 5 sao`}>
            {score}<Star size={18} fill="currentColor" aria-hidden="true" />
          </strong>
          <span>{total} đánh giá</span>
        </div>
        <div className={styles.reviewDistribution} role="group" aria-label="Phân bố điểm đánh giá">
          {reviewStars.map(stars => (
            <div key={stars} className={styles.reviewBarRow} role="img" aria-label={`${stars} sao: ${reviews.counts[stars]} đánh giá`}>
              <span className={styles.reviewBarLabel}>
                {stars}<Star size={12} fill="currentColor" aria-hidden="true" />
              </span>
              <span className={styles.reviewBarTrack}>
                <span style={{ inlineSize: `${(reviews.counts[stars] / total) * 100}%` }} />
              </span>
              <span className={styles.reviewBarCount}>{reviews.counts[stars]}</span>
            </div>
          ))}
        </div>
      </div>
      <ul className={styles.reviewList} role="list" aria-label="Nhận xét">
        {reviews.recent.map(review => (
          <li className={styles.reviewItem} key={review.id}>
            <Image className={styles.reviewAvatar} src={review.avatar} alt="" width={36} height={36} />
            <div className={styles.reviewBody}>
              <div className={styles.reviewHeading}>
                <h3>{review.name}</h3>
                <div className={styles.reviewRating} role="img" aria-label={`${review.rating} trên 5 sao`}>
                  {reviewStars.map((stars, index) => (
                    <Star key={stars} size={13} fill="currentColor" data-filled={index < review.rating} aria-hidden="true" />
                  ))}
                </div>
                <small>{review.age}</small>
              </div>
              <p>{review.comment}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function WorkshopTabs({ artisanId, children }: { artisanId: number; children: ReactNode }) {
  const id = useId();
  const tabList = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<(typeof workshopTabs)[number]['id']>('overview');

  useLayoutEffect(() => {
    const list = tabList.current;
    const selected = list?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!list || !selected) return;

    const positionIndicator = () => {
      const offset = `${selected.offsetLeft}px`;
      const width = `${selected.offsetWidth}px`;
      if (list.style.getPropertyValue('--tab-offset') !== offset) list.style.setProperty('--tab-offset', offset);
      if (list.style.getPropertyValue('--tab-width') !== width) list.style.setProperty('--tab-width', width);
    };

    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    list.querySelectorAll('[role="tab"]').forEach(tab => observer.observe(tab));
    return () => observer.disconnect();
  }, [activeTab]);

  function handleTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = workshopTabs.findIndex(tab => tab.id === activeTab);
    let nextIndex;

    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + workshopTabs.length) % workshopTabs.length;
        break;
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % workshopTabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = workshopTabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveTab(workshopTabs[nextIndex].id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  return (
    <>
      <div ref={tabList} className={styles.tabList} role="tablist" aria-label="Thông tin xưởng" onKeyDown={handleTabKey}>
        {workshopTabs.map(({ id: tabId, label }) => (
          <button
            key={tabId}
            id={`${id}-${tabId}-tab`}
            type="button"
            role="tab"
            aria-selected={activeTab === tabId}
            aria-controls={`${id}-${tabId}-panel`}
            tabIndex={activeTab === tabId ? 0 : -1}
            onClick={() => setActiveTab(tabId)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.tabPanels}>
        <div
          id={`${id}-overview-panel`}
          className={`${styles.tabPanel} ${styles.overviewPanel}`}
          role="tabpanel"
          aria-labelledby={`${id}-overview-tab`}
          tabIndex={0}
          inert={activeTab !== 'overview'}
        >
          {children}
        </div>
        <div
          id={`${id}-reviews-panel`}
          className={`${styles.tabPanel} ${styles.reviewsPanel}`}
          role="tabpanel"
          aria-labelledby={`${id}-reviews-tab`}
          tabIndex={0}
          inert={activeTab !== 'reviews'}
        >
          <WorkshopReviews artisanId={artisanId} />
        </div>
      </div>
    </>
  );
}

function WorkshopMessage({ recipient, close }: { recipient: string; close: () => void }) {
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState('');

  async function copyMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;

    try {
      await navigator.clipboard.writeText(draft.trim());
      setFeedback('Đã sao chép lời nhắn.');
    } catch {
      setFeedback('Hãy chọn nội dung trong ô soạn và sao chép thủ công.');
    }
  }

  return (
    <Modal close={close} label={`Nhắn tin cho ${recipient}`} className={styles.messageDialog}>
      <h2>Nhắn tin</h2>
      <p className={styles.messageRecipient}>{recipient}</p>
      <p>Xưởng chưa có kênh nhận tin trên vCraft. Bạn có thể soạn và sao chép lời nhắn tại đây.</p>
      <form onSubmit={copyMessage}>
        <label htmlFor="workshop-message">Lời nhắn</label>
        <textarea id="workshop-message" value={draft} maxLength={2000} rows={4} onChange={event => {
          setDraft(event.currentTarget.value);
          setFeedback('');
        }} />
        <button type="submit" className={`home-button primary ${styles.copyButton}`} disabled={!draft.trim()}>
          Sao chép lời nhắn
        </button>
        <p role="status" className={styles.messageFeedback}>{feedback}</p>
      </form>
    </Modal>
  );
}

function desktopSidebarInset() {
  if (typeof window === 'undefined' || window.innerWidth <= 720) return 0;
  return Math.round(Math.min(464, Math.max(352, window.innerWidth * 0.36)));
}

export default function VillageMap() {
  const canvas = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const pinLookupRef = useRef(new Map<number, { button: HTMLButtonElement; position: LatLngLiteral; workshop: MapProfile }>());
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const panelElement = useRef<HTMLElement>(null);
  const panelId = useId();
  const searchMenuId = useId();
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const messageButton = useRef<HTMLButtonElement>(null);
  const resetView = useRef<(() => void) | null>(null);
  const selectedPin = useRef<{ button: HTMLButtonElement; position: LatLngLiteral } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [artworkFailed, setArtworkFailed] = useState(false);
  const [villageVisible, setVillageVisible] = useState(false);
  const [{ open, profile, previous }, setPanel] = useState<ProfilePanel>({ open: false, profile: null, previous: null });
  const [messageRecipient, setMessageRecipient] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchActiveIndex, setSearchActiveIndex] = useState(-1);

  const mappedWorkshops = useMemo(() => (
    sampleWorkshopLocations.flatMap(({ artisanId, position }) => {
      const artisan = artisanDirectory.find(item => item.id === artisanId);
      return artisan ? [{ artisan, position }] : [];
    })
  ), []);

  const searchResults = useMemo(() => (
    mappedWorkshops.filter(({ artisan }) =>
      matchesSearch(searchQuery, artisan.name, artisan.specialty, artisan.product.technique, artisan.status, artisan.summary),
    )
  ), [mappedWorkshops, searchQuery]);

  useEffect(() => {
    setSearchActiveIndex(searchResults.length > 0 ? 0 : -1);
  }, [searchResults.length, searchQuery, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    function handleOutside(event: Event) {
      if (event.target instanceof Node && !searchWrapRef.current?.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
    };
  }, [searchOpen]);

  const selectWorkshop = useCallback((artisanId: number) => {
    const entry = pinLookupRef.current.get(artisanId);
    const currentMap = mapRef.current;
    if (!entry || !currentMap) return;

    setSearchOpen(false);
    setSearchQuery(entry.workshop.artisan.name);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetZoom = Math.max(currentMap.getZoom(), 16);
    const inset = desktopSidebarInset();
    if (inset > 0) {
      const point = currentMap.project(entry.position, targetZoom);
      const centered = currentMap.unproject([point.x - inset / 2, point.y], targetZoom);
      currentMap.setView(centered, targetZoom, { animate: !reduceMotion });
    } else {
      currentMap.setView(entry.position, targetZoom, { animate: !reduceMotion });
    }

    selectedPin.current?.button.setAttribute('aria-expanded', 'false');
    selectedPin.current = { button: entry.button, position: entry.position };
    entry.button.setAttribute('aria-expanded', 'true');
    setPanel(panel => ({
      open: true,
      profile: entry.workshop,
      previous: panel.open && panel.profile !== entry.workshop && !reduceMotion ? panel.profile : null,
    }));
  }, []);

  function handleSearchKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      if (searchOpen) {
        event.preventDefault();
        event.stopPropagation();
        setSearchOpen(false);
      }
      return;
    }

    if (!searchResults.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!searchOpen) {
        setSearchOpen(true);
        setSearchActiveIndex(0);
      } else {
        setSearchActiveIndex(prev => (prev + 1) % searchResults.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!searchOpen) {
        setSearchOpen(true);
        setSearchActiveIndex(searchResults.length - 1);
      } else {
        setSearchActiveIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
      }
    } else if (event.key === 'Enter' && searchOpen) {
      const target = searchResults[searchActiveIndex] ?? searchResults[0];
      if (target) {
        event.preventDefault();
        selectWorkshop(target.artisan.id);
      }
    }
  }

  function closeMessage() {
    setMessageRecipient(null);
    requestAnimationFrame(() => messageButton.current?.focus({ preventScroll: true }));
  }

  const closeProfile = useCallback((restoreFocus = true) => {
    const selection = selectedPin.current;
    if (!selection) return;

    selectedPin.current = null;
    selection.button.setAttribute('aria-expanded', 'false');
    setPanel(panel => ({ ...panel, open: false }));
    if (restoreFocus) {
      const focusTarget = selection.button.isConnected ? selection.button : canvas.current;
      focusTarget?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const heading = panelHeading.current;
    if (!open || !heading) return;

    heading.focus({ preventScroll: true });
    let cancelled = false;
    const transitions = panelElement.current?.getAnimations() ?? [];

    void Promise.allSettled(transitions.map(transition => transition.finished)).then(() => {
      if (cancelled || document.activeElement !== heading) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      heading.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'instant' : 'smooth' });
    });

    return () => { cancelled = true; };
  }, [open, profile]);

  useEffect(() => {
    const container = canvas.current;
    if (!container) return;

    let active = true;
    let map: LeafletMap | undefined;
    let fittedView: { center: LatLng; zoom: number } | undefined;
    let disposeWheelZoom: (() => void) | undefined;
    let disposeArtwork: (() => void) | undefined;
    let resizeSettled: ReturnType<typeof setTimeout> | undefined;
    const artworkRequest = new AbortController();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    async function loadMap(element: HTMLDivElement) {
      try {
        const leaflet = await import('leaflet');
        const {
          map: createMap, latLngBounds, tileLayer, layerGroup, marker, divIcon, control, DomEvent,
        } = leaflet;
        if (!active) return;

        const coverage = latLngBounds(villageMapBounds);
        const view = createMap(element, {
          attributionControl: false,
          zoomControl: false,
          scrollWheelZoom: false,
          touchZoom: true,
          zoomSnap: 0,
          minZoom: 0,
          maxZoom: 19,
          worldCopyJump: true,
        });
        map = view;
        mapRef.current = view;
        control.attribution({ prefix: false }).addTo(view).addAttribution(
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        );
        control.zoom({ position: 'bottomright', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(view);

        const artworkPane = view.createPane('village-artwork');
        artworkPane.style.zIndex = '350';
        artworkPane.style.pointerEvents = 'none';
        const bounds = latLngBounds(villageBoundary);
        const villageLayers = layerGroup();
        const basemap = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          referrerPolicy: 'strict-origin-when-cross-origin',
          updateWhenIdle: true,
        });
        let artwork: Awaited<ReturnType<typeof createVillageMapArtwork>> | undefined;
        let localArtworkFailed = false;

        function syncLayers() {
          if (!active) return;

          const viewport = view.getBounds();
          const showVillage = view.getZoom() >= villageDetailZoom && viewport.intersects(bounds);
          const showLocalContext = showVillage && coverage.contains(viewport);
          artwork?.setVillageOnly(!showLocalContext);

          const showBasemap = !showLocalContext || localArtworkFailed;
          if (showBasemap && !view.hasLayer(basemap)) basemap.addTo(view);
          if (!showBasemap && view.hasLayer(basemap)) basemap.remove();

          if (showVillage === view.hasLayer(villageLayers)) return;
          if (showVillage) {
            villageLayers.addTo(view);
          } else {
            const focused = document.activeElement;
            const restoreFocus = selectedPin.current?.button === focused || !!panelElement.current?.contains(focused);
            villageLayers.remove();
            closeProfile(restoreFocus);
          }
          setVillageVisible(showVillage);
        }

        resetView.current = () => {
          const { x: width, y: height } = view.getSize();
          const leftInset = selectedPin.current ? desktopSidebarInset() : 0;
          view.fitBounds(bounds, {
            paddingTopLeft: [leftInset + width * 0.08, height * 0.14],
            paddingBottomRight: [width * 0.08, height * 0.13],
            maxZoom: villageDefaultMaxZoom,
            animate: false,
          });
          fittedView = { center: view.getCenter(), zoom: view.getZoom() };
        };
        resetView.current();

        // Retain vector artwork, with independent geometry and label layers during zoom.
        async function loadArtwork() {
          try {
            const response = await fetch('/media/bat-trang-village-map.svg', { signal: artworkRequest.signal });
            if (!response.ok) throw new Error('Map artwork unavailable');
            const { documentElement: svg } = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
            if (!(svg instanceof SVGSVGElement)) throw new Error('Invalid map artwork');
            if (!active) return;

            artwork = await createVillageMapArtwork(svg, coverage, villageDefaultMaxZoom, view, leaflet);
            if (!active) {
              artwork.dispose();
              return;
            }
            disposeArtwork = artwork.dispose;
            syncLayers();
            artwork.layer.addTo(villageLayers);
          } catch {
            if (!active) return;
            localArtworkFailed = true;
            setArtworkFailed(true);
            syncLayers();
          }
        }

        for (const { artisanId, position } of sampleWorkshopLocations) {
          const artisan = artisanDirectory.find(profile => profile.id === artisanId);
          if (!artisan) continue;
          const workshop = { artisan, position };

          const pin = document.createElement('button');
          pin.type = 'button';
          pin.className = styles.pinButton;
          pin.setAttribute('aria-label', artisan.name);
          pin.setAttribute('aria-controls', panelId);
          pin.setAttribute('aria-expanded', 'false');

          const symbol = document.createElement('span');
          symbol.className = styles.pin;
          symbol.setAttribute('aria-hidden', 'true');
          pin.append(symbol);
          pinLookupRef.current.set(artisanId, { button: pin, position, workshop });

          pin.addEventListener('focus', () => {
            if (pin.matches(':focus-visible')) {
              map?.panInside(position, { padding: [24, 42], animate: false });
            }
          });

          marker(position, {
            title: artisan.name,
            keyboard: false,
            icon: divIcon({
              className: styles.marker,
              html: pin,
              iconSize: [34, 40],
              iconAnchor: [17, 38],
            }),
          }).addTo(villageLayers).on('click', () => {
            if (selectedPin.current?.button === pin) {
              closeProfile();
              return;
            }

            selectedPin.current?.button.setAttribute('aria-expanded', 'false');
            selectedPin.current = { button: pin, position };
            pin.setAttribute('aria-expanded', 'true');
            const inset = desktopSidebarInset();
            if (inset > 0) {
              view.panInside(position, {
                paddingTopLeft: [inset + 36, 92],
                paddingBottomRight: [36, 48],
                animate: !reduceMotion.matches,
                duration: 0.3,
              });
            }
            setPanel(panel => ({
              open: true,
              profile: workshop,
              previous: panel.open && panel.profile !== workshop && !reduceMotion.matches ? panel.profile : null,
            }));
          });
        }

        disposeWheelZoom = enableVillageMapWheelZoom(view, DomEvent.getWheelDelta);
        view.on('move', syncLayers);
        syncLayers();
        setStatus('ready');
        void loadArtwork();
      } catch {
        if (active) {
          disposeWheelZoom?.();
          disposeWheelZoom = undefined;
          map?.remove();
          map = undefined;
          setStatus('error');
        }
      }
    }

    const observer = new IntersectionObserver(entries => {
      if (!active || !entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void loadMap(container);
    });
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      if (map) {
        const atDefaultView = fittedView && map.getZoom() === fittedView.zoom
          && map.getCenter().equals(fittedView.center);
        map.invalidateSize({ debounceMoveend: true, pan: !atDefaultView });
        if (atDefaultView) resetView.current?.();
      }
      clearTimeout(resizeSettled);

      if (selectedPin.current) {
        resizeSettled = setTimeout(() => {
          if (selectedPin.current) {
            map?.panInside(selectedPin.current.position, {
              paddingTopLeft: [desktopSidebarInset() + 24, 80],
              paddingBottomRight: [24, 42],
              animate: !reduceMotion.matches,
              duration: 0.2,
            });
          }
        }, 50);
      }
    });
    resizeObserver.observe(container);

    return () => {
      active = false;
      artworkRequest.abort();
      observer.disconnect();
      resizeObserver.disconnect();
      clearTimeout(resizeSettled);
      selectedPin.current = null;
      resetView.current = null;
      mapRef.current = null;
      pinLookupRef.current.clear();
      disposeWheelZoom?.();
      map?.remove();
      disposeArtwork?.();
    };
  }, [closeProfile, panelId]);

  const ready = status === 'ready';
  const headingId = `${panelId}-heading`;

  return (
    <div className={styles.wrapper} data-map-sidebar-open={open} onKeyDown={event => {
      if (event.key === 'Escape' && selectedPin.current && !messageRecipient) {
        event.preventDefault();
        closeProfile();
      }
    }}>
      <div className={styles.frame}>
        <aside ref={panelElement} id={panelId} className={styles.panel} aria-labelledby={profile ? headingId : undefined} data-open={open} inert={!open}>
          <div className={styles.panelViewport}>
            {[previous, profile].map(workshop => {
              if (!workshop) return null;

              const { artisan, position } = workshop;
              const leaving = workshop === previous;
              const cover = artisan.photos.find(photo => 'src' in photo);
              const destination = encodeURIComponent(`${position.lat},${position.lng}`);

              return (
                <div
                  key={artisan.id}
                  className={styles.panelContent}
                  data-entering={!leaving && !!previous}
                  data-leaving={leaving}
                  inert={leaving}
                  onAnimationEnd={event => {
                    if (leaving && event.target === event.currentTarget) {
                      setPanel(panel => panel.previous === workshop ? { ...panel, previous: null } : panel);
                    }
                  }}
                >
                  <header className={styles.panelHeader}>
                    <h2 id={leaving ? undefined : headingId} ref={leaving ? undefined : panelHeading} tabIndex={-1}>
                      {artisan.name}
                    </h2>
                    <button type="button" className={styles.closeButton} aria-label="Đóng hồ sơ" onClick={() => closeProfile()}>
                      <X size={20} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    <p className={styles.visitStatus} data-open={artisan.visit}>
                      <span>{artisan.status}</span>
                    </p>
                  </header>
                  {cover && (
                    <div className={styles.cover}>
                      <Image
                        src={cover.src}
                        alt={cover.alt}
                        fill
                        sizes="(max-width: 720px) 100vw, 440px"
                        loading="eager"
                        className={styles.coverPhoto}
                        style={{ objectPosition: cover.position }}
                      />
                    </div>
                  )}
                  <WorkshopTabs artisanId={artisan.id}>
                    <p className={styles.summary}>{artisan.summary}</p>
                    <dl className={styles.facts}>
                      <div><dt><Amphora aria-hidden="true" />Chuyên môn</dt><dd>{artisan.specialty}</dd></div>
                      <div><dt><Layers3 aria-hidden="true" />Kỹ thuật</dt><dd>{artisan.product.technique}</dd></div>
                      <div><dt><UsersRound aria-hidden="true" />Thế hệ làm nghề</dt><dd>{artisan.generations} thế hệ</dd></div>
                    </dl>
                    <Link href={`/nghe-nhan/?ho-so=${artisan.id}`} className={styles.profileLink}>
                      <span className={styles.profileThumbnail} aria-hidden="true">
                        {cover ? (
                          <Image
                            src={cover.src}
                            alt=""
                            fill
                            sizes="72px"
                            className={styles.profilePhoto}
                            style={{ objectPosition: cover.position }}
                          />
                        ) : <UserRound size={22} strokeWidth={1.55} />}
                      </span>
                      <span className={styles.profileCopy}>
                        <span className={styles.profileLabel}>Xem hồ sơ</span>
                        <strong>{artisan.name}</strong>
                      </span>
                      <ArrowRight className={styles.profileArrow} size={21} strokeWidth={1.65} aria-hidden="true" />
                    </Link>
                    <div className={styles.panelActions}>
                      <a className={styles.directions} href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noopener noreferrer">
                        <Navigation size={17} strokeWidth={1.65} aria-hidden="true" />
                        Xem đường đi
                      </a>
                      <button ref={leaving ? undefined : messageButton} type="button" className={styles.messageAction} aria-haspopup="dialog" onClick={() => setMessageRecipient(artisan.name)}>
                        <MessageCircle size={18} strokeWidth={1.65} aria-hidden="true" />
                        Nhắn tin
                      </button>
                    </div>
                  </WorkshopTabs>
                </div>
              );
            })}
          </div>
        </aside>
        <div className={styles.mapArea}>
          <div
            ref={canvas}
            className={styles.canvas}
            role="region"
            aria-label="Bản đồ tương tác các xưởng gốm Bát Tràng"
            aria-hidden={!ready}
            data-ready={ready}
          />
          {ready && (
            <div
              ref={searchWrapRef}
              className={styles.mapSearch}
              onPointerDown={event => event.stopPropagation()}
              onMouseDown={event => event.stopPropagation()}
              onWheel={event => event.stopPropagation()}
              onDoubleClick={event => event.stopPropagation()}
              onKeyDown={handleSearchKeyDown}
            >
              <div className={styles.mapSearchBar}>
                <label htmlFor="village-map-search" className={styles.srOnly}>
                  Tìm xưởng gốm trên bản đồ
                </label>
                <Search className={styles.mapSearchIcon} size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="village-map-search"
                  type="search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={searchOpen}
                  aria-controls={searchOpen ? searchMenuId : undefined}
                  className={styles.mapSearchInput}
                  placeholder="Tìm xưởng gốm trên bản đồ…"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={event => {
                    setSearchQuery(event.target.value);
                    setSearchOpen(true);
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className={styles.mapSearchClear}
                    aria-label="Xóa từ khóa tìm xưởng"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(true);
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )}
              </div>

              {searchOpen && (
                <ul id={searchMenuId} role="listbox" aria-label="Xưởng gốm trên bản đồ" className={styles.mapSearchMenu}>
                  {searchResults.length > 0 ? (
                    searchResults.map(({ artisan }, index) => (
                      <li key={artisan.id} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={index === searchActiveIndex}
                          className={`${styles.mapSearchItem} ${index === searchActiveIndex ? styles.mapSearchItemActive : ''}`}
                          onMouseEnter={() => setSearchActiveIndex(index)}
                          onClick={() => selectWorkshop(artisan.id)}
                        >
                          <span className={styles.mapSearchItemText}>
                            <strong>{artisan.name}</strong>
                            <span>
                              <span
                                className={artisan.visit ? styles.mapSearchDotOpen : styles.mapSearchDotClosed}
                                aria-hidden="true"
                              />
                              {artisan.product.technique} · {artisan.status}
                            </span>
                          </span>
                          <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className={styles.mapSearchEmpty} role="status">
                      <p>Không thấy xưởng phù hợp trên bản đồ.</p>
                      <Link
                        href={searchQuery.trim() ? `/nghe-nhan/?q=${encodeURIComponent(searchQuery.trim())}` : '/nghe-nhan/'}
                        className={styles.mapSearchEmptyLink}
                      >
                        Xem danh bạ nghệ nhân
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
          {ready && (
            <button type="button" className={styles.resetView} onClick={() => resetView.current?.()}>
              <LocateFixed size={17} strokeWidth={1.8} aria-hidden="true" />
              Về Bát Tràng
            </button>
          )}
          {!ready && (
            <div className={styles.message} role="status">
              {status === 'error' ? 'Chưa tải được bản đồ làng nghề.' : 'Đang tải bản đồ Bát Tràng…'}
            </div>
          )}
        </div>
      </div>
      {villageVisible && artworkFailed && (
        <small className={styles.caption} role="status">Chưa tải được phần minh họa. Bạn vẫn có thể mở hồ sơ từ các ghim trên bản đồ.</small>
      )}
      {messageRecipient && <WorkshopMessage recipient={messageRecipient} close={closeMessage} />}
    </div>
  );
}
