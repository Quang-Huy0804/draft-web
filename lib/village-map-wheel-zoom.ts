import type { LatLng, Map as LeafletMap, Point } from 'leaflet';

// Use Leaflet 1.9's touch-zoom lifecycle so tiles can scale in place during the gesture.
type PinchView = LeafletMap & {
  _animatingZoom?: boolean;
  _moveStart(zoomChanged: boolean, noMoveStart: boolean): void;
  _move(center: LatLng, zoom: number, options: { pinch: true; round: false }): void;
  _moveEnd(zoomChanged: boolean): void;
};

const scrollPixelsPerZoomLevel = 140;
const pinchPixelsPerZoomLevel = 100 * Math.LN2;
const wheelIdleDelay = 140;
const wheelSmoothingTime = 45;

export function enableVillageMapWheelZoom(map: LeafletMap, getWheelDelta: (event: WheelEvent) => number) {
  const view = map as PinchView;
  const container = map.getContainer();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame: number | undefined;
  let endTimer: number | undefined;
  let pending: { delta: number; event: WheelEvent } | undefined;
  let anchor: { point: Point; location: LatLng } | undefined;
  let pointer: { x: number; y: number } | undefined;
  let targetZoom: number | undefined;
  let lastFrameTime: number | undefined;
  let pinch = false;

  function finishZoom() {
    window.clearTimeout(endTimer);
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    frame = undefined;
    pending = undefined;
    targetZoom = undefined;
    pointer = undefined;
    lastFrameTime = undefined;

    if (anchor) {
      anchor = undefined;
      map.fire('zoom');
      view._moveEnd(true);
    }
  }

  function renderZoom(time: number) {
    // A discrete zoom from the buttons or keyboard may already be animating.
    if (view._animatingZoom) {
      frame = window.requestAnimationFrame(renderZoom);
      lastFrameTime = undefined;
      return;
    }

    frame = undefined;
    const input = pending;
    pending = undefined;
    const currentZoom = map.getZoom();
    if (input) {
      targetZoom = Math.min(map.getMaxZoom(), Math.max(map.getMinZoom(), (targetZoom ?? currentZoom) + input.delta));
      pinch = input.event.ctrlKey;
      if (targetZoom !== currentZoom && !anchor) {
        map.stop();
        view._moveStart(true, false);
      }

      // Reading the map's DOM bounds after transform writes forces synchronous layout.
      // Reuse the anchor while the pointer stays put; resizing ends the gesture below.
      if ((anchor || targetZoom !== currentZoom)
        && (!pointer || pointer.x !== input.event.clientX || pointer.y !== input.event.clientY)) {
        const point = map.mouseEventToContainerPoint(input.event);
        anchor = { point, location: map.containerPointToLatLng(point) };
        pointer = { x: input.event.clientX, y: input.event.clientY };
      }
    }

    if (!anchor || targetZoom === undefined) {
      targetZoom = undefined;
      return;
    }

    const elapsed = lastFrameTime === undefined ? 1000 / 60 : Math.min(64, time - lastFrameTime);
    lastFrameTime = time;
    const remaining = targetZoom - currentZoom;
    const zoom = reduceMotion.matches || pinch || Math.abs(remaining) < 0.001
      ? targetZoom
      : currentZoom + remaining * (1 - Math.exp(-elapsed / wheelSmoothingTime));

    if (zoom !== currentZoom) {
      const offset = anchor.point.subtract(map.getSize().divideBy(2));
      const center = map.unproject(map.project(anchor.location, zoom).subtract(offset), zoom);
      view._move(center, zoom, { pinch: true, round: false });
    }

    if (zoom !== targetZoom) {
      frame = window.requestAnimationFrame(renderZoom);
    } else {
      lastFrameTime = undefined;
      endTimer = window.setTimeout(finishZoom, wheelIdleDelay);
    }
  }

  function onWheel(event: WheelEvent) {
    const mode = event.deltaMode;
    if (!event.deltaY || (!event.ctrlKey && Math.abs(event.deltaX) > Math.abs(event.deltaY))) return;

    event.preventDefault();
    const delta = event.ctrlKey && mode === WheelEvent.DOM_DELTA_PIXEL
      ? -event.deltaY / pinchPixelsPerZoomLevel
      : getWheelDelta(event) / scrollPixelsPerZoomLevel;

    window.clearTimeout(endTimer);
    pending = { delta: (pending?.delta ?? 0) + delta, event };
    if (frame === undefined) frame = window.requestAnimationFrame(renderZoom);
  }

  container.addEventListener('wheel', onWheel, { passive: false });
  container.addEventListener('pointerdown', finishZoom, true);
  container.addEventListener('keydown', finishZoom, true);
  map.on('resize', finishZoom);

  return () => {
    container.removeEventListener('wheel', onWheel);
    container.removeEventListener('pointerdown', finishZoom, true);
    container.removeEventListener('keydown', finishZoom, true);
    map.off('resize', finishZoom);
    finishZoom();
  };
}
