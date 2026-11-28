import * as THREE from 'three';
import { CEILING_HEIGHT, WALL_WIDTH, corridorAngle, corridorPoint, placeHanging, type GalleryLayout, type Hanging, type WallSide } from './gallery-layout';

export const PRINT_OFFSET = .167;
export const FRAME_BORDER = .155;
const CEILING_COLOR = '#151216';
const FLOOR_COLOR = '#4f4545';
const FLOOR_TEXTURE_SPAN = 4.15;
const LIGHT_ACCENT = '#ffd29a';
const COVE_LIGHT_COLOR = '#ffaf75';
const SPOT_COLOR = '#ffc486'; // Approximate sRGB white point for 3400 K.
const SPOT_INTENSITY = 265;
const PRINT_SPOT_GAIN = .98;
const PRINT_FILL = .55;
const PRINT_HOVER_FILL = .61;

function canvasTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function floorSurface(layout: GalleryLayout) {
  const columns = Math.ceil(layout.length / .25);
  const geometry = new THREE.PlaneGeometry(1, 1, columns, 34);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  const colors: number[] = [];

  for (let i = 0; i < position.count; i++) {
    const progress = uv.getX(i);
    const distance = layout.length * progress;
    const floorEdge = WALL_WIDTH + .16;
    const offset = THREE.MathUtils.lerp(-floorEdge, floorEdge, uv.getY(i));
    const { x, z } = corridorPoint(layout, distance, offset);
    position.setXYZ(i, x, 0, z);
    uv.setXY(i, x / FLOOR_TEXTURE_SPAN, z / FLOOR_TEXTURE_SPAN);
    const edgeDistance = Math.abs(WALL_WIDTH - Math.abs(offset));
    const contact = Math.exp(-edgeDistance * 3.05);
    const shade = 1 - .24 * contact - .11 * (offset / floorEdge) ** 2;
    colors.push(shade, shade, shade);
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function paintedSurface(layout: GalleryLayout, side?: WallSide, bottom = 0, top = CEILING_HEIGHT, inset = 0) {
  const geometry = new THREE.PlaneGeometry(1, 1, Math.ceil(layout.length / .25), 1);
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < positions.count; i++) {
    const distance = layout.length * uv.getX(i);
    const v = uv.getY(i);
    if (side === undefined) {
      const edge = WALL_WIDTH + .16;
      const { x, z } = corridorPoint(layout, distance, THREE.MathUtils.lerp(-edge, edge, v));
      positions.setXYZ(i, x, CEILING_HEIGHT, z);
      normals.setXYZ(i, 0, -1, 0);
    } else {
      const angle = corridorAngle(layout, distance);
      const { x, z } = corridorPoint(layout, distance, side * (WALL_WIDTH - inset));
      positions.setXYZ(i, x, THREE.MathUtils.lerp(bottom, top, v), z);
      normals.setXYZ(i, Math.cos(angle), 0, Math.sin(angle));
    }
  }
  return geometry;
}

function coveFalloff(stops: [number, string][]) {
  return canvasTexture(8, 256, context => {
    const gradient = context.createLinearGradient(0, 0, 0, 256);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 8, 256);
  });
}

function spotlightFalloff() {
  const width = 256;
  const pixels = new Uint8Array(width * 4);
  for (let column = 0; column < width; column++) {
    // Feather the beam sideways while the spotlight sets its vertical falloff.
    const offset = Math.abs((column + .5) / width * 2 - 1);
    const light = Math.round(255 * (1 - THREE.MathUtils.smoothstep(offset, .18, .84)));
    pixels.set([light, light, light, 255], column * 4);
  }
  const texture = new THREE.DataTexture(pixels, width, 1);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function spillTexture() {
  return canvasTexture(128, 128, context => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 63);
    gradient.addColorStop(0, '#ffffff24');
    gradient.addColorStop(.3, '#ffffff18');
    gradient.addColorStop(.7, '#ffffff05');
    gradient.addColorStop(1, '#ffffff00');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  });
}

function frameShadow() {
  return canvasTexture(128, 128, context => {
    const image = context.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const dx = Math.max(0, Math.abs(x - 61) - 47);
        const dy = Math.max(0, Math.abs(y - 68) - 46);
        const index = (y * 128 + x) * 4;
        image.data[index] = 20;
        image.data[index + 1] = 14;
        image.data[index + 2] = 12;
        image.data[index + 3] = Math.round(104 * Math.exp(-(dx * dx + dy * dy) / 30));
      }
    }
    context.putImageData(image, 0, 0);
  });
}

function walnutNormal(image: CanvasImageSource) {
  const size = 256;
  const normal = canvasTexture(size, size, context => {
    context.drawImage(image, 0, 0, size, size);
    const grain = context.getImageData(0, 0, size, size).data;
    const pixels = context.createImageData(size, size);
    const grainAt = (x: number, y: number) => {
      const column = (x + size) % size;
      const row = (y + size) % size;
      return grain[(row * size + column) * 4 + 1];
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (grainAt(x - 1, y) - grainAt(x + 1, y)) / 52;
        const dy = (grainAt(x, y + 1) - grainAt(x, y - 1)) / 52;
        const length = Math.hypot(dx, dy, 1);
        const index = (y * size + x) * 4;
        pixels.data[index] = 127.5 * (1 + dx / length);
        pixels.data[index + 1] = 127.5 * (1 + dy / length);
        pixels.data[index + 2] = 127.5 * (1 + 1 / length);
        pixels.data[index + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
  });
  normal.colorSpace = THREE.NoColorSpace;
  return normal;
}

function artworkSpot(hanging: Hanging) {
  const center = pictureCenter(hanging);
  const target = center.clone();
  target.y += .08;
  const inward = new THREE.Vector3(Math.sin(hanging.yaw), 0, Math.cos(hanging.yaw));
  const source = target.clone().addScaledVector(inward, 2.65);
  source.y = CEILING_HEIGHT - .32;
  const direction = target.clone().sub(source).normalize();
  const tangent = new THREE.Vector3(Math.cos(hanging.yaw), 0, -Math.sin(hanging.yaw));
  let angle = 0;
  for (const side of [-1, 1]) {
    for (const height of [-1, 1]) {
      const corner = center.clone().addScaledVector(tangent, side * (hanging.width / 2 + FRAME_BORDER));
      corner.y += height * (hanging.height / 2 + FRAME_BORDER);
      angle = Math.max(angle, direction.angleTo(corner.sub(source)));
    }
  }
  const spill = center.clone().addScaledVector(inward, .62);
  spill.y = .003;
  return { source, target, direction, angle: angle + .21, spill, spillYaw: hanging.yaw + hanging.side * Math.PI / 2 };
}

// Limit the amber cast on the print, especially on cobalt-blue pigments.
const printLighting = THREE.ShaderChunk.lights_fragment_begin.replace(
  '#undef SPOT_LIGHT_MAP_INDEX',
  `#undef SPOT_LIGHT_MAP_INDEX
  {
    float spotLuminance = dot( directLight.color, vec3( 0.2126, 0.7152, 0.0722 ) );
    float blueRatio = diffuseColor.b / max( diffuseColor.r, EPSILON );
    float warmth = mix( 0.25, 0.04, smoothstep( 0.92, 1.22, blueRatio ) );
    directLight.color = mix( vec3( spotLuminance ), directLight.color, warmth ) * ${PRINT_SPOT_GAIN};
  }`,
);

function frameGeometry(width: number, height: number) {
  // Cross section of each mitred walnut rail.
  const profile = [
    { inset: 0, depth: .033 },
    { inset: 0, depth: .134 },
    { inset: .011, depth: .169 },
    { inset: .046, depth: .176 },
    { inset: .064, depth: .151 },
  ];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const positions: number[] = [];
  const uv: number[] = [];
  for (let side = 0; side < corners.length; side++) {
    const length = side % 2 === 0 ? width : height;
    for (let step = 0; step < profile.length - 1; step++) {
      for (const [inner, end] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
        const { inset, depth } = profile[step + inner];
        const [x, y] = corners[(side + end) % corners.length];
        positions.push(x * (width / 2 - inset), y * (height / 2 - inset), depth);
        uv.push(side * .18 + inset / .28, (end ? length - inset : inset) / 1.1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}

export function createGalleryWorld(layout: GalleryLayout, maxAnisotropy: number, invalidate: () => void) {
  const anisotropy = Math.min(maxAnisotropy, 4);
  const floorAnisotropy = Math.min(maxAnisotropy, 12);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CEILING_COLOR);
  scene.fog = new THREE.Fog('#211817', 29, 46);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const instances: THREE.InstancedMesh[] = [];
  const keepGeometry = <T extends THREE.BufferGeometry>(value: T) => { geometries.push(value); return value; };
  const keepMaterial = <T extends THREE.Material>(value: T) => { materials.push(value); return value; };
  const keepTexture = <T extends THREE.Texture>(value: T) => { textures.push(value); return value; };
  const plane = keepGeometry(new THREE.PlaneGeometry(1, 1));
  const corridor = new THREE.Group();
  const loader = new THREE.TextureLoader();
  let disposed = false;

  function loadMap(file: string, assign: (texture: THREE.Texture) => void) {
    loader.load('/media/trien-lam/materials/' + file + '.webp', texture => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = anisotropy;
      assign(texture);
      invalidate();
    });
  }

  function orientFloorTexture(texture: THREE.Texture) {
    texture.anisotropy = floorAnisotropy;
    texture.repeat.set(1.14, .88);
    texture.rotation = Math.PI / 6;
    texture.updateMatrix();
  }

  // Warm bounced light lifts the plaster between the spotlight pools.
  const wallGlow = keepTexture(coveFalloff([
    [0, COVE_LIGHT_COLOR], [.013, '#d99a65'], [.04, '#976a4c'], [.09, '#5a4437'],
    [.21, '#442f2a'], [.33, '#4b342c'], [.43, '#69493d'], [.52, '#68473b'],
    [.67, '#543b34'], [.85, '#4e372e'], [.97, '#433029'], [1, '#36251f'],
  ]));
  wallGlow.channel = 1;
  const wallPaint = keepMaterial(new THREE.MeshStandardMaterial({
    color: '#584334', side: THREE.DoubleSide, roughness: .90, metalness: 0,
    normalScale: new THREE.Vector2(.10, .10), toneMapped: false,
    emissive: '#ffffff', emissiveIntensity: .18, emissiveMap: wallGlow,
  }));
  const ceilingPaint = keepMaterial(new THREE.MeshStandardMaterial({
    color: CEILING_COLOR, side: THREE.DoubleSide, roughness: .95, metalness: 0, toneMapped: false,
    emissive: '#ffffff', emissiveIntensity: .24,
    emissiveMap: keepTexture(coveFalloff([
      [0, '#915b38'], [.022, '#64402d'], [.07, '#392925'], [.17, '#251d29'],
      [.83, '#251d29'], [.93, '#392925'], [.978, '#64402d'], [1, '#915b38'],
    ])),
  }));
  const cove = keepMaterial(new THREE.MeshBasicMaterial({
    color: new THREE.Color(COVE_LIGHT_COLOR).multiplyScalar(.83), side: THREE.DoubleSide, toneMapped: false,
  }));
  // Balance the new albedo against the shaded floor's #362f2f reference.
  const floorTint = new THREE.Color(1.008, .920, 1.114);
  const floor = keepMaterial(new THREE.MeshStandardMaterial({
    color: FLOOR_COLOR, roughness: .75, metalness: 0, normalScale: new THREE.Vector2(.24, .24),
    emissive: FLOOR_COLOR, emissiveIntensity: .12,
    vertexColors: true, side: THREE.DoubleSide, toneMapped: false,
  }));
  const walls: THREE.Mesh[] = [];
  corridor.add(new THREE.Mesh(keepGeometry(floorSurface(layout)), floor));
  for (const side of [-1, 1] as const) {
    const geometry = keepGeometry(paintedSurface(layout, side));
    const uv = geometry.getAttribute('uv');
    geometry.setAttribute('uv1', uv.clone());
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * Math.round(layout.length / 1.4), uv.getY(i) * CEILING_HEIGHT / 1.4);
    }
    const wall = new THREE.Mesh(geometry, wallPaint);
    walls.push(wall);
    corridor.add(wall);
    const edge = keepGeometry(paintedSurface(layout, side, CEILING_HEIGHT - .027, CEILING_HEIGHT - .01, .012));
    corridor.add(new THREE.Mesh(edge, cove));
  }
  corridor.add(new THREE.Mesh(keepGeometry(paintedSurface(layout)), ceilingPaint));

  const fixtureColumns = [-1.23, 1.23];
  const fixtureRows = Math.round(layout.length / 4.4);
  const fixtureCount = fixtureRows * fixtureColumns.length;
  const recess = keepMaterial(new THREE.MeshBasicMaterial({ color: '#151419' }));
  const lamp = keepMaterial(new THREE.MeshBasicMaterial({ color: '#a5937b', toneMapped: false }));
  const fixtures = new THREE.InstancedMesh(keepGeometry(new THREE.CircleGeometry(.055, 16)), recess, fixtureCount);
  const lenses = new THREE.InstancedMesh(keepGeometry(new THREE.CircleGeometry(.021, 12)), lamp, fixtureCount);
  const transform = new THREE.Object3D();
  transform.rotation.x = Math.PI / 2;
  for (let row = 0; row < fixtureRows; row++) {
    for (const [column, offset] of fixtureColumns.entries()) {
      const distance = (row + .2 + (column % 2) * .45) * layout.length / fixtureRows;
      const index = row * fixtureColumns.length + column;
      const { x, z } = corridorPoint(layout, distance, offset);
      transform.position.set(x, CEILING_HEIGHT - .008, z);
      transform.updateMatrix();
      fixtures.setMatrixAt(index, transform.matrix);
      transform.position.y -= .003;
      transform.updateMatrix();
      lenses.setMatrixAt(index, transform.matrix);
    }
  }
  instances.push(fixtures, lenses);
  corridor.add(fixtures, lenses);

  const placements = layout.hangings.map(hanging => Array.from({ length: layout.sections }, (_, section) => (
    placeHanging(layout, hanging, hanging.distance + section * layout.exhibitionLength)
  )));
  const artworkSpots = placements.flatMap(artworks => artworks.map(artworkSpot));
  const spillMaterial = keepMaterial(new THREE.MeshBasicMaterial({
    color: LIGHT_ACCENT, map: keepTexture(spillTexture()), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
  if (artworkSpots.length) {
    const housing = keepMaterial(new THREE.MeshStandardMaterial({ color: '#2c2929', roughness: .53, metalness: .32 }));
    const glass = keepMaterial(new THREE.MeshBasicMaterial({ color: LIGHT_ACCENT, toneMapped: false }));
    const stems = new THREE.InstancedMesh(keepGeometry(new THREE.CylinderGeometry(.041, .041, .19, 12)), housing, artworkSpots.length);
    const barrels = new THREE.InstancedMesh(keepGeometry(new THREE.CylinderGeometry(.083, .106, .24, 20)), housing, artworkSpots.length);
    const spotlightLenses = new THREE.InstancedMesh(keepGeometry(new THREE.CircleGeometry(.087, 20)), glass, artworkSpots.length);
    const floorSpill = new THREE.InstancedMesh(plane, spillMaterial, artworkSpots.length);
    const down = new THREE.Vector3(0, -1, 0);
    const front = new THREE.Vector3(0, 0, 1);
    for (const [index, spot] of artworkSpots.entries()) {
      transform.scale.set(1, 1, 1);
      transform.position.copy(spot.source).addScaledVector(spot.direction, -.175);
      transform.position.y = CEILING_HEIGHT - .094;
      transform.rotation.set(0, 0, 0);
      transform.updateMatrix();
      stems.setMatrixAt(index, transform.matrix);
      transform.position.copy(spot.source).addScaledVector(spot.direction, -.12);
      transform.quaternion.setFromUnitVectors(down, spot.direction);
      transform.updateMatrix();
      barrels.setMatrixAt(index, transform.matrix);
      transform.position.copy(spot.source).addScaledVector(spot.direction, .001);
      transform.quaternion.setFromUnitVectors(front, spot.direction);
      transform.updateMatrix();
      spotlightLenses.setMatrixAt(index, transform.matrix);
      transform.position.copy(spot.spill);
      transform.rotation.set(-Math.PI / 2, spot.spillYaw, 0, 'YXZ');
      transform.scale.set(3.4, 4.1, 1);
      transform.updateMatrix();
      floorSpill.setMatrixAt(index, transform.matrix);
    }
    instances.push(stems, barrels, spotlightLenses, floorSpill);
    corridor.add(stems, barrels, spotlightLenses, floorSpill);
  }

  scene.add(corridor);

  const ambient = new THREE.HemisphereLight('#ededed', '#6b6b6b', .48);
  scene.add(ambient);

  // Reuse a fixed set of lights for the artworks near the visitor.
  const spotFalloff = keepTexture(spotlightFalloff());
  const lights = Array.from({ length: Math.min(8, artworkSpots.length) }, () => {
    const light = new THREE.SpotLight(SPOT_COLOR, SPOT_INTENSITY, 8.5, Math.PI / 6, 1, 2);
    light.map = spotFalloff;
    scene.add(light, light.target);
    return light;
  });
  const nearbySpots = artworkSpots.map(spot => ({ spot, distance: 0 }));

  function updateSpotlights(x: number, z: number) {
    for (const nearby of nearbySpots) {
      nearby.distance = Math.hypot(nearby.spot.source.x - x, nearby.spot.source.z - z);
    }
    nearbySpots.sort((left, right) => left.distance - right.distance);
    for (const [index, light] of lights.entries()) {
      const { spot, distance } = nearbySpots[index];
      light.angle = spot.angle;
      light.intensity = SPOT_INTENSITY * (1 - THREE.MathUtils.smoothstep(distance, 16, 25));
      light.position.copy(spot.source);
      light.target.position.copy(spot.target);
    }
  }

  const frame = keepMaterial(new THREE.MeshStandardMaterial({
    color: '#50321e', roughness: .65, metalness: 0, normalScale: new THREE.Vector2(.10, .10), toneMapped: false,
  }));
  const lip = keepMaterial(new THREE.MeshStandardMaterial({ color: '#9c6d42', roughness: .65 }));
  const mount = keepMaterial(new THREE.MeshStandardMaterial({ color: '#cabbab', roughness: .92 }));
  const paper = keepMaterial(new THREE.MeshStandardMaterial({ color: '#60594f', roughness: .95 }));
  const shadow = keepMaterial(new THREE.MeshBasicMaterial({
    map: keepTexture(frameShadow()), transparent: true, depthWrite: false,
  }));
  const picks: THREE.Mesh[] = [];
  const mounts = placements.map((copies, index) => {
    const hanging = layout.hangings[index];
    const width = hanging.width + FRAME_BORDER * 2;
    const height = hanging.height + FRAME_BORDER * 2;
    const rails = keepGeometry(frameGeometry(width, height));
    const images = copies.map(copy => {
      const group = new THREE.Group();
      group.position.set(copy.x, copy.y, copy.z);
      group.rotation.y = copy.yaw;
      const add = (geometry: THREE.BufferGeometry, material: THREE.Material, w: number, h: number, spacing: number) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.scale.set(w, h, 1);
        mesh.position.z = spacing;
        group.add(mesh);
        return mesh;
      };

      add(plane, shadow, width * 1.17, height * 1.2, .07).renderOrder = 2;
      add(rails, frame, 1, 1, 0);
      const backing = add(plane, lip, width - .094, height - .094, .159);
      backing.userData.index = index;
      backing.userData.distance = copy.distance;
      picks.push(backing);
      add(plane, mount, width - .151, height - .151, .163);
      const image = add(plane, paper, hanging.width, hanging.height, PRINT_OFFSET);
      scene.add(group);
      return image;
    });
    return { images, hanging, material: null as THREE.MeshLambertMaterial | null };
  });

  const raycaster = new THREE.Raycaster();
  raycaster.far = 42;
  let highlighted = -1;

  function printMaterial(texture: THREE.Texture, index: number) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    const material = new THREE.MeshLambertMaterial({
      map: texture, color: new THREE.Color(.4, .4, .4), toneMapped: false,
      emissiveMap: texture, emissive: '#ffffff',
      emissiveIntensity: index === highlighted ? PRINT_HOVER_FILL : PRINT_FILL,
    });
    material.onBeforeCompile = shader => {
      // Roll off the brightest paper and glaze highlights without shifting hue.
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <lights_fragment_begin>', printLighting)
        .replace('#include <opaque_fragment>', `
          const float highlightStart = 0.66;
          const float highlightRange = 0.20;
          float peak = max3( outgoingLight );
          float excess = max( peak - highlightStart, 0.0 );
          float compressedPeak = peak - excess + highlightRange * excess / ( highlightRange + excess );
          outgoingLight *= compressedPeak / max( peak, EPSILON );
          #include <opaque_fragment>
        `);
    };
    return material;
  }

  let photoRequest = 0;
  let alternate: { index: number; texture: THREE.Texture; material: THREE.MeshLambertMaterial } | null = null;

  function restorePrint() {
    if (!alternate) return;
    const { index, texture, material } = alternate;
    const entry = mounts[index];
    for (const image of entry.images) {
      image.material = entry.material ?? paper;
      image.scale.set(entry.hanging.width, entry.hanging.height, 1);
    }
    texture.dispose();
    material.dispose();
    alternate = null;
    invalidate();
  }

  function resetPhoto() {
    photoRequest += 1;
    restorePrint();
  }

  function showPhoto(index: number, photoIndex: number): Promise<boolean> {
    if (photoIndex === 0) {
      resetPhoto();
      return Promise.resolve(true);
    }
    const entry = mounts[index];
    const photo = entry.hanging.exhibit.photos[photoIndex];
    const request = ++photoRequest;
    return new Promise(resolve => {
      loader.load(photo.src, texture => {
        if (disposed || request !== photoRequest) {
          texture.dispose();
          resolve(false);
          return;
        }
        restorePrint();
        const material = printMaterial(texture, index);
        alternate = { index, texture, material };
        const aspect = photo.width / photo.height;
        const width = Math.min(entry.hanging.width, entry.hanging.height * aspect);
        for (const image of entry.images) {
          image.material = material;
          image.scale.set(width, width / aspect, 1);
        }
        invalidate();
        resolve(true);
      }, undefined, () => resolve(false));
    });
  }

  // Load the small prints once. Every repeat along the corridor shares the same texture.
  function loadPrints() {
    for (const [index, entry] of mounts.entries()) {
      loader.load(entry.hanging.thumbnail, texture => {
        if (disposed) {
          texture.dispose();
          return;
        }
        keepTexture(texture);
        const material = entry.material = keepMaterial(printMaterial(texture, index));
        if (alternate?.index !== index) entry.images.forEach(image => { image.material = material; });
        invalidate();
      });
    }
  }

  function loadSurfaceMaps() {
    loadMap('floor-soft-mottle-color', texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      orientFloorTexture(texture);
      floor.color.copy(floorTint);
      floor.emissive.copy(floorTint);
      floor.emissiveMap = floor.map = keepTexture(texture);
      floor.needsUpdate = true;
      // Sample the same world-space grain under each spotlight's reflected pool.
      spillMaterial.onBeforeCompile = shader => {
        shader.uniforms.floorMap = { value: texture };
        shader.uniforms.floorUvTransform = { value: texture.matrix };
        shader.vertexShader = 'uniform mat3 floorUvTransform;\nvarying vec2 vFloorUv;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec4 floorWorldPosition = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
          vFloorUv = (floorUvTransform * vec3(floorWorldPosition.xz / ${FLOOR_TEXTURE_SPAN}, 1.0)).xy;`,
        );
        shader.fragmentShader = 'uniform sampler2D floorMap;\nvarying vec2 vFloorUv;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          vec3 floorColor = texture2D(floorMap, vFloorUv).rgb;
          float floorLuma = dot(floorColor, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb *= mix(0.58, 1.42, smoothstep(0.0, 0.128, floorLuma));`,
        );
      };
      spillMaterial.needsUpdate = true;
    });
    loadMap('floor-mottled-normal', texture => {
      orientFloorTexture(texture);
      floor.normalMap = keepTexture(texture);
      floor.needsUpdate = true;
    });
    loadMap('stone-normal', texture => {
      wallPaint.normalMap = keepTexture(texture);
      wallPaint.needsUpdate = true;
    });
    loadMap('walnut-color', texture => {
      const normal = walnutNormal(texture.image);
      texture.dispose();
      normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
      normal.anisotropy = anisotropy;
      frame.normalMap = keepTexture(normal);
      frame.needsUpdate = true;
    });
  }
  loadPrints();
  loadSurfaceMaps();

  function pick(camera: THREE.Camera, mouse: THREE.Vector2) {
    raycaster.setFromCamera(mouse, camera);
    const target = raycaster.intersectObjects(picks, false)[0];
    if (!target) return null;
    const occluder = raycaster.intersectObjects(walls, false)[0];
    if (occluder && occluder.distance < target.distance) return null;
    return { index: target.object.userData.index as number, distance: target.object.userData.distance as number };
  }

  function highlight(index: number) {
    if (highlighted === index) return;
    const previous = mounts[highlighted]?.material;
    const current = mounts[index]?.material;
    if (previous) previous.emissiveIntensity = PRINT_FILL;
    if (current) current.emissiveIntensity = PRINT_HOVER_FILL;
    if (alternate) alternate.material.emissiveIntensity = index === alternate.index ? PRINT_HOVER_FILL : PRINT_FILL;
    highlighted = index;
  }

  function dispose() {
    disposed = true;
    resetPhoto();
    instances.forEach(instance => instance.dispose());
    lights.forEach(light => light.dispose());
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    scene.clear();
  }

  return { scene, updateSpotlights, pick, highlight, showPhoto, resetPhoto, dispose };
}

export function pictureCenter(hanging: Hanging) {
  return new THREE.Vector3(hanging.x + Math.sin(hanging.yaw) * PRINT_OFFSET, hanging.y, hanging.z + Math.cos(hanging.yaw) * PRINT_OFFSET);
}
