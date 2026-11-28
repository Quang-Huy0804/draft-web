'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { preload } from 'react-dom';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, MoveLeft } from 'lucide-react';
import Modal from '@/components/modal';
import SiteHeader from '@/components/site-header';
import { museumArtisan, museumName, type Exhibit, type ExhibitPhoto } from '@/lib/exhibition';
import type { GalleryMotionSettings } from './gallery-camera';
import GalleryControls, { defaultGalleryMotion } from './gallery-controls';
import { buildGallery } from './gallery-layout';
import type { GalleryViewer } from './gallery-viewer';
import styles from './gallery.module.css';

type Inspection = { index: number; view: 'approaching' | 'preview' | 'detail'; focusPhoto?: boolean };

export default function GalleryExperience({ exhibits }: { exhibits: readonly Exhibit[] }) {
  const layout = useMemo(() => buildGallery(exhibits), [exhibits]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<GalleryViewer | null>(null);
  const motionSettings = useRef(defaultGalleryMotion);
  const hoverLabel = useRef<HTMLSpanElement>(null);
  const inspectionPanel = useRef<HTMLElement>(null);
  const previewPhoto = useRef<HTMLButtonElement>(null);
  const enlargePhotoButton = useRef<HTMLButtonElement>(null);
  const artworkTitle = useRef<HTMLHeadingElement>(null);
  const artworkInfo = useRef<HTMLDivElement>(null);
  const fallbackPhoto = useRef<HTMLButtonElement>(null);
  const requestedPhoto = useRef<{ photoIndex: number } | null>(null);
  const currentIndex = useRef(0);
  const previousIndex = useRef(0);
  const inspection = useRef<Inspection | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [index, setIndex] = useState(0);
  const [selection, setSelection] = useState<Inspection | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [enlargedPhoto, setEnlargedPhoto] = useState<ExhibitPhoto | null>(null);
  const active = exhibits[index];
  const view = selection?.view;
  const focusPhoto = selection?.focusPhoto;
  const showDetails = view === 'detail';
  const fallback = status === 'unavailable';
  const artwork = selection && view !== 'approaching' ? exhibits[selection.index] : null;
  const artworkSlug = artwork?.slug;
  const leadPhoto = artwork?.photos[0];
  const selectedPhoto = artwork?.photos[photoIndex] ?? leadPhoto;

  if (status === 'loading') {
    // Start fetching the entrance artwork while the 3D module is still loading.
    for (const exhibit of exhibits.slice(0, 4)) {
      preload(exhibit.thumbnail, { as: 'image', crossOrigin: 'anonymous', fetchPriority: 'high' });
    }
  }

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || !exhibits.length) return;
    let cancelled = false;

    function showFallback() {
      viewer.current = null;
      setStatus('unavailable');
      const current = inspection.current;
      if (current?.view === 'approaching') updateInspection({ ...current, view: 'preview' });
    }

    import('./gallery-viewer').then(({ mountGallery }) => {
      if (cancelled) return;
      viewer.current = mountGallery(surface, layout, {
        onPick: inspectArtwork,
        onTravel: changeIndex,
        onHover(next, x, y) {
          if (next < 0) return hideHoverLabel();
          const current = inspection.current;
          showHoverLabel(current?.view === 'preview' ? 'Bấm để xem chi tiết' : exhibits[next].title, x, y);
        },
        onFramePosition(position) {
          const panel = inspectionPanel.current;
          if (!panel) return;
          panel.toggleAttribute('data-frame-aligned', position !== null);
          if (!position) return;
          // The camera faces the frame squarely, so its edges are symmetric about its center.
          panel.style.setProperty('--frame-top', `${2 * position.middle - position.bottom}dvh`);
          panel.style.setProperty('--frame-bottom', `${position.bottom}dvh`);
          panel.style.setProperty('--frame-middle', `${position.middle}dvh`);
          panel.style.setProperty('--frame-center', `${position.x}%`);
          panel.style.setProperty('--frame-left', `${position.x - position.halfWidth}%`);
          panel.style.setProperty('--frame-right', `${position.x + position.halfWidth}%`);
        },
        onContextLost: showFallback,
      }, motionSettings.current);
      setStatus('ready');
    }).catch(() => {
      if (!cancelled) showFallback();
    });

    return () => {
      cancelled = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [exhibits, layout]);

  useEffect(() => {
    if (view === 'preview') {
      if (focusPhoto) (fallback ? previewPhoto.current : canvas.current)?.focus({ preventScroll: true });
    }
    if (view === 'detail') artworkTitle.current?.focus({ preventScroll: true });
  }, [view, focusPhoto, fallback]);

  useEffect(() => {
    const info = artworkInfo.current;
    if (!showDetails || !info) return;
    const observer = new ResizeObserver(updateInfoFade);
    observer.observe(info);
    if (info.firstElementChild) observer.observe(info.firstElementChild);
    updateInfoFade();
    return () => observer.disconnect();
  }, [showDetails, artworkSlug]);

  useEffect(() => {
    if (status === 'loading') return;
    const url = new URL(window.location.href);
    const slug = url.searchParams.get('hien-vat');
    if (!slug) return;
    const matchedIndex = exhibits.findIndex(item => item.slug === slug);
    url.searchParams.delete('hien-vat');
    window.history.replaceState(null, '', url);
    if (matchedIndex >= 0 && !inspection.current) {
      inspectArtwork(matchedIndex);
    }
  }, [status, exhibits]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && inspection.current && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        returnToGallery();
      }
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  function changeIndex(next: number) {
    currentIndex.current = next;
    setIndex(next);
  }

  function hideHoverLabel() {
    if (hoverLabel.current) hoverLabel.current.hidden = true;
  }

  function showHoverLabel(text: string, x: number, y: number) {
    const label = hoverLabel.current;
    const area = label?.parentElement;
    if (!label || !area) return;
    if (label.textContent !== text) label.textContent = text;
    label.hidden = false;
    const left = Math.max(8, Math.min(x + 15, area.clientWidth - label.offsetWidth - 8));
    const top = Math.max(8, Math.min(y + 18, area.clientHeight - label.offsetHeight - 8));
    label.style.transform = `translate(${left}px, ${top}px)`;
  }

  function showPhotoHover(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse') return;
    const bounds = hoverLabel.current?.parentElement?.getBoundingClientRect();
    if (bounds) showHoverLabel('Bấm để xem ảnh chất lượng cao', event.clientX - bounds.left, event.clientY - bounds.top);
  }

  function updateInfoFade() {
    const info = artworkInfo.current;
    if (!info) return;
    const scrolled = Math.max(0, info.scrollTop);
    info.toggleAttribute('data-more-above', scrolled > 1);
    info.toggleAttribute('data-more-below', info.scrollHeight - info.clientHeight - scrolled > 1);
  }

  function changeMotion(settings: GalleryMotionSettings) {
    motionSettings.current = settings;
    viewer.current?.setMotionSettings(settings);
  }

  function updateInspection(next: Inspection | null) {
    inspection.current = next;
    setSelection(next);
  }

  function inspectArtwork(next: number, distance?: number, focusPhoto = false) {
    const current = inspection.current;
    if (current) {
      if (next !== current.index) return;
      if (current.view === 'preview') {
        hideHoverLabel();
        viewer.current?.showDetails(true);
        updateInspection({ index: next, view: 'detail' });
      }
      return;
    }
    previousIndex.current = currentIndex.current;
    changeIndex(next);
    const selected: Inspection = { index: next, view: viewer.current ? 'approaching' : 'preview', focusPhoto };
    updateInspection(selected);
    viewer.current?.focus(next, () => {
      if (inspection.current === selected) updateInspection({ ...selected, view: 'preview' });
    }, distance);
  }

  function resetPhotoSelection() {
    requestedPhoto.current = null;
    setPhotoIndex(0);
  }

  function stepPhoto(direction: number) {
    if (!artwork) return;
    const current = requestedPhoto.current?.photoIndex ?? photoIndex;
    const next = (current + direction + artwork.photos.length) % artwork.photos.length;
    const activeViewer = viewer.current;
    if (!activeViewer) {
      setPhotoIndex(next);
      return;
    }

    const request = { photoIndex: next };
    requestedPhoto.current = request;
    void activeViewer.showPhoto(index, next).then(updated => {
      if (requestedPhoto.current !== request) return;
      requestedPhoto.current = null;
      if (updated) setPhotoIndex(next);
    });
  }

  function returnToGallery() {
    hideHoverLabel();
    resetPhotoSelection();
    const previous = previousIndex.current;
    updateInspection(null);
    changeIndex(previous);
    viewer.current?.exit(previous);
    requestAnimationFrame(() => {
      const surface = canvas.current?.hidden ? fallbackPhoto.current : canvas.current;
      surface?.focus({ preventScroll: true });
    });
  }

  function step(direction: number) {
    if (exhibits.length < 2) return;
    const next = (index + direction + exhibits.length) % exhibits.length;
    changeIndex(next);
  }

  const navigation = (
    <>
      <button type="button" onClick={() => step(-1)} disabled={exhibits.length < 2} aria-label="Tác phẩm trước">
        <ArrowLeft size={19} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => step(1)} disabled={exhibits.length < 2} aria-label="Tác phẩm tiếp theo">
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    </>
  );

  const photoControls = showDetails && artwork && artwork.photos.length > 1 && (
    <nav className={`${styles.navigation} ${styles.photoNavigation}`} aria-label="Điều hướng bộ ảnh">
      <button type="button" onClick={() => stepPhoto(-1)} aria-label="Ảnh trước">
        <ArrowLeft size={17} strokeWidth={1.6} aria-hidden="true" />
      </button>
      <span className={styles.photoCount} aria-live="polite" aria-atomic="true">
        {photoIndex + 1}/{artwork.photos.length}
        <span className={styles.visuallyHidden}> · {selectedPhoto?.alt}</span>
      </span>
      <button type="button" onClick={() => stepPhoto(1)} aria-label="Ảnh tiếp theo">
        <ArrowRight size={17} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </nav>
  );

  const enlargePhotoProps = {
    type: 'button' as const,
    ref: enlargePhotoButton,
    className: styles.enlargePhoto,
    'aria-label': 'Xem ảnh chất lượng cao',
    'aria-haspopup': 'dialog' as const,
    onPointerMove: showPhotoHover,
    onPointerLeave: hideHoverLabel,
    onClick: () => {
      hideHoverLabel();
      setEnlargedPhoto(selectedPhoto ?? null);
    },
  };
  const photoHint = <span className={`${styles.hover} ${styles.enlargePhotoHint}`} aria-hidden="true">Xem ảnh chất lượng cao</span>;

  return (
    <div className={styles.page} data-topbar-tone="dark">
      <SiteHeader active="exhibition" />
      <main className={styles.exhibition} aria-labelledby="gallery-title">
        <h1 className={styles.visuallyHidden} id="gallery-title">Dáng đất, sắc men</h1>

        <div className={styles.stage} data-status={status} inert={fallback && Boolean(artwork)}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            tabIndex={status === 'ready' && view !== 'approaching' && !showDetails ? 0 : -1}
            aria-label="Phòng trưng bày 3D"
            aria-describedby={view === 'preview' && !fallback ? 'gallery-preview-instructions' : status === 'ready' && !selection ? 'gallery-instructions' : undefined}
            hidden={status === 'unavailable'}
            onKeyDown={event => {
              if (status !== 'ready' || event.key !== 'Enter' || event.repeat) return;
              event.preventDefault();
              inspectArtwork(inspection.current?.index ?? currentIndex.current, undefined, true);
            }}
          />
          {status === 'loading' && <p className={styles.stageMessage} role="status">Đang mở phòng trưng bày…</p>}
          {status === 'unavailable' && (
            <div className={styles.fallback}>
              {active && (
                <button className={styles.fallbackPhoto} type="button" ref={fallbackPhoto} onClick={event => inspectArtwork(index, undefined, event.detail === 0)} aria-label={'Xem ảnh ' + active.title}>
                  <Image src={active.thumbnail} alt={active.photos[0].alt} width={active.photos[0].width} height={active.photos[0].height} />
                </button>
              )}
              <p role="status">Không thể mở chế độ 3D trên thiết bị này. Bạn vẫn có thể duyệt ảnh và đọc câu chuyện của từng tác phẩm.</p>
              {active && <nav className={styles.navigation} aria-label="Điều hướng tác phẩm">{navigation}</nav>}
            </div>
          )}
        </div>

        {artwork && leadPhoto && selectedPhoto && (
          <section
            ref={inspectionPanel}
            className={styles.inspection}
            data-view={view}
            data-fallback={fallback || undefined}
            aria-label={showDetails ? undefined : 'Xem ảnh ' + artwork.title}
            aria-labelledby={showDetails ? 'artwork-title' : undefined}
          >
            <div className={styles.inspectionBar}>
              <button type="button" className={styles.returnArrow} onClick={returnToGallery} aria-label="Về hành lang">
                <MoveLeft size={28} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
            {view === 'preview' && !fallback && (
              <>
                <span className={styles.visuallyHidden} id="gallery-preview-instructions">Nhấn Enter lần nữa để xem chi tiết hiện vật.</span>
                <button className={styles.previewAction} type="button" onClick={() => inspectArtwork(index)}>
                  Bấm để xem chi tiết
                </button>
              </>
            )}
            <div className={styles.inspectionBody}>
              {fallback && <div className={styles.inspectionArt}>
                {showDetails ? <figure className={styles.inspectionPhoto}>
                  <button {...enlargePhotoProps}>
                    <Image src={selectedPhoto.src} alt={selectedPhoto.alt} width={selectedPhoto.width} height={selectedPhoto.height} loading="eager" />
                    {photoHint}
                  </button>
                  {photoControls}
                </figure> : <button
                  ref={previewPhoto}
                  type="button"
                  className={styles.inspectionPhoto}
                  onClick={() => inspectArtwork(index)}
                >
                  <Image src={leadPhoto.src} alt={leadPhoto.alt} width={leadPhoto.width} height={leadPhoto.height} loading="eager" />
                  <span className={styles.photoPrompt}>Bấm để xem chi tiết</span>
                </button>}
              </div>}
              {showDetails && <div
                ref={artworkInfo}
                className={styles.inspectionInfo}
                key={artwork.slug}
                role="region"
                aria-label="Thông tin hiện vật"
                tabIndex={0}
                onScroll={updateInfoFade}
              >
                  <div className={styles.artworkCopy}>
                    <h2 id="artwork-title" ref={artworkTitle} tabIndex={-1}>{artwork.title}</h2>
                    <p className={styles.metadata}>Nghệ nhân {museumArtisan}</p>
                    {artwork.intro && <p className={styles.artworkIntro}>{artwork.intro}</p>}
                    {artwork.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    <dl className={styles.artworkFacts}>
                      <dt>Kích thước</dt><dd>{artwork.dimensions}</dd>
                      <dt>Kỹ thuật</dt><dd>{artwork.technique}</dd>
                      <dt>Màu men</dt><dd>{artwork.finish}</dd>
                      {artwork.award && <><dt>Giải thưởng</dt><dd>{artwork.award}</dd></>}
                    </dl>
                    <p className={styles.metadata}>
                      Nguồn ảnh và hồ sơ · <a className={styles.source} href={artwork.sourceUrl} target="_blank" rel="noreferrer">{museumName}</a>
                    </p>
                  </div>
              </div>}
            </div>
            {!fallback && showDetails && <button {...enlargePhotoProps}>{photoHint}</button>}
            {!fallback && photoControls}
          </section>
        )}

        <span className={styles.hover} aria-hidden="true" ref={hoverLabel} hidden />

        {enlargedPhoto && artwork && (
          <Modal
            className={styles.photoViewer}
            label={`Ảnh chất lượng cao · ${artwork.title}`}
            close={() => {
              setEnlargedPhoto(null);
              requestAnimationFrame(() => enlargePhotoButton.current?.focus({ preventScroll: true }));
            }}
          >
            <Image src={enlargedPhoto.src} alt={enlargedPhoto.alt} width={enlargedPhoto.width} height={enlargedPhoto.height} unoptimized loading="eager" />
          </Modal>
        )}

        {status === 'ready' && !selection && (
          <p className={styles.hint} id="gallery-instructions">
            <span className={styles.pointerHint}>
              <span>Cuộn để di chuyển</span>
              <span>Kéo chuột / bàn di chuột · Nhìn quanh</span>
              <span>Bấm ảnh · Xem ảnh / <kbd>Esc</kbd> · Quay lại</span>
            </span>
            <span className={styles.touchHint}>
              <span>Vuốt dọc · Di chuyển</span>
              <span>Vuốt ngang · Nhìn quanh</span>
              <span>Chạm ảnh · Xem ảnh</span>
            </span>
            <span className={styles.visuallyHidden}>Nhấn Enter để xem tác phẩm hiện tại.</span>
          </p>
        )}
        {status === 'ready' && <GalleryControls visible={!selection} onMotionChange={changeMotion} />}
      </main>
    </div>
  );
}
