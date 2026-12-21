Contexto: este CRM comparte la base de Supabase con la tienda online de GenoPrints
(proyecto genoprintsadm). La tienda ya tiene una página de productos con filtros por
categoría y por color. Las tablas ya existen en la base: NO crees tablas ni columnas nuevas,
solo agregá la gestión en el front del CRM.

Antes de cambiar nada, revisá el esquema actual y confirmame lo que vas a tocar.

Tablas que ya existen (migración store_categories):
- public.categories: id (uuid), name (text, 1 a 60 caracteres), slug (text único, solo
  minúsculas, números y guiones, ej: "macetas" o "regalos-empresariales"), description
  (text opcional, hasta 300), image_url (text opcional), sort_order (int, default 0),
  is_visible (bool, default true), created_at, updated_at (se actualiza solo).
- public.product_categories: product_id (uuid -> products, on delete cascade),
  category_id (uuid -> categories, on delete cascade). Clave primaria (product_id, category_id).
  Un producto puede estar en varias categorías.
- Permisos: el administrador (authenticated + is_app_admin()) puede leer y escribir todo.
  El visitante solo lee categorías visibles. No cambies las políticas.

Columna de colores que ya existe:
- products.model_colors (text[]): ids de los colores que se ofrecen. Valores posibles:
  blanco, beige, chocolate, verde, verde-claro, rojo, negro.
  Hoy el selector de colores está dentro de la sección "Modelo 3D". Pasalo a la parte
  general del formulario del producto, para que se pueda elegir colores aunque el
  producto no tenga modelo 3D. Mantené el mismo nombre de columna.

1) Pantalla nueva "Categorías" (en el menú del CRM):
- Lista ordenada por sort_order, con nombre, cantidad de productos y si es visible.
- Crear y editar: nombre, slug (se genera solo a partir del nombre: minúsculas, sin
  tildes, espacios por guiones; editable), descripción, imagen opcional (subila al
  bucket product_images en la carpeta categories/ y guardá la URL pública en image_url),
  visible sí o no.
- Reordenar (cambia sort_order).
- Borrar con confirmación, avisando cuántos productos la tienen. Borrar la categoría
  no borra productos, solo la relación.
- Si el slug ya existe, mostrar el error con claridad.

2) Formulario de productos (crear y editar):
- Campo "Categorías" con selección múltiple de las categorías existentes, más la
  opción de crear una nueva ahí mismo.
- Al guardar: sincronizar product_categories (insertar las nuevas, borrar las que se
  sacaron). Para un producto nuevo, primero guardar el producto y después las categorías.
- Campo "Colores disponibles" (model_colors), fuera de la sección del modelo 3D.

3) Listado de productos del CRM: mostrar las categorías de cada producto y poder filtrar
por categoría.

4) Probalo: creá una categoría, asignale un producto publicado (show_in_store = true) y
verificá con la anon key que se lean la categoría y la relación. Una categoría con
is_visible = false no debe leerse con la anon key.
