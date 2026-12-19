/**
 * Utilidades para teñir un <model-viewer> con el color de filamento elegido.
 * Las usan el visor 3D y el modal de cámara, así los dos muestran exactamente lo mismo.
 */

const toRgba = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
};

// model-viewer espera colores lineales; los hex de la paleta están en sRGB.
const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** Guarda colores y texturas originales del archivo para poder volver a ellos. */
export function captureOriginals(viewer) {
  if (!viewer?.model) return null;
  return viewer.model.materials.map((m) => {
    const pbr = m.pbrMetallicRoughness;
    return {
      color: [...pbr.baseColorFactor],
      metallic: pbr.metallicFactor,
      roughness: pbr.roughnessFactor,
      texture: pbr.baseColorTexture?.texture ?? null,
    };
  });
}

/**
 * Aplica el color al modelo. Sin color (null) restaura el aspecto original del archivo.
 * materials: nombres de materiales a teñir (si se omite, todos).
 */
export function applyModelColor(viewer, colorHex, materials, originals) {
  if (!viewer?.model) return;

  if (!colorHex) {
    viewer.model.materials.forEach((material, i) => {
      const original = originals?.[i];
      if (!original) return;
      const pbr = material.pbrMetallicRoughness;
      pbr.setBaseColorFactor(original.color);
      pbr.setMetallicFactor(original.metallic);
      pbr.setRoughnessFactor(original.roughness);
      if (original.texture) pbr.baseColorTexture?.setTexture?.(original.texture);
    });
    return;
  }

  const [r, g, b, a] = toRgba(colorHex);
  const linear = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b), a];
  for (const material of viewer.model.materials) {
    if (materials?.length && !materials.includes(material.name)) continue;
    const pbr = material.pbrMetallicRoughness;
    pbr.setBaseColorFactor(linear);
    // Terminación de PLA mate.
    pbr.setMetallicFactor(0);
    pbr.setRoughnessFactor(0.72);
    // Sin textura de color, para que el tono elegido se vea parejo.
    pbr.baseColorTexture?.setTexture?.(null);
  }
}

export const formatCm = (meters) => {
  const cm = Math.round(meters * 1000) / 10; // redondeo a milímetros
  return cm.toLocaleString('es-AR', { maximumFractionDigits: 1 });
};
