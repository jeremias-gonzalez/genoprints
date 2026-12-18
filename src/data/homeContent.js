/**
 * Contenido editable del Home.
 *
 * VIDEOS: colocá los archivos en /public/videos/ con estos nombres (o cambiá las rutas).
 * Mientras un archivo no exista, el sitio muestra un espacio "Video pendiente".
 * Formatos recomendados: .mp4 (H.264), sin audio para el banner, < 8 MB.
 */

export const heroVideos = {
  // Desktop: pantalla completa, idealmente 1920x1080 o mayor.
  desktop: '/videos/hero-desktop.mp4',
  // Mobile: formato 16:9 (por ejemplo 1280x720).
  mobile: '/videos/hero-mobile.mp4',
  // Imagen que se ve mientras carga el video (opcional).
  poster: '',
};

export const heroCopy = {
  titleStrong: 'Diseñado capa por capa.',
  titleLight: 'Pensado para tu casa.',
  subtitle:
    'Piezas impresas en 3D en Río Cuarto. Elegí, sumalo al carrito y coordinamos tu pedido por WhatsApp.',
};

/**
 * Sección 2 — videos de cómo funciona el producto del lanzamiento.
 * Es un recorrido en orden, por eso cada video tiene su paso.
 */
export const howItWorksVideos = [
  {
    id: 'hiw-1',
    title: 'Cómo es',
    description: 'Un recorrido por la pieza: tamaño real, terminación y detalles.',
    src: '/videos/como-funciona-1.mp4',
    poster: '',
  },
  {
    id: 'hiw-2',
    title: 'Cómo se usa',
    description: 'Armado y uso en el día a día, paso a paso.',
    src: '/videos/como-funciona-2.mp4',
    poster: '',
  },
  {
    id: 'hiw-3',
    title: 'Cómo se cuida',
    description: 'Limpieza y cuidados para que dure años.',
    src: '/videos/como-funciona-3.mp4',
    poster: '',
  },
];

/**
 * Textos de los carteles que invitan a seguir bajando.
 */
export const scrollPrompts = {
  toHowItWorks: {
    title: 'Antes de comprar, mirá cómo funciona',
    body: 'Bajá para ver los videos del producto.',
    cta: 'Ver videos',
  },
  toLaunch: {
    title: 'Ya casi llegás al primer lanzamiento',
    body: 'Seguí bajando para conocer la pieza estrella.',
    cta: 'Ir al lanzamiento',
  },
  toProductVideos: {
    title: 'Más abajo: videos de cada producto',
    body: 'Mirá cómo funciona cada pieza antes de elegir.',
    cta: 'Ver videos',
  },
};
