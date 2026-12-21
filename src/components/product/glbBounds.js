/**
 * Medidas de una pieza a partir de su .glb, sin cargar el visor 3D.
 *
 * Lee solo el encabezado JSON del archivo (pide los primeros bytes con Range; si el servidor
 * no lo admite, descarga el archivo) y calcula la caja que ocupa la pieza usando los mínimos y
 * máximos de cada malla y las transformaciones de sus nodos. Devuelve metros { x, y, z }.
 */

const cache = new Map();

async function readGltfJson(url) {
  const head = await fetch(url, { headers: { Range: 'bytes=0-19' } });
  if (!head.ok) throw new Error(`glb ${head.status}`);
  let buf = await head.arrayBuffer();
  let view = new DataView(buf);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('no es un glb');

  const jsonLength = view.getUint32(12, true);
  if (buf.byteLength < 20 + jsonLength) {
    const res = await fetch(url, { headers: { Range: `bytes=0-${19 + jsonLength}` } });
    buf = await res.arrayBuffer();
    view = new DataView(buf);
  }
  const bytes = new Uint8Array(buf, 20, jsonLength);
  return JSON.parse(new TextDecoder().decode(bytes));
}

// Matrices 4x4 en orden de columnas, como glTF.
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function multiply(a, b) {
  const out = new Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      let sum = 0;
      for (let k = 0; k < 4; k += 1) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  }
  return out;
}

function nodeMatrix(node) {
  if (node.matrix) return node.matrix;
  const [tx, ty, tz] = node.translation || [0, 0, 0];
  const [x, y, z, w] = node.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale || [1, 1, 1];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

function computeBounds(gltf) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  const visit = (nodeIndex, parent) => {
    const node = gltf.nodes?.[nodeIndex];
    if (!node) return;
    const world = multiply(parent, nodeMatrix(node));
    const mesh = node.mesh != null ? gltf.meshes?.[node.mesh] : null;
    for (const prim of mesh?.primitives || []) {
      const acc = gltf.accessors?.[prim.attributes?.POSITION];
      if (!acc?.min || !acc?.max) continue;
      // Las 8 esquinas de la caja de la malla, llevadas al espacio de la escena.
      for (let i = 0; i < 8; i += 1) {
        const p = [i & 1 ? acc.max[0] : acc.min[0], i & 2 ? acc.max[1] : acc.min[1], i & 4 ? acc.max[2] : acc.min[2]];
        for (let a = 0; a < 3; a += 1) {
          const v = world[a] * p[0] + world[4 + a] * p[1] + world[8 + a] * p[2] + world[12 + a];
          if (v < min[a]) min[a] = v;
          if (v > max[a]) max[a] = v;
        }
      }
    }
    for (const child of node.children || []) visit(child, world);
  };

  const scene = gltf.scenes?.[gltf.scene ?? 0];
  const roots = scene?.nodes || (gltf.nodes || []).map((_, i) => i);
  roots.forEach((n) => visit(n, IDENTITY));
  if (!Number.isFinite(min[0])) return null;
  return { x: max[0] - min[0], y: max[1] - min[1], z: max[2] - min[2] };
}

export function getGlbDimensions(url) {
  if (!url) return Promise.resolve(null);
  if (!cache.has(url)) {
    cache.set(
      url,
      readGltfJson(url)
        .then(computeBounds)
        .catch(() => null)
    );
  }
  return cache.get(url);
}
