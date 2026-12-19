import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { demoModel, filamentColors } from '../data/productModels';

const ProductViewer3D = lazy(() => import('../components/product/ProductViewer3D'));

/**
 * Página interna para probar un .glb desde el celular antes de asignarlo a un producto.
 *   /prueba-3d                       -> usa /models/prueba.glb
 *   /prueba-3d?src=/models/otro.glb  -> otro archivo de /public/models
 *   /prueba-3d?placement=wall        -> colocarlo en la pared
 * No aparece en el menú y no se indexa en buscadores.
 */
const Prueba3D = () => {
  const [params] = useSearchParams();
  const src = params.get('src') || demoModel.src;
  const placement = params.get('placement') === 'wall' ? 'wall' : demoModel.placement;
  const [colorId, setColorId] = useState(null);
  const color = filamentColors.find((c) => c.id === colorId) || null;

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-geno-50 to-white px-5 pb-20 pt-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="display-md text-geno-900">
          <span className="block font-bold">Prueba de modelo 3D.</span>
          <span className="block font-light text-geno-700">Miralo en tu espacio.</span>
        </h1>
        <p className="mt-3 text-sm text-geno-muted">
          Archivo: <span className="font-mono text-xs">{src}</span> · Colocación:{' '}
          {placement === 'wall' ? 'pared' : 'mesa o estante'}
        </p>

        <div className="mt-6 aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-geno-100 bg-gradient-to-b from-white via-geno-50 to-geno-100/60 sm:aspect-[4/3]">
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-medium text-geno-700">
                Cargando visor 3D…
              </div>
            }
          >
            <ProductViewer3D
              key={src}
              src={src}
              alt="Modelo 3D de prueba"
              placement={placement}
              colorHex={color?.hex}
              colors={filamentColors}
              selectedColorId={colorId}
              onColorChange={setColorId}
            />
          </Suspense>
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-geno-900">
            Color: <span className="font-normal">{color ? color.name : 'el del archivo'}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setColorId(null)}
              className={`h-9 rounded-full px-4 text-xs font-semibold ring-offset-2 transition-colors ${
                color ? 'bg-white text-geno-900 ring-1 ring-geno-100' : 'bg-geno-900 text-white'
              }`}
            >
              Original
            </button>
            {filamentColors.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.name}
                aria-pressed={colorId === c.id}
                title={c.name}
                onClick={() => setColorId(c.id)}
                style={{ backgroundColor: c.hex }}
                className={`h-9 w-9 rounded-full ring-offset-2 transition-transform ${
                  colorId === c.id ? 'scale-110 ring-2 ring-geno-700' : 'ring-1 ring-black/10'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-5 text-sm leading-relaxed text-geno-muted ring-1 ring-geno-100">
          <p className="font-semibold text-geno-900">Qué revisar en el celular</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Que las medidas del cartel coincidan con la pieza real.</li>
            <li>Que al tocar “Ver en tu espacio” se abra la cámara dentro de la página, sin salir.</li>
            <li>Que puedas girar, mover y acercar la pieza con los dedos.</li>
            <li>Que el color cambie en vivo también sobre la cámara.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Prueba3D;
