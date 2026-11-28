import * as THREE from 'three';
import { EYE_HEIGHT, WALL_WIDTH, corridorHeading, corridorPoint, nearestOccurrence, placeHanging, type GalleryLayout, type Hanging } from './gallery-layout';
import { pictureCenter, PRINT_OFFSET } from './gallery-world';

const TOUR_PITCH = .048;
const WALL_CLEARANCE = .42;

type Position = { distance: number; offset: number; height: number };
type Pose = { position: Position; rotation: THREE.Quaternion };
type Flight = { from: Pose; to: Pose; elapsed: number; duration: number; complete?: () => void };

export type GalleryMotionSettings = { speed: number; sensitivity: number; smoothing: boolean };

export function createTourCamera(layout: GalleryLayout, invalidate: () => void, settings: GalleryMotionSettings) {
  const camera = new THREE.PerspectiveCamera(53, 1, .045, 75);
  const probe = new THREE.PerspectiveCamera();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const aim = new THREE.Euler(0, 0, 0, 'YXZ');
  // Start in the middle of the aisle with room to see the first frame on each wall.
  const position: Position = { distance: -2.2, offset: 0, height: EYE_HEIGHT };
  let destination = { ...position };
  const keys = new Set<string>();
  let yaw = .066;
  let pitch = TOUR_PITCH;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let flight: Flight | null = null;
  let returnPose: Pose | null = null;
  let inspecting: Hanging | null = null;

  const smoothMotion = () => settings.smoothing && !reduced.matches;

  function applyPosition(target: THREE.Camera, location: Position) {
    const { x, z } = corridorPoint(layout, location.distance, location.offset);
    target.position.set(x, location.height, z);
  }

  function applyTourPose() {
    applyPosition(camera, position);
    camera.rotation.set(pitch, yaw + corridorHeading(layout, position.distance), 0, 'YXZ');
  }

  applyTourPose();

  function clampOffset(offset: number) {
    return THREE.MathUtils.clamp(offset, -WALL_WIDTH + WALL_CLEARANCE, WALL_WIDTH - WALL_CLEARANCE);
  }

  function syncInput() {
    destination = { ...position };
    aim.setFromQuaternion(camera.quaternion);
    const difference = aim.y - corridorHeading(layout, position.distance);
    yaw = targetYaw = Math.atan2(Math.sin(difference), Math.cos(difference));
    pitch = targetPitch = aim.x;
  }

  function capture(): Pose {
    return { position: { ...position }, rotation: camera.quaternion.clone() };
  }

  function fly(to: Pose, duration: number, complete?: () => void) {
    keys.clear();
    flight = { from: capture(), to, elapsed: 0, duration, complete };
    invalidate();
  }

  function inspectionOffset(hanging: Hanging) {
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const framing = Math.max(1.5, (hanging.height + .31) / (2 * halfHeight), (hanging.width + .31) / (2 * halfHeight * camera.aspect));
    const inset = PRINT_OFFSET + framing * 1.38;
    return clampOffset(hanging.side * (WALL_WIDTH - inset));
  }

  function fitArtwork(widthFraction: number, heightFraction: number) {
    if (!inspecting) return 1;
    const depth = WALL_WIDTH - inspecting.side * inspectionOffset(inspecting) - PRINT_OFFSET;
    const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth;
    return Math.min(
      1,
      widthFraction * visibleHeight * camera.aspect / (inspecting.width + .31),
      heightFraction * visibleHeight / (inspecting.height + .31),
    );
  }

  function face(hanging: Hanging, selectedDistance?: number): Pose {
    const location: Position = {
      distance: selectedDistance === undefined
        ? nearestOccurrence(hanging.distance, position.distance, layout.exhibitionLength)
        : nearestOccurrence(selectedDistance, position.distance, layout.length),
      offset: inspectionOffset(hanging),
      height: hanging.y,
    };
    applyPosition(probe, location);
    probe.lookAt(pictureCenter(placeHanging(layout, hanging, location.distance)));
    return { position: location, rotation: probe.quaternion.clone() };
  }

  function focus(hanging: Hanging, complete?: () => void, selectedDistance?: number) {
    returnPose ??= capture();
    inspecting = hanging;
    fly(face(hanging, selectedDistance), .78, complete);
  }

  function exit() {
    if (!returnPose) return;
    const previous = returnPose;
    inspecting = returnPose = null;
    previous.position.distance = nearestOccurrence(previous.position.distance, position.distance, layout.length);
    fly(previous, .72);
  }

  function resize(width: number, height: number) {
    camera.aspect = width / height;
    const horizontalHalfFov = THREE.MathUtils.degToRad(32);
    const minVerticalFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontalHalfFov) / camera.aspect));
    camera.fov = THREE.MathUtils.clamp(minVerticalFov, 63, 118);
    camera.updateProjectionMatrix();

    if (inspecting) {
      const to = face(inspecting, flight?.to.position.distance ?? position.distance);
      if (flight) flight.to = to;
      else {
        Object.assign(position, to.position);
        applyPosition(camera, position);
        camera.quaternion.copy(to.rotation);
        syncInput();
      }
    }
    invalidate();
  }

  function resumeManual() {
    if (inspecting) return false;
    if (flight) {
      flight = null;
      syncInput();
    }
    return true;
  }

  function advance(metres: number) {
    if (!resumeManual()) return;
    const distance = metres * settings.speed;
    destination.distance += distance;
    targetYaw = THREE.MathUtils.damp(targetYaw, 0, .29, Math.abs(distance));
    targetPitch = THREE.MathUtils.damp(targetPitch, TOUR_PITCH, .24, Math.abs(distance));
    invalidate();
  }

  function turn(dx: number, dy: number) {
    if (!resumeManual()) return;
    targetYaw -= dx * .0045 * settings.sensitivity;
    targetPitch = THREE.MathUtils.clamp(targetPitch - dy * .004 * settings.sensitivity, -.72, .68);
    invalidate();
  }

  function approach(target: Position, amount: number) {
    position.distance = THREE.MathUtils.lerp(position.distance, target.distance, amount);
    position.offset = THREE.MathUtils.lerp(position.offset, target.offset, amount);
    position.height = THREE.MathUtils.lerp(position.height, target.height, amount);
  }

  function tick(delta: number) {
    const smooth = smoothMotion();
    if (flight) {
      // Adapted from Museum Engine's inspect/return transition (MIT).
      const motion = flight;
      motion.elapsed += delta;
      const t = smooth ? Math.min(1, motion.elapsed / motion.duration) : 1;
      const eased = t * t * (3 - 2 * t);
      Object.assign(position, motion.from.position);
      approach(motion.to.position, eased);
      applyPosition(camera, position);
      camera.quaternion.slerpQuaternions(motion.from.rotation, motion.to.rotation, eased);
      if (t < 1) return true;
      flight = null;
      syncInput();
      motion.complete?.();
      return false;
    }
    if (inspecting) return false;

    const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'));
    const strafe = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
    if (forward || strafe) {
      const metres = delta * 2.5 * settings.speed / Math.max(1, Math.hypot(forward, strafe));
      destination.distance += forward * metres;
      destination.offset = clampOffset(destination.offset + strafe * metres);
    }

    const motion = Math.hypot(
      position.distance - destination.distance, position.offset - destination.offset, position.height - destination.height,
    ) > .002 || Math.abs(yaw - targetYaw) > .0005 || Math.abs(pitch - targetPitch) > .0005;
    if (motion && smooth) {
      approach(destination, 1 - Math.exp(-8 * delta));
      yaw = THREE.MathUtils.damp(yaw, targetYaw, 13, delta);
      pitch = THREE.MathUtils.damp(pitch, targetPitch, 13, delta);
    } else {
      Object.assign(position, destination);
      yaw = targetYaw;
      pitch = targetPitch;
    }
    applyTourPose();
    return (motion && smooth) || Boolean(forward || strafe);
  }

  function setMotionSettings(next: GalleryMotionSettings) {
    settings = next;
    invalidate();
  }

  return { camera, keys, resize, tick, advance, turn, focus, exit, resumeManual, setMotionSettings, fitArtwork, smoothMotion, get distance() { return position.distance; } };
}
