import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import CameraPreviewModal from './CameraPreviewModal';
import { applyModelColor, captureOriginals, formatCm } from './modelColor';

/**
 * Visor 3D + "Ver en tu espacio" con <model-viewer> de Google.
 *
 * - Todo pasa dentro de la página: "Ver en tu pared / espacio" abre un modal con la
 *   cámara del celular y el modelo encima (CameraPreviewModal). No se usan los visores
 *   externos de Google (Scene Viewer) ni de Apple (Quick Look).
 * - Medidas reales: el .glb tiene que estar en metros; se muestran en cm.
 * - Color en tiempo real: se tiñen los materiales con el filamento elegido, en el visor
 *   y en el modal de cámara.
 * - En computadora se muestra un QR para abrir la página en el celular.
 *
 * La librería (~1 MB con three.js) se descarga recién cuando se abre el visor.
 */

// Celular o tablet: en esos equipos siempre se ofrece la cámara (nunca el QR).
// Si la cámara no está disponible, el propio modal lo explica y deja ver la pieza en 3D.
const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    // iPadOS se presenta como Mac, pero tiene pantalla táctil.
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
};

const ProductViewer3D = ({
  src,
  alt = 'Modelo 3D',
  poster,
  placement = 'floor',
  colorHex = null,
  materials = null,
  qrUrl,
  colors = [],
  selectedColorId = null,
  onColorChange,
}) => {
  const viewerRef = useRef(null);
  const originalsRef = useRef(null); // colores/texturas originales del archivo
  const [libReady, setLibReady] = useState(false);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [dimensions, setDimensions] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [hasCamera] = useState(isMobileDevice);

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
      originalsRef.current = captureOriginals(viewer);
      setStatus('ready');
      const size = viewer.getDimensions?.();
      if (size) setDimensions({ x: size.x, y: size.y, z: size.z });
    };
    const onError = () => setStatus('error');

    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    return () => {
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
    };
  }, [libReady, src]);

  // Color en tiempo real.
  useEffect(() => {
    if (status !== 'ready') return;
    applyModelColor(viewerRef.current, colorHex, materials, originalsRef.current);
  }, [status, colorHex, materials]);

  // QR para abrir la página en el celular (solo en computadora).
  useEffect(() => {
    if (status !== 'ready' || hasCamera) return;
    const url = qrUrl || window.location.href;
    QRCode.toDataURL(url, { margin: 1, width: 220, color: { dark: '#022c22', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [status, hasCamera, qrUrl]);

  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative min-h-0 flex-1">
        {libReady && (
          <model-viewer
            ref={viewerRef}
            src={src}
            alt={alt}
            poster={poster || undefined}
            camera-controls
            touch-action="pan-y"
            interaction-prompt="auto"
            shadow-intensity="1"
            shadow-softness="0.8"
            environment-image="neutral"
            exposure="1"
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          />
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
          {hasCamera ? (
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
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
                Escaneá el código con el celular para ver la pieza sobre tu mesa o pared con la
                cámara.
              </p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {cameraOpen && (
          <CameraPreviewModal
            src={src}
            alt={alt}
            placement={placement}
            materials={materials}
            colors={colors}
            selectedColorId={selectedColorId}
            onColorChange={onColorChange}
            onClose={() => setCameraOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductViewer3D;
