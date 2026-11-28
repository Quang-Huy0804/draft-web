import type { Exhibit } from '@/lib/exhibition';

export const CEILING_HEIGHT = 5.65;
export const EYE_HEIGHT = 1.68;
export const WALL_WIDTH = 3.78;

export type WallSide = -1 | 1;

export type Hanging = {
  exhibit: Exhibit;
  thumbnail: string;
  distance: number;
  side: WallSide;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
};

type Corridor = { radius: number; length: number };

const openingFrames: readonly { scale: number; gapAfter: number; centerY: number }[] = [
  // Stagger both walls and leave a clear reading area beside the opening artworks.
  { scale: 1.98, gapAfter: 1.6, centerY: 1.79 },
  { scale: 2.35, gapAfter: 7.8, centerY: 1.73 },
  { scale: 2.08, gapAfter: 6.8, centerY: 1.88 },
  { scale: 2.55, gapAfter: 8.65, centerY: 1.88 },
];

export function corridorAngle(corridor: Corridor, distance: number) {
  return -(distance % corridor.length) / corridor.radius;
}

// Positive distance turns left. Positive offset moves to the visitor's right.
export function corridorPoint(corridor: Corridor, distance: number, offset: number) {
  const angle = corridorAngle(corridor, distance);
  const radius = corridor.radius + offset;
  return {
    x: radius * Math.cos(angle) - corridor.radius,
    z: radius * Math.sin(angle),
  };
}

export function corridorHeading(corridor: Corridor, distance: number) {
  return -corridorAngle(corridor, distance + 3.8);
}

export function nearestOccurrence(distance: number, near: number, period: number) {
  return distance + Math.round((near - distance) / period) * period;
}

export function placeHanging(
  corridor: Corridor,
  hanging: Pick<Hanging, 'exhibit' | 'thumbnail' | 'side' | 'width' | 'height' | 'y'>,
  distance: number,
): Hanging {
  return {
    ...hanging, distance,
    ...corridorPoint(corridor, distance, hanging.side * WALL_WIDTH),
    yaw: -corridorAngle(corridor, distance) - hanging.side * Math.PI / 2,
  };
}

// Adapted from Museum Engine's printSize (MIT, see museum-engine.LICENSE).
function printSize(aspect: number, scale: number): [number, number] {
  if (!aspect || !Number.isFinite(aspect)) return [scale, scale];
  return aspect >= 1 ? [scale, scale / aspect] : [scale * aspect, scale];
}

export function buildGallery(exhibits: readonly Exhibit[]) {
  const gaps = exhibits.map((_, index) => openingFrames[index]?.gapAfter ?? 7.6);
  const totalGap = gaps.reduce((total, gap) => total + gap, 0);
  const minimumLength = 2 * Math.PI * 50;
  const sectionLength = Math.max(62, totalGap);
  // Repeat the collection around the larger ring to keep the frames within view.
  const sections = Math.max(1, Math.round(minimumLength / sectionLength));
  const length = Math.max(minimumLength, sections * sectionLength);
  const exhibitionLength = length / sections;
  const corridor = { length, radius: length / (2 * Math.PI) };
  let distance = 4.68;
  const hangings: Hanging[] = exhibits.map((exhibit, index) => {
    const frame = openingFrames[index];
    const side = index % 2 === 0 ? -1 : 1;
    const photo = exhibit.photos[0];
    const [width, height] = printSize(photo.width / photo.height, frame?.scale ?? 2.7);
    const thumbnail = exhibit.thumbnail;
    const hanging = placeHanging(corridor, { exhibit, thumbnail, side, width, height, y: frame?.centerY ?? 1.88 }, distance);
    distance += gaps[index] * exhibitionLength / totalGap;
    return hanging;
  });

  return { ...corridor, sections, exhibitionLength, hangings };
}

export type GalleryLayout = ReturnType<typeof buildGallery>;
