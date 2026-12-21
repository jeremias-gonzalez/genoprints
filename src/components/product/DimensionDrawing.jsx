import React from 'react';
import { formatCm } from './modelColor';

/**
 * Dibujo de medidas en estilo plano técnico: la caja que ocupa la pieza, en perspectiva
 * caballera, con líneas de cota para ancho, alto y profundidad. Recibe metros.
 */
const DimensionDrawing = ({ dimensions }) => {
  const { x: w, y: h, z: d } = dimensions;
  const W = 340;
  const H = 250;
  const pad = { l: 58, r: 74, t: 30, b: 52 };

  // Profundidad a 30°, reducida a la mitad (perspectiva caballera).
  const k = 0.5;
  const ox = Math.cos(Math.PI / 6) * k;
  const oy = Math.sin(Math.PI / 6) * k;
  const spanX = w + d * ox;
  const spanY = h + d * oy;
  const s = Math.min((W - pad.l - pad.r) / spanX, (H - pad.t - pad.b) / spanY);

  const fw = w * s;
  const fh = h * s;
  const dx = d * ox * s;
  const dy = d * oy * s;
  const x0 = pad.l + (W - pad.l - pad.r - (fw + dx)) / 2;
  const y0 = H - pad.b; // base del frente

  const front = { x: x0, y: y0 - fh, w: fw, h: fh };
  const line = 'stroke-geno-900';
  const cota = 'stroke-geno-700';
  const tick = 5;

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[380px]" role="img"
        aria-label={`Medidas: ${formatCm(w)} cm de ancho, ${formatCm(h)} cm de alto y ${formatCm(d)} cm de profundidad`}>
        <g fill="none" strokeWidth="1.25" strokeLinejoin="round">
          {/* Caras de atrás, en línea fina */}
          <path className={line} strokeOpacity="0.35"
            d={`M${front.x + dx} ${front.y - dy} h${fw} v${fh} M${front.x} ${front.y} l${dx} ${-dy} M${front.x + fw} ${front.y} l${dx} ${-dy} M${front.x + fw} ${y0} l${dx} ${-dy}`} />
          {/* Frente */}
          <rect className={line} x={front.x} y={front.y} width={fw} height={fh} fill="#ECFDF5" />
        </g>

        <g className={cota} strokeWidth="1" fill="none">
          {/* Ancho, debajo */}
          <path d={`M${front.x} ${y0 + 8} v${18} M${front.x + fw} ${y0 + 8} v${18} M${front.x} ${y0 + 20} h${fw}`} />
          <path d={`M${front.x} ${y0 + 20} l${tick} ${-tick / 1.6} M${front.x} ${y0 + 20} l${tick} ${tick / 1.6} M${front.x + fw} ${y0 + 20} l${-tick} ${-tick / 1.6} M${front.x + fw} ${y0 + 20} l${-tick} ${tick / 1.6}`} />
          {/* Alto, a la izquierda */}
          <path d={`M${front.x - 8} ${front.y} h${-18} M${front.x - 8} ${y0} h${-18} M${front.x - 20} ${front.y} v${fh}`} />
          <path d={`M${front.x - 20} ${front.y} l${-tick / 1.6} ${tick} M${front.x - 20} ${front.y} l${tick / 1.6} ${tick} M${front.x - 20} ${y0} l${-tick / 1.6} ${-tick} M${front.x - 20} ${y0} l${tick / 1.6} ${-tick}`} />
          {/* Profundidad, en la arista de abajo a la derecha */}
          <path d={`M${front.x + fw + 10} ${y0 + 4} l${dx} ${-dy}`} />
        </g>

        <g className="fill-geno-900" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="600">
          <text x={front.x + fw / 2} y={y0 + 40} textAnchor="middle">{formatCm(w)} cm</text>
          <text x={front.x - 28} y={front.y + fh / 2} textAnchor="end" dominantBaseline="middle">{formatCm(h)} cm</text>
          <text x={front.x + fw + dx + 16} y={y0 - dy / 2 + 4} dominantBaseline="middle">{formatCm(d)} cm</text>
        </g>
      </svg>
      <figcaption className="mt-2 text-sm text-geno-muted">Ancho, alto y profundidad de la pieza.</figcaption>
    </figure>
  );
};

export default DimensionDrawing;
