import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { applyModelColor, captureOriginals, formatCm } from './modelColor';

/**
 * "Ver en tu espacio" sin salir de la página.
 *
 * Abre un modal que ocupa el 90% de la pantalla, pide permiso de cámara en el propio
 * navegador y muestra lo que ve la cámara trasera con el modelo 3D encima.
 * El cliente gira la pieza con un dedo, la mueve con dos y la acerca o aleja pellizcando,
 * y cambia el color en vivo.
 *
 * No usa los visores externos de Google ni de Apple: todo pasa dentro de la web.
 * Por eso la pieza no queda anclada a la superficie y el tamaño en pantalla es aproximado;
 * las medidas reales se muestran arriba.
 *
 * Se monta solo cuando está abierto (con AnimatePresence en el padre).
 */
const CameraPreviewModal = ({
  src,
  alt,
  placement = 'floor',
  materials = null,
  colors = [],
  selectedColorId = null,
  onColorChange,
  onClose,
}) => {
  const videoRef = useRef(null);
  const viewerRef = useRef(null);
  const streamRef = useRef(null);
  const originalsRef = useRef(null);
  const [camera, setCamera] = useState('requesting'); // requesting | live | denied | unavailable
  const [modelReady, setModelReady] = useState(false);
  const [dimensions, setDimensions] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const selectedColor = colors.find((c) => c.id === selectedColorId) || null;
  const isWall = placement === 'wall';

  // Cámara trasera del celular.
  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamera('unavailable');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCamera('live');
      } catch (err) {
        if (cancelled) return;
        const denied = err?.name === 'NotAllowedError' || err?.name === 'SecurityError';
        setCamera(denied ? 'denied' : 'unavailable');
      }
    };
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [attempt]);

  // Bloquea el scroll de la página y permite cerrar con Escape.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Modelo cargado: guarda el aspecto original y lee las medidas.
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return undefined;
    const onLoad = () => {
      originalsRef.current = captureOriginals(viewer);
      const size = viewer.getDimensions?.();
      if (size) setDimensions({ x: size.x, y: size.y, z: size.z });
      setModelReady(true);
    };
    if (viewer.loaded) onLoad();
    viewer.addEventListener('load', onLoad);
    return () => viewer.removeEventListener('load', onLoad);
  }, [src]);

  // Color en vivo.
  useEffect(() => {
    if (!modelReady) return;
    applyModelColor(viewerRef.current, selectedColor?.hex ?? null, materials, originalsRef.current);
  }, [modelReady, selectedColor?.hex, materials]);

  const retry = () => {
    setCamera('requesting');
    setAttempt((n) => n + 1);
  };

  return createPortal(
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={isWall ? 'Ver en tu pared' : 'Ver en tu espacio'}>
      <motion.button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/55"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        className="absolute inset-x-0 bottom-0 mx-auto h-[90svh] max-w-3xl overflow-hidden rounded-t-[28px] bg-geno-900"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 32 }}
      >
        {/* Cámara */}
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            camera === 'live' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {camera !== 'live' && (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_30%,#065f46_0%,#022c22_70%)]" />
        )}

        {/* Modelo 3D sobre la cámara */}
        <model-viewer
          ref={viewerRef}
          src={src}
          alt={alt}
          camera-controls
          touch-action="none"
          interaction-prompt="none"
          /* Arranca más lejos para que la pieza no tape la cámara; se acerca pellizcando. */
          camera-orbit={isWall ? '0deg 90deg 230%' : '25deg 72deg 230%'}
          max-camera-orbit="auto auto 600%"
          min-camera-orbit="auto auto 40%"
          shadow-intensity={isWall ? '0.4' : '1.2'}
          shadow-softness="0.9"
          environment-image="neutral"
          exposure="1.05"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: 'transparent' }}
        />

        {/* Barra superior */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/50" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-white">{isWall ? 'En tu pared' : 'En tu espacio'}</p>
              {dimensions && (
                <p className="mt-0.5 text-sm text-white/85">
                  Mide {formatCm(dimensions.x)} × {formatCm(dimensions.y)} × {formatCm(dimensions.z)} cm
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-geno-900 backdrop-blur transition-colors hover:bg-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden="true">
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Estados de la cámara */}
        {camera === 'requesting' && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-8 text-center">
            <p className="text-base font-semibold text-white">Activando la cámara…</p>
            <p className="mt-1 text-sm text-white/80">Si el navegador te pregunta, tocá “Permitir”.</p>
          </div>
        )}
        {(camera === 'denied' || camera === 'unavailable') && (
          <div className="absolute inset-x-4 top-24 rounded-2xl bg-white/95 p-4 text-center shadow-lg backdrop-blur">
            <p className="text-sm font-semibold text-geno-900">
              {camera === 'denied' ? 'Necesitamos permiso para usar la cámara' : 'No encontramos una cámara disponible'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-geno-muted">
              {camera === 'denied'
                ? 'Habilitala en los permisos del sitio (el ícono junto a la dirección web) y volvé a intentar. Mientras tanto podés ver la pieza en 3D.'
                : 'Podés seguir viendo la pieza en 3D y cambiarle el color.'}
            </p>
            {camera === 'denied' && (
              <button
                type="button"
                onClick={retry}
                className="mt-3 h-10 rounded-full bg-geno-700 px-5 text-sm font-semibold text-white"
              >
                Volver a intentar
              </button>
            )}
          </div>
        )}

        {/* Barra inferior: colores y ayuda */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-12">
          {colors.length > 0 && (
            <div className="mb-3">
              <p className="mb-2 text-center text-sm font-medium text-white">
                Color: {selectedColor?.name ?? 'original'}
              </p>
              <div className="flex flex-wrap justify-center gap-3" role="radiogroup" aria-label="Color del filamento">
                {colors.map((c) => {
                  const active = c.id === selectedColorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={c.name}
                      onClick={() => onColorChange?.(c.id)}
                      style={{ backgroundColor: c.hex }}
                      className={`h-10 w-10 rounded-full transition-transform ${
                        active ? 'scale-110 ring-[3px] ring-white' : 'ring-1 ring-white/50'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
          <p className="text-center text-xs leading-relaxed text-white/80">
            Un dedo para girarla, dos para moverla y pellizcá para acercarla o alejarla.
          </p>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default CameraPreviewModal;
