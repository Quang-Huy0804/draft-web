import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createTourCamera, type GalleryMotionSettings } from './gallery-camera';
import { nearestOccurrence, placeHanging, type GalleryLayout } from './gallery-layout';
import { createGalleryWorld, FRAME_BORDER, pictureCenter } from './gallery-world';

type ViewerEvents = {
  onPick: (index: number, distance: number) => void;
  onTravel: (index: number) => void;
  onHover: (index: number, x: number, y: number) => void;
  onFramePosition: (position: { x: number; middle: number; bottom: number; halfWidth: number } | null) => void;
  onContextLost: () => void;
};

const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);

export function mountGallery(canvas: HTMLCanvasElement, layout: GalleryLayout, events: ViewerEvents, settings: GalleryMotionSettings) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.35 : 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  let disposed = false;
  let frame = 0;
  let previousTime = 0;
  let lastPositionUpdate = -Infinity;
  let automatic = false;
  let currentIndex = 0;

  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }

  const tour = createTourCamera(layout, invalidate, settings);
  const world = createGalleryWorld(layout, renderer.capabilities.getMaxAnisotropy(), invalidate);
  const studio = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .035);
  pmrem.dispose();
  studio.dispose();
  world.scene.environment = environment.texture;
  world.scene.environmentIntensity = .10;
  const { camera } = tour;
  const stacked = matchMedia('(max-width: 820px), (pointer: coarse)');
  const projection = new THREE.Vector3(0, 0, 1);
  const projectionTarget = projection.clone();
  const projected = new THREE.Vector3();
  let frameBounds: { center: THREE.Vector3; bottom: THREE.Vector3; right: THREE.Vector3 } | null = null;
  let detailOpen = false;

  function updateFraming() {
    if (detailOpen) events.onFramePosition(null);
    if (!detailOpen) projectionTarget.set(0, 0, 1);
    else if (stacked.matches) projectionTarget.set(0, .40, tour.fitArtwork(.70, .29));
    else projectionTarget.set(-.50, -.02, tour.fitArtwork(.42, .67));
    invalidate();
  }

  function showDetails(open: boolean) {
    detailOpen = open;
    if (!open) world.resetPhoto();
    clearHover();
    updateFraming();
  }

  function draw(time: number) {
    frame = 0;
    const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 1 / 60;
    const moving = tour.tick(delta);
    const reframing = tour.smoothMotion() && projection.distanceToSquared(projectionTarget) > .000001;
    if (reframing) projection.lerp(projectionTarget, 1 - Math.exp(-13 * delta));
    else projection.copy(projectionTarget);
    // Recompose the real 3D frame while keeping the camera aimed squarely at it.
    camera.zoom = projection.z;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -projection.x;
    camera.projectionMatrix.elements[9] = -projection.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    if (time - lastPositionUpdate > 130 || !moving) {
      lastPositionUpdate = time;
      world.updateSpotlights(camera.position.x, camera.position.z);
      if (!automatic) {
        let distance = Infinity;
        let nearest = currentIndex;
        const viewDistance = tour.distance + 3.2;
        layout.hangings.forEach((hanging, index) => {
          const depth = Math.abs(nearestOccurrence(hanging.distance, viewDistance, layout.exhibitionLength) - viewDistance);
          if (depth < distance) { distance = depth; nearest = index; }
        });
        if (nearest !== currentIndex) events.onTravel(currentIndex = nearest);
      }
    }
    renderer.render(world.scene, camera);
    if (detailOpen && frameBounds && !reframing && !moving) {
      projected.copy(frameBounds.center).project(camera);
      const x = (projected.x + 1) * 50;
      const middle = (1 - projected.y) * 50;
      const bottom = (1 - projected.copy(frameBounds.bottom).project(camera).y) * 50;
      const right = (projected.copy(frameBounds.right).project(camera).x + 1) * 50;
      events.onFramePosition({ x, middle, bottom, halfWidth: right - x });
    }
    previousTime = moving || reframing ? time : 0;
    if (moving || reframing) invalidate();
  }

  function resize() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    tour.resize(width, height);
    updateFraming();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const mouse = new THREE.Vector2();
  let drag: { id: number; x: number; y: number; distance: number } | null = null;
  let focusedIndex: number | null = null;

  function clearHover() {
    world.highlight(-1);
    events.onHover(-1, 0, 0);
    canvas.dataset.pointing = 'false';
    invalidate();
  }

  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    mouse.set(x / rect.width * 2 - 1, 1 - y / rect.height * 2);
    return { hit: world.pick(camera, mouse), x, y };
  }

  let inspecting = false;
  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || drag || detailOpen || (inspecting && focusedIndex === null)) return;
    canvas.focus({ preventScroll: true });
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (detailOpen) return;
    if (drag?.id === event.pointerId) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.distance += Math.hypot(dx, dy);
      if (drag.distance <= 5) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (inspecting) return;
      automatic = false;
      tour.turn(dx, event.pointerType === 'touch' ? 0 : dy);
      if (event.pointerType === 'touch') tour.advance(-dy * .034);
      canvas.dataset.dragging = 'true';
      clearHover();
    } else if (event.pointerType === 'mouse') {
      const { hit, x, y } = pick(event);
      const index = hit && (!inspecting || hit.index === focusedIndex) ? hit.index : -1;
      canvas.dataset.pointing = String(index >= 0);
      world.highlight(index);
      events.onHover(index, x, y);
      invalidate();
    }
  }

  function clearDrag() {
    drag = null;
    canvas.dataset.dragging = 'false';
  }

  function onPointerUp(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const click = drag.distance <= 5;
    clearDrag();
    if (click) {
      const { hit } = pick(event);
      if (hit && (!inspecting || hit.index === focusedIndex)) events.onPick(hit.index, hit.distance);
    }
  }

  function onWheel(event: WheelEvent) {
    if (inspecting || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    automatic = false;
    tour.advance(THREE.MathUtils.clamp(event.deltaY * unit * .014, -3.8, 3.8));
    clearHover();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (inspecting || event.metaKey || event.ctrlKey || event.altKey || !movementKeys.has(event.code)) return;
    event.preventDefault();
    automatic = false;
    tour.resumeManual();
    tour.keys.add(event.code);
    clearHover();
  }

  function onKeyUp(event: KeyboardEvent) { tour.keys.delete(event.code); }
  function clearKeys() { tour.keys.clear(); }
  function onContextLost(event: Event) {
    event.preventDefault();
    dispose();
    events.onContextLost();
  }

  const inputs = new AbortController();
  const { signal } = inputs;
  canvas.addEventListener('pointerdown', onPointerDown, { signal });
  canvas.addEventListener('pointermove', onPointerMove, { signal });
  canvas.addEventListener('pointerup', onPointerUp, { signal });
  canvas.addEventListener('pointerleave', clearHover, { signal });
  canvas.addEventListener('lostpointercapture', clearDrag, { signal });
  canvas.addEventListener('wheel', onWheel, { signal, passive: false });
  canvas.addEventListener('keydown', onKeyDown, { signal });
  window.addEventListener('keyup', onKeyUp, { signal });
  canvas.addEventListener('blur', clearKeys, { signal });
  window.addEventListener('blur', clearKeys, { signal });
  stacked.addEventListener('change', updateFraming, { signal });
  canvas.addEventListener('webglcontextlost', onContextLost, { signal });

  function focus(index: number, done?: () => void, distance?: number) {
    automatic = inspecting = true;
    focusedIndex = null;
    frameBounds = null;
    events.onFramePosition(null);
    world.resetPhoto();
    clearHover();
    const hanging = layout.hangings[index];
    tour.focus(hanging, () => {
      focusedIndex = index;
      const occurrence = nearestOccurrence(hanging.distance, tour.distance, layout.exhibitionLength);
      const placed = placeHanging(layout, hanging, occurrence);
      const center = pictureCenter(placed);
      const right = new THREE.Vector3(Math.cos(placed.yaw), 0, -Math.sin(placed.yaw));
      frameBounds = {
        center,
        bottom: center.clone().setY(center.y - hanging.height / 2 - FRAME_BORDER),
        right: right.multiplyScalar(hanging.width / 2 + FRAME_BORDER).add(center),
      };
      done?.();
    }, distance);
    updateFraming();
  }

  function exit(index: number) {
    inspecting = false;
    focusedIndex = null;
    frameBounds = null;
    events.onFramePosition(null);
    showDetails(false);
    currentIndex = index;
    tour.exit();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    inputs.abort();
    world.dispose();
    environment.dispose();
    renderer.dispose();
  }

  return { focus, showDetails, showPhoto: world.showPhoto, exit, dispose, setMotionSettings: tour.setMotionSettings };
}

export type GalleryViewer = ReturnType<typeof mountGallery>;
