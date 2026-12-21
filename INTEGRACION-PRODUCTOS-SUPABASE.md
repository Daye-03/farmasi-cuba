# Integración de Productos con Supabase

Se ha reescrito el módulo de administración de productos para que use **Supabase en tiempo real** en lugar de datos estáticos de demostración (`mock-data`).

## ¿Qué cambió?

Antes: los productos se guardaban solo en el estado local de React ("demostración"). Al recargar, se perdían.

Ahora:
- Los productos se **leen, crean, editan y eliminan** directamente en la tabla `products` de Supabase.
- Las imágenes se suben a **Supabase Storage** (bucket `product-images`).
- La imagen principal se guarda en `products.image`.
- Una imagen de galería se guarda en la tabla `image` (nota: esa tabla tiene `products_id UNIQUE`, así que solo soporta una imagen de galería por producto en el esquema actual).
- El catálogo público (`/catalogo`) sigue usando `use-products.ts` y ahora verá los productos que subas desde el admin.

## Paso 1: Crear el bucket de Storage en Supabase

Ve a tu proyecto de Supabase → **Storage** → **Buckets** → crea un bucket nuevo:

- **Nombre:** `product-images`
- **Público:** Sí (activar "Public bucket")

Esto permite que las imágenes subidas tengan una URL pública accesible desde el frontend.

## Paso 2: Políticas de Storage (RLS)

En el mismo bucket, ve a **Políticas** y asegúrate de existir una política que permita subir archivos. Por ejemplo (para entornos de desarrollo/prototipo):

```
Nombre: insert-public
Definición: auth.role() = 'authenticated'  (o true para público)
```

Si el bucket es público y solo lo usas tú desde el admin autenticado, las políticas por defecto de Supabase pueden bastar. Si subes falla con error 403, revisa las políticas del bucket.

## Paso 3: Verificar tablas en Supabase

Asegúrate de que existan estas tablas en tu base de datos:

```sql
-- Tabla products (ya existe según test.sql)
-- Tabla categories (ya existe)
-- Tabla image (ya existe, con products_id UNIQUE)
```

Si necesitas insertar categorías desde SQL:

```sql
INSERT INTO categories (name, slug, active, display_order) VALUES
  ('Maquillaje', 'maquillaje', true, 1),
  ('Skincare', 'skincare', true, 2),
  ('Cabello', 'cabello', true, 3),
  ('Perfumes', 'perfumes', true, 4),
  ('Corporal', 'corporal', true, 5),
  ('Nutriplus', 'nutriplus', true, 6);
```

## Paso 4: Variables de entorno

Verifica que tu `.env` tenga:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

Estas ya están configuradas en tu `.env`.

## Archivos modificados/creados

| Archivo | Descripción |
|---------|-------------|
| `src/modules/admin/products/actions.ts` | Server Actions: createProduct, updateProduct, deleteProduct, getAdminProducts, getAdminCategories |
| `src/modules/admin/products/admin-products-screen.tsx` | Server Component: carga datos iniciales de Supabase |
| `src/modules/admin/products/admin-products-client.tsx` | Client Component: UI, formularios, filtros |
| `src/modules/admin/products/components/product-form-dialogo.tsx` | Formulario que envía FormData a Server Actions |
| `src/modules/admin/products/components/table-product.tsx` | Tabla que usa tipos de Supabase |
| `src/modules/admin/products/components/delete-product-dialogo.tsx` | Diálogo de eliminación con estados de carga |
| `src/app/admin/productos/page.tsx` | Importación corregida (default) |

## Notas

- El hook público `src/hooks/use-products.ts` ya leía de Supabase, así que el catálogo público verá automáticamente los productos que agregues desde el admin.
- La tabla `image` tiene `products_id UNIQUE`, por lo que solo se puede registrar una imagen de galería por producto en la base de datos. Si necesitas galería múltiple, habría que crear una tabla dedicada (por ejemplo `product_images`).
- Las imágenes se suben a Storage con nombres basados en el `product_id` (UUID), por lo que no hay colisiones de nombres.
