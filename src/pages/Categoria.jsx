import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useCart } from '../components/CartContext';
import { 
  Skeleton, 
  Card, 
  Button, 
  Select, 
  SelectItem,
  Input,
  Slider,
  CheckboxGroup,
  Checkbox,
  Switch,
  Accordion,
  AccordionItem
} from "@heroui/react";
import CardProducto from '../components/CardProducto';

const Categoria = () => {
  const { slug } = useParams();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtroMateriales, setFiltroMateriales] = useState([]);
  const [rangoPrecio, setRangoPrecio] = useState([0, 100000]);
  const [maxPrecioBD, setMaxPrecioBD] = useState(100000);
  const [soloStock, setSoloStock] = useState(false);
  const [orden, setOrden] = useState("recientes");

  // Paginación
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      let query = supabase
        .from('productos')
        .select('*')
        .ilike('categoria', `%${slug}%`);

      const { data, error } = await query;
      
      if (!error && data && data.length > 0) {
        setProductos(data);
        const maxP = Math.max(...data.map(p => p.precio || 0), 10000);
        setMaxPrecioBD(maxP);
        setRangoPrecio([0, maxP]);
      } else {
        setProductos([]);
      }
      setLoading(false);
      
      // Reset states
      setVisibleCount(9);
      setFiltroMateriales([]);
      setBusqueda("");
      setSoloStock(false);
    };
    fetchProductos();
  }, [slug]);

  const productosFiltrados = useMemo(() => {
    return productos
      .filter(p => {
        const matMatch = filtroMateriales.length === 0 || filtroMateriales.includes(p.material);
        const searchMatch = p.titulo?.toLowerCase().includes(busqueda.toLowerCase());
        const priceMatch = p.precio >= rangoPrecio[0] && p.precio <= rangoPrecio[1];
        const stockMatch = soloStock ? (p.stock > 0) : true;
        
        return matMatch && searchMatch && priceMatch && stockMatch;
      })
      .sort((a, b) => {
        if (orden === "menor-precio") return a.precio - b.precio;
        if (orden === "mayor-precio") return b.precio - a.precio;
        return new Date(b.created_at) - new Date(a.created_at);
      });
  }, [productos, filtroMateriales, busqueda, rangoPrecio, soloStock, orden]);

  const productosVisibles = productosFiltrados.slice(0, visibleCount);

  const cargarMas = () => setVisibleCount(prev => prev + 9);

  const materialesDisponibles = useMemo(() => {
    const mats = productos.map(p => p.material).filter(Boolean);
    return [...new Set(mats)];
  }, [productos]);

  return (
    <main className="min-h-screen bg-zinc-50 pb-20 font-sans">
      <header className="bg-emerald-950 py-24 px-8 mx-35 my-5 text-white mb-12 rounded-xl shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <p className="text-emerald-400 font-bold uppercase tracking-[0.3em] text-xs mb-4">Colección 3D</p>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none">
            {slug}
          </h1>
          <p className="mt-6 text-emerald-100 max-w-xl text-lg font-light">
            Explora nuestros diseños exclusivos impresos con la mejor calidad y precisión.
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-10">
        <aside className="w-full lg:w-1/4 flex flex-col gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
            <Input 
              label="Buscar diseño..."
              value={busqueda}
              onValueChange={setBusqueda}
              variant="flat"
              radius="lg"
              classNames={{ input: "font-medium" }}
            />
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hidden lg:flex flex-col gap-8">
            <h3 className="font-bold text-xl uppercase tracking-tight text-emerald-950 border-b pb-4">Filtros</h3>
            
            <div>
              <p className="font-medium mb-4 text-sm text-zinc-500 uppercase tracking-wider">Rango de Precio</p>
              <Slider 
                step={500} 
                minValue={0} 
                maxValue={maxPrecioBD} 
                value={rangoPrecio} 
                onChange={setRangoPrecio}
                formatOptions={{style: "currency", currency: "ARS"}}
                className="max-w-md"
                color="success"
              />
              <div className="flex justify-between mt-2 text-xs font-medium text-zinc-500">
                <span>${rangoPrecio[0].toLocaleString()}</span>
                <span>${rangoPrecio[1].toLocaleString()}</span>
              </div>
            </div>

            {materialesDisponibles.length > 0 && (
              <div>
                <p className="font-medium mb-4 text-sm text-zinc-500 uppercase tracking-wider">Material</p>
                <CheckboxGroup 
                  value={filtroMateriales}
                  onValueChange={setFiltroMateriales}
                  color="success"
                >
                  {materialesDisponibles.map(mat => (
                    <Checkbox key={mat} value={mat}>{mat}</Checkbox>
                  ))}
                </CheckboxGroup>
              </div>
            )}

            <div>
              <p className="font-medium mb-4 text-sm text-zinc-500 uppercase tracking-wider">Disponibilidad</p>
              <Switch isSelected={soloStock} onValueChange={setSoloStock} color="success" size="sm">
                Solo productos en stock
              </Switch>
            </div>
          </div>

          <div className="lg:hidden">
             <Accordion variant="splitted">
                <AccordionItem key="filtros" aria-label="Filtros" title="Mostrar Filtros Avanzados">
                   <div className="flex flex-col gap-6 py-4">
                      <div>
                        <p className="font-medium mb-4 text-sm text-zinc-500 uppercase tracking-wider">Rango de Precio</p>
                        <Slider 
                          step={500} minValue={0} maxValue={maxPrecioBD} 
                          value={rangoPrecio} onChange={setRangoPrecio}
                          color="success"
                        />
                         <div className="flex justify-between mt-2 text-xs font-medium text-zinc-500">
                          <span>${rangoPrecio[0].toLocaleString()}</span>
                          <span>${rangoPrecio[1].toLocaleString()}</span>
                        </div>
                      </div>
                       {materialesDisponibles.length > 0 && (
                        <div>
                          <p className="font-medium mb-4 text-sm text-zinc-500 uppercase tracking-wider">Material</p>
                          <CheckboxGroup value={filtroMateriales} onValueChange={setFiltroMateriales} color="success">
                            {materialesDisponibles.map(mat => (
                              <Checkbox key={mat} value={mat}>{mat}</Checkbox>
                            ))}
                          </CheckboxGroup>
                        </div>
                      )}
                      <div>
                        <Switch isSelected={soloStock} onValueChange={setSoloStock} color="success" size="sm">
                          Solo en stock
                        </Switch>
                      </div>
                   </div>
                </AccordionItem>
             </Accordion>
          </div>
        </aside>

        <section className="w-full lg:w-3/4 flex flex-col">
          <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-zinc-100">
            <span className="text-zinc-500 font-medium text-sm">
              Mostrando <strong className="text-emerald-950">{productosFiltrados.length}</strong> resultados
            </span>
            <div className="w-48">
              <Select 
                selectedKeys={[orden]} 
                onSelectionChange={(keys) => setOrden(Array.from(keys)[0])}
                size="sm"
                variant="faded"
                aria-label="Ordenar por"
              >
                <SelectItem key="recientes">Más recientes</SelectItem>
                <SelectItem key="menor-precio">Menor precio</SelectItem>
                <SelectItem key="mayor-precio">Mayor precio</SelectItem>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={`skeleton-${i}`}>
                    <Card className="w-full space-y-5 p-4 rounded-none border border-zinc-100 shadow-none h-full">
                      <Skeleton className="rounded-none">
                        <div className="aspect-[4/5] bg-default-300"></div>
                      </Skeleton>
                      <div className="space-y-3">
                        <Skeleton className="w-3/5 rounded-lg"><div className="h-3 bg-default-200"></div></Skeleton>
                        <Skeleton className="w-4/5 rounded-lg"><div className="h-3 bg-default-200"></div></Skeleton>
                      </div>
                    </Card>
                  </div>
                ))
              ) : productosVisibles.length > 0 ? (
                productosVisibles.map((prod) => (
                  <div key={prod.id}>
                    <CardProducto item={prod} />
                  </div>
                ))
              ) : (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-zinc-100">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 text-zinc-300 mb-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75l-2.489-2.489m0 0a3.375 3.375 0 10-4.773-4.773 3.375 3.375 0 004.774 4.774zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-xl font-bold text-emerald-950 mb-2">No se encontraron productos</h3>
                  <p className="text-zinc-500 max-w-md">Intenta ajustar tus filtros de búsqueda, ampliar el rango de precios o seleccionar otros materiales.</p>
                  <Button 
                    className="mt-6 bg-emerald-950 text-white font-medium"
                    onPress={() => {
                      setBusqueda("");
                      setRangoPrecio([0, maxPrecioBD]);
                      setFiltroMateriales([]);
                      setSoloStock(false);
                    }}
                  >
                    Limpiar todos los filtros
                  </Button>
                </div>
              )}
          </div>

          {!loading && productosFiltrados.length > visibleCount && (
            <div className="flex justify-center mt-12 mb-8">
              <Button 
                variant="bordered" 
                size="lg"
                className="border-emerald-950 text-emerald-950 font-bold hover:bg-emerald-50 px-10 rounded-full"
                onPress={cargarMas}
              >
                Cargar Más Productos
              </Button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Categoria;