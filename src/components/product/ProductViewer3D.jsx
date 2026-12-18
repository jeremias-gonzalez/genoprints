import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Visor 3D + "Ver en tu espacio" (realidad aumentada) con <model-viewer> de Google.
 *
 * - Escala real: el .glb tiene que estar en metros. ar-scale="fixed" impide que el
 *   cliente agrande o achique la pieza en AR, así ve el tamaño verdadero.
 * - placement "floor" apoya la pieza en cualquier superficie horizontal
 *   (mesa, estante, escritorio); "wall" la cuelga en una pared.
 * - Color en tiempo real: se tiñen los materiales del modelo con el filamento elegido.
 *   En Android (WebXR) y en el visor 3D se ve al instante; en iPhone se toma el color
 *   elegido al momento de abrir la cámara.
 * - En computadora no hay AR: se muestra un QR para abrir la página en el celular.
 *
 * La librería (~1 MB con three.js) se descarga recién cuando se abre el visor.
 */

const toRgba = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
};

// model-viewer espera colores lineales; los hex de la paleta están en sRGB.
const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const formatCm = (meters) => {
  const cm = Math.round(meters * 1000) / 10; // redondeo a milímetros
  return cm.toLocaleString('es-AR', { maximumFractionDigits: 1 });
};

const ProductViewer3D = ({
  src,
  alt = 'Modelo 3D',
  poster,
  placement = 'floor',
  colorHex = null,
  materials = null,
  qrUrl,
}) => {
  const viewerRef = useRef(null);
  const originalsRef = useRef(null); // colores/texturas originales del archivo
  const [libReady, setLibReady] = useState(false);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [canAR, setCanAR] = useState(false);
  const [dimensions, setDimensions] = useState(null);
  const [arMessage, setArMessage] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Carga diferida de la librería.
  useEffect(() => {
    let cancelled = false;
    import('@google/model-viewer')
      .then(() => !cancelled && setLibReady(true))
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, []);

  // Eventos del visor.
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!libReady || !viewer) return undefined;

    const onLoad = () => {
      originalsRef.current = viewer.model.materials.map((m) => {
        const pbr = m.pbrMetallicRoughness;
        return {
          color: [...pbr.baseColorFactor],
          metallic: pbr.metallicFactor,
          roughness: pbr.roughnessFactor,
          texture: pbr.baseColorTexture?.texture ?? null,
        };
      });
      setStatus('ready');
      setCanAR(Boolean(viewer.canActivateAR));
      const size = viewer.getDimensions?.();
      if (size) setDimensions({ x: size.x, y: size.y, z: size.z });
    };
    const onError = () => setStatus('error');
    const onArStatus = (e) => {
      if (e.detail?.status === 'failed') {
        setArMessage('No pudimos abrir la cámara en este dispositivo. Probá con otro navegador o celular.');
      } else {
        setArMessage('');
      }
    };

    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    viewer.addEventListener('ar-status', onArStatus);
    return () => {
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
      viewer.removeEventListener('ar-status', onArStatus);
    };
  }, [libReady, src]);

  // Color en tiempo real.
  useEffect(() => {
    const viewer = viewerRef.current;
    if (status !== 'ready' || !viewer?.model) return;
    if (!colorHex) {
      // Sin color elegido: el modelo vuelve a como vino en el archivo.
      viewer.model.materials.forEach((material, i) => {
        const original = originalsRef.current?.[i];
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
  }, [status, colorHex, materials]);

  // QR para abrir la página en el celular (solo cuando no hay AR, o sea en computadora).
  useEffect(() => {
    if (status !== 'ready' || canAR) return;
    const url = qrUrl || window.location.href;
    QRCode.toDataURL(url, { margin: 1, width: 220, color: { dark: '#022c22', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [status, canAR, qrUrl]);

  const openAR = () => {
    setArMessage('');
    viewerRef.current?.activateAR?.();
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative min-h-0 flex-1">
        {libReady && (
          <model-viewer
            ref={viewerRef}
            src={src}
            alt={alt}
            poster={poster || undefined}
            ar
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="fixed"
            ar-placement={placement}
            camera-controls
            touch-action="pan-y"
            interaction-prompt="auto"
            shadow-intensity="1"
            shadow-softness="0.8"
            environment-image="neutral"
            exposure="1"
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          >
            {/* Ocultamos el botón propio de model-viewer: usamos el nuestro */}
            <span slot="ar-button" style={{ display: 'none' }} />
          </model-viewer>
        )}

        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-geno-700">
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-geno-100 border-t-geno-500" />
            <span className="text-sm font-medium">Cargando modelo 3D…</span>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-base font-semibold text-geno-900">Modelo 3D pendiente</p>
            <p className="text-sm text-geno-muted">
              No encontramos el archivo <span className="font-mono text-xs">{src}</span>
            </p>
          </div>
        )}

        {status === 'ready' && dimensions && (
          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-geno-900 ring-1 ring-geno-100 backdrop-blur">
            {formatCm(dimensions.x)} × {formatCm(dimensions.y)} × {formatCm(dimensions.z)} cm
          </div>
        )}
      </div>

      {status === 'ready' && (
        <div className="border-t border-geno-100 bg-white/80 px-4 py-3">
          {canAR ? (
            <button
              type="button"
              onClick={openAR}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-geno-700 text-sm font-semibold text-white transition-colors hover:bg-geno-800"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z M4 7.5l8 4.5 8-4.5 M12 12v9" />
              </svg>
              {placement === 'wall' ? 'Ver en tu pared' : 'Ver en tu espacio'}
            </button>
          ) : (
            <div className="flex items-center gap-4">
              {qrDataUrl && (
                <img src={qrDataUrl} alt="Código QR para abrir en el celular" className="h-20 w-20 shrink-0 rounded-lg ring-1 ring-geno-100" />
              )}
              <p className="text-sm leading-snug text-geno-muted">
                <span className="block font-semibold text-geno-900">Miralo en tu espacio</span>
                Escaneá el código con el celular para ver la pieza a tamaño real sobre tu mesa o
                pared.
              </p>
            </div>
          )}
          {arMessage && <p className="mt-2 text-center text-xs text-red-700">{arMessage}</p>}
        </div>
      )}
    </div>
  );
};

export default ProductViewer3D;
