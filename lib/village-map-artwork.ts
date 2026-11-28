import type { LatLngBounds, LeafletEvent, Map as LeafletMap, ZoomAnimEvent } from 'leaflet';

/** Keep the detailed drawing on its own composited layer while labels stay crisp. */
export async function createVillageMapArtwork(
  svg: SVGSVGElement,
  bounds: LatLngBounds,
  labelReferenceZoom: number,
  map: LeafletMap,
  leaflet: typeof import('leaflet'),
) {
  const { imageOverlay, DomUtil, layerGroup, marker, divIcon } = leaflet;

  function createOverlay(element: HTMLImageElement) {
    // Leaflet 1.9 accepts a supplied IMG; @types/leaflet only declares URL strings.
    const overlay = imageOverlay(element as unknown as string, bounds, { pane: 'village-artwork' });
    const reset = overlay.getEvents!().zoom;
    let referenceZoom = map.getZoom();
    element.style.willChange = 'transform';

    function updateZoom() {
      // Changing SVG width/height on every wheel event repaints all road/building paths.
      // Only transform during the gesture; rebase to vector dimensions at zoomend.
      DomUtil.setTransform(
        element,
        map.latLngToLayerPoint(bounds.getNorthWest()),
        map.getZoomScale(map.getZoom(), referenceZoom),
      );
    }

    function animateZoom(event: ZoomAnimEvent) {
      const origin = map.project(event.center, event.zoom)
        .subtract(map.getSize().divideBy(2))
        .subtract(map.containerPointToLayerPoint([0, 0])).round();
      DomUtil.setTransform(
        element,
        map.project(bounds.getNorthWest(), event.zoom).subtract(origin),
        map.getZoomScale(event.zoom, referenceZoom),
      );
    }

    function rebase(event: LeafletEvent) {
      reset.call(overlay, event);
      referenceZoom = map.getZoom();
    }

    // Use the Layer extension lifecycle; Leaflet still handles attachment/removal.
    overlay.getEvents = () => ({
      zoom: updateZoom,
      zoomend: rebase,
      viewreset: rebase,
      zoomanim: (event: LeafletEvent) => animateZoom(event as ZoomAnimEvent),
    });
    overlay.on('add', () => {
      referenceZoom = map.getZoom();
    });
    return overlay;
  }

  // Label font-size changes must not invalidate the much heavier landscape SVG.
  // Move the original labels, retaining every text, style and geographic position.
  const labels = svg.cloneNode(false) as SVGSVGElement;
  const stylesheet = svg.querySelector('style');
  if (stylesheet) labels.append(stylesheet.cloneNode(true));
  svg.querySelectorAll('.bt-labels').forEach(group => labels.append(group));
  const viewBox = svg.viewBox.baseVal;
  const rasterWidth = 3072;
  // Give the image a real intrinsic resolution before drawing it to canvas.
  // SVGs without dimensions otherwise decode to a small default image in browsers.
  svg.setAttribute('width', String(rasterWidth));
  svg.setAttribute('height', String(Math.round(rasterWidth * viewBox.height / viewBox.width)));
  // Decode both context variants before adding the layer.
  const serializer = new XMLSerializer();
  const urls: string[] = [];
  const sources = [false, true].map(villageOnly => {
    svg.toggleAttribute('data-village-only', villageOnly);
    const url = URL.createObjectURL(new Blob([serializer.serializeToString(svg)], { type: 'image/svg+xml' }));
    urls.push(url);
    const image = new Image();
    image.src = url;
    return image;
  });
  try {
    await Promise.all(sources.map(image => image.decode()));
  } catch (error) {
    urls.forEach(url => URL.revokeObjectURL(url));
    throw error;
  }
  // Use a bounded bitmap while moving and where its pixels cover the display resolution.
  // At higher zooms the original vector image restores full detail when motion settles.
  const rasterSources: HTMLImageElement[] = [];
  const raster = document.createElement('canvas');
  raster.width = rasterWidth;
  raster.height = Math.round(raster.width * viewBox.height / viewBox.width);
  const context = raster.getContext('2d');
  try {
    if (!context) throw new Error('Map drawing context unavailable');
    for (const source of sources) {
      context.clearRect(0, 0, raster.width, raster.height);
      context.drawImage(source, 0, 0, raster.width, raster.height);
      const blob = await new Promise<Blob>((resolve, reject) => raster.toBlob(
        value => value ? resolve(value) : reject(new Error('Map snapshot unavailable')), 'image/png',
      ));
      const url = URL.createObjectURL(blob);
      urls.push(url);
      const bitmap = new Image();
      bitmap.src = url;
      await bitmap.decode();
      rasterSources.push(bitmap);
    }
  } catch {
    // Snapshotting is optional: keep the vector map if canvas encoding is unavailable.
    rasterSources.splice(0, rasterSources.length, ...sources);
  } finally {
    raster.width = raster.height = 0;
  }
  const image = new Image();
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  image.decoding = 'async';
  // Give each original label a cached SVG image and a geographic anchor. Scaling an
  // IMG on the compositor avoids shaping all SVG text on every animation frame.
  const labelElements: { image: HTMLImageElement; context: boolean }[] = [];
  const labelLayers = [];
  const measurement = labels.cloneNode(true) as SVGSVGElement;
  measurement.style.cssText = `position:fixed;left:-10000px;visibility:hidden;width:${viewBox.width}px;height:${viewBox.height}px`;
  document.body.append(measurement);
  try {
    const northWest = map.project(bounds.getNorthWest(), labelReferenceZoom);
    const extent = map.project(bounds.getSouthEast(), labelReferenceZoom).subtract(northWest);
    for (const text of measurement.querySelectorAll('text')) {
      const box = text.getBBox();
      const matrix = text.transform.baseVal.consolidate()?.matrix ?? new DOMMatrix();
      const corners = [
        new DOMPoint(box.x, box.y), new DOMPoint(box.x + box.width, box.y),
        new DOMPoint(box.x, box.y + box.height), new DOMPoint(box.x + box.width, box.y + box.height),
      ].map(point => point.matrixTransform(matrix));
      const left = Math.min(...corners.map(point => point.x)) - 16;
      const top = Math.min(...corners.map(point => point.y)) - 16;
      const right = Math.max(...corners.map(point => point.x)) + 16;
      const bottom = Math.max(...corners.map(point => point.y)) + 16;
      const label = labels.cloneNode(false) as SVGSVGElement;
      label.setAttribute('viewBox', `${left} ${top} ${right - left} ${bottom - top}`);
      const width = (right - left) * extent.x / viewBox.width;
      const height = (bottom - top) * extent.y / viewBox.height;
      label.setAttribute('width', String(width));
      label.setAttribute('height', String(height));
      if (stylesheet) label.append(stylesheet.cloneNode(true));
      const group = text.parentElement!.cloneNode(false) as SVGGElement;
      group.append(text.cloneNode(true));
      label.append(group);
      const anchor = [(matrix.e - left) * extent.x / viewBox.width, (matrix.f - top) * extent.y / viewBox.height] as [number, number];
      const location = map.unproject(northWest.add([
        matrix.e * extent.x / viewBox.width, matrix.f * extent.y / viewBox.height,
      ]), labelReferenceZoom);
      const url = URL.createObjectURL(new Blob([serializer.serializeToString(label)], { type: 'image/svg+xml' }));
      urls.push(url);
      const caption = new Image();
      caption.src = url;
      caption.alt = '';
      caption.setAttribute('aria-hidden', 'true');
      caption.draggable = false;
      caption.style.cssText = `display:block;max-width:none;width:${width}px;height:${height}px;transform-origin:${anchor[0]}px ${anchor[1]}px;will-change:transform`;
      labelElements.push({ image: caption, context: group.classList.contains('bt-context') });
      labelLayers.push(marker(location, {
        pane: 'village-artwork', interactive: false, keyboard: false, zIndexOffset: 100000,
        icon: divIcon({ className: '', html: caption, iconSize: [width, height], iconAnchor: anchor }),
      }));
    }
  } finally {
    measurement.remove();
  }
  const layer = layerGroup([createOverlay(image), ...labelLayers]);
  let labelScale: number | undefined;
  function updateLabels() {
    const scale = Math.min(1, map.getZoomScale(map.getZoom(), labelReferenceZoom));
    if (scale === labelScale) return;
    labelScale = scale;
    labelElements.forEach(({ image: caption }) => { caption.style.transform = `scale(${scale})`; });
  }
  map.on('zoom', updateLabels);
  updateLabels();
  let villageOnly: boolean | undefined;
  let moving = false;
  let resizing = false;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;

  function setMoving(value: boolean) {
    if (moving === value) return;
    moving = value;
    updateSource();
  }

  function updateSource() {
    const requiredWidth = map.project(bounds.getSouthEast()).x - map.project(bounds.getNorthWest()).x;
    const bitmapIsSharp = requiredWidth * window.devicePixelRatio <= rasterWidth;
    const source = (moving || resizing || bitmapIsSharp ? rasterSources : sources)[Number(!!villageOnly)].src;
    if (image.src !== source) image.src = source;
  }

  function onResize() {
    resizing = true;
    updateSource();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizing = false;
      updateSource();
    }, 100);
  }
  const startMotion = () => setMoving(true);
  const endMotion = () => setMoving(false);
  map.on('movestart', startMotion);
  map.on('moveend', endMotion);
  map.on('resize', onResize);

  return {
    layer,
    setVillageOnly(value: boolean) {
      if (value === villageOnly) return;
      villageOnly = value;
      updateSource();
      labelElements.forEach(({ image: caption, context }) => { caption.style.visibility = value && context ? 'hidden' : ''; });
    },
    dispose() {
      map.off('resize', onResize);
      map.off('movestart', startMotion);
      map.off('moveend', endMotion);
      map.off('zoom', updateLabels);
      clearTimeout(resizeTimer);
      urls.forEach(url => URL.revokeObjectURL(url));
    },
  };
}
