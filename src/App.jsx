import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Home from './pages/Home';
import NavbarApp from './components/Navbar';
import Footer from './Footer';
import DetalleProducto from './pages/ProductDetail';
import CookieConsent from './components/CookieConsent';

const Prueba3D = lazy(() => import('./pages/Prueba3D'));
const Productos = lazy(() => import('./pages/Productos'));

function Layout() {
  const { pathname } = useLocation();
  // En el Home el video principal ocupa la pantalla completa debajo del navbar.
  const isHome = pathname === '/';

  return (
    <>
      <NavbarApp />
      <main className={isHome ? 'min-h-[80vh]' : 'min-h-[80vh] pt-20'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Suspense fallback={null}><Productos /></Suspense>} />
          <Route path="/productos/:slug" element={<Suspense fallback={null}><Productos /></Suspense>} />
          <Route path="/detalle/:id" element={<DetalleProducto />} />
          <Route path="/producto/:id" element={<DetalleProducto />} />
          <Route
            path="/prueba-3d"
            element={
              <Suspense fallback={null}>
                <Prueba3D />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <CookieConsent />
    </>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
