# Plan de integración del catálogo FARMASI Cuba

Esta guía sirve como mapa de implementación para convertir el prototipo actual
en un catálogo administrable y conectado a una base de datos real.

## Estado actual

### Integrado desde la base de Supabase

- Clientes Supabase para navegador y servidor.
- Proxy de sesión para las rutas administrativas.
- Dependencias de autenticación y base de datos.
- Migración inicial de productos, perfiles, pedidos y políticas RLS.
- Inicio de sesión administrativo conectado a Supabase.
- Protección automática de `/admin` mediante sesión y perfil.

### Pendiente de activar

- Exponer las tablas necesarias en la API de Supabase (Data API).
- Crear al menos un usuario administrador en Supabase Auth.
- Asignar el rol `admin` o `staff` en `public.profiles`.
- Conectar las pantallas administrativas a datos persistentes.
- Verificar políticas RLS activas en cada tabla.

### Ya maquetado

- Catálogo público de productos.
- Busqueda y filtros por categoría.
- Página de detalle de producto.
- Carrito conservado en el navegador.
- Solicitud de pedido por WhatsApp.
- Inicio de sesión administrativo como interfaz demostrativa.
- Resumen administrativo.
- Gestión visual de productos.
- Gestión visual de categorías.
- Gestión visual de ofertas y descuentos.
- Gestión visual de pedidos.
- Configuración visual de tienda y banner.

### Limitación general

Las acciones administrativas modifican únicamente el estado de React o datos
demostrativos. Los cambios no persisten al recargar la página y no existe aún
una integración real con una base de datos.

## Objetivo de la integración

Conectar la tienda pública y el panel administrativo a una API o backend que
permita:

1. Guardar y consultar datos reales.
2. Mantener coherencia entre productos, categorías, ofertas y pedidos.
3. Recuperar la configuración después de recargar.
4. Gestionar imágenes y archivos.
5. Proteger las operaciones administrativas.
6. Evitar cambios temporales o inconsistentes.

## Backend y autenticación

### Prioridad alta

- [x] Elegir la arquitectura final: Supabase.
- [x] Crear las variables de entorno necesarias.
- [x] Configurar la conexión desde el servidor y el navegador.
- [x] Ejecutar la migración SQL remota (tablas creadas en `test.sql`).
- [ ] Crear el usuario administrador real.
- [ ] Crear o confirmar el registro de perfil con rol autorizado.
- [ ] Verificar que el acceso quedó protegido en producción.
- [x] Definir políticas de lectura pública y escritura privada.
- [ ] Revisar y aplicar políticas RLS en el proyecto Supabase remoto.
- [x] Crear sesiones reales de inicio de sesión.
- [ ] Implementar cierre de sesión desde el panel.
- [ ] Verificar expiración y renovación de sesiones.
- [ ] Implementar manejo de errores y estados de carga.

## Tablas necesarias

La migración `supabase/migrations/20261213000000_farmasi_backend_foundation.sql`
ya prepara algunas tablas y presupone que otras tablas heredadas existen. Antes
de añadir SQL, confirma en Supabase sus columnas y tipos; no ejecutes una
segunda definición con otro nombre para el mismo concepto.

### Estado según la migración del repositorio

| Tabla o grupo | Estado | Acción correcta |
| --- | --- | --- |
| `public.products` | Existe (según `test.sql`); PK `id` (bigint identity), `product_id uuid UNIQUE`. Columnas: `name_prod`, `description_prod`, `category_prod`, `image`, `available`, `featured`, `price`, `slug`, `original_price`, `stock_quantity`, `benefits`, `shades`, `category`, `category_id`, `display_order`, `updated_at`. | Verificar que coincidan con el frontend. No crear otra tabla de productos. |
| `public.image` | Existe; PK `products_id` (una imagen por producto). Columnas: `id`, `created_at`, `products_id`, `image_url`, `display_order`. FK a `products.product_id`. | Confirmar si se permite más de una imagen por producto (ahora es 1:1 por la PK). |
| `public.profiles` | Existe; PK `id` (bigint identity), `id_user uuid UNIQUE` FK a `auth.users(id)`. Columnas: `full_name`, `role`. | Usarla para permisos. No crear `admin_profiles`. |
| `public.orders`, `public.order_items` | Existen. `orders`: PK `id`, campos `customer_name`, `customer_phone`, `status`, `subtotal`, `total`, `order_number`, `source`, etc. `order_items`: PK `id`, FK a `orders` y `products.product_id`. | Ya creadas; verificar datos y RLS. |
| `categories`, `offers`, `offer_products`, `store_settings`, `banners` | Existen (según `test.sql`). | Conectar al frontend y exponer en Data API. |
| `product_discounts`, `customers`, `audit_logs` | No creadas; opcionales. | Aplazar si el lanzamiento no requiere esas funciones. |

`create table if not exists` no actualiza una tabla que ya existía: compara la
definición remota con la migración y corrige diferencias con una migración
adicional. En particular, los campos de `products` que no enumera la migración
son heredados y deben verificarse en el esquema remoto antes de asumir sus
tipos.

### Mapa de relaciones

```text
categories 1 ─── N products
products   1 ─── N image
products   N ─── N offers       (mediante offer_products)
orders     1 ─── N order_items
products   1 ─── N order_items
customers  1 ─── N orders       (solo si se crea customers; customer_id nullable)
auth.users 1 ─── 0..1 profiles
auth.users 1 ─── N orders       (user_id nullable; cuenta autenticada, no customer_id)
auth.users 1 ─── N audit_logs   (solo si se crea audit_logs)
```

Las claves foráneas deben apuntar al identificador real de la tabla referenciada:
en esta base, la migración usa `products.product_id` (UUID), no `products.id`.
Mantén la integridad del historial: no uses `ON DELETE CASCADE` desde productos
hacia pedidos o líneas de pedido. Para las líneas sí es apropiado borrar en
cascada cuando se elimina el pedido (`order_id ... ON DELETE CASCADE`), como ya
hace la migración.

En las especificaciones siguientes, `PK` significa clave primaria, `FK`
significa clave foránea, `UNIQUE` impide duplicados, `CHECK` valida el valor y
`NULL` indica que el dato es opcional.

### 1. Categorías

**Objetivo:** organizar productos y filtros públicos, mostrar secciones de
categorías y evitar nombres duplicados en la administración.

**Estado:** falta crearla. Actualmente la migración solo añade
`products.category` como texto; no crea una relación normalizada con categorías.
Es necesaria para administrar categorías y mantener una relación estable.

Tabla: `public.categories`

Campos recomendados:

- `id uuid`: PK, `not null`, `default gen_random_uuid()`.
- `name text`: `not null`; nombre visible; guardar con espacios recortados y
  comparación sin distinguir mayúsculas para evitar duplicados (índice único
  sobre `lower(trim(name))`).
- `slug text`: `not null unique`; URL estable, minúsculas y guiones; no cambiar
  automáticamente al editar el nombre si ya hay enlaces compartidos.
- `image_url text`: `NULL`; URL/ruta de Storage; no guardar el archivo binario
  en esta columna.
- `display_order integer`: `not null default 0`, `CHECK (display_order >= 0)`.
- `active boolean`: `not null default true`; solo categorías activas se
  muestran públicamente.
- `created_at timestamptz`: `not null default now()`.
- `updated_at timestamptz`: `not null default now()`; actualizar mediante
  trigger común o desde el servidor en cada modificación.

Relación:

- Añadir `products.category_id uuid NULL REFERENCES public.categories(id)
  ON DELETE RESTRICT` en una migración posterior.
- Una categoría tiene muchos productos; cada producto tiene cero o una
  categoría durante la migración. Tras completar y validar la asignación, se
  puede hacer `category_id NOT NULL` si todo producto debe estar categorizado.
- Antes de retirar `products.category` (texto), migrar sus valores a
  `category_id`; no borrar ni renombrar la columna hasta verificar el backfill.
- `RESTRICT` evita borrar una categoría que todavía tenga productos. Primero
  reasignarlos o desactivar la categoría.

Integraciones pendientes:

- [ ] Crear `public.categories` con los campos y restricciones anteriores.
- [ ] Normalizar y asociar las categorías actuales de `products.category`.
- [ ] Conectar la interfaz de categorías a la tabla.
- [ ] Crear categoría persistente.
- [ ] Editar categoría persistente.
- [ ] Desactivar o reasignar productos antes de eliminar categorías.
- [ ] Guardar y consultar su imagen.
- [ ] Ordenar categorías en el catálogo.
- [ ] Generar el enlace público desde el slug.

### 2. Productos

**Objetivo:** guardar el catálogo real, precios, disponibilidad, destacados y
datos visibles en las páginas públicas.

**¿Es necesaria? Sí. Es el núcleo del proyecto y reemplaza directamente
`src/data/products.ts` cuando se complete la integración.**

Tabla existente: `public.products`

Campos que la aplicación/migración utiliza:

- `product_id uuid`: identificador referenciado por `order_items.product_id`;
  debe ser PK o tener una restricción `UNIQUE` en la tabla existente.
- `name_prod text`: nombre heredado; requerido para mostrar el producto.
- `slug text`: añadido por la migración; URL única, derivada inicialmente del
  nombre. Verificar que no haya colisiones antes de asignar `NOT NULL`.
- `description text`: contenido de detalle; decidir si es obligatorio antes de
  añadir una restricción `NOT NULL`.
- `price`: precio base actual. La migración existente lo trata como texto
  (expresión regular en `products_price_check`); objetivo recomendado:
  `numeric(12,2) NOT NULL CHECK (price >= 0)`. No cambiar el tipo hasta
  comprobar y convertir los datos existentes en una migración específica.
- `original_price numeric(12,2)`: añadida por la migración, nullable; si se
  informa, debe ser mayor que `price` para representar un precio anterior;
  agregar `CHECK (original_price IS NULL OR original_price > price)` una vez
  que ambos precios sean numéricos.
- `available boolean`: campo heredado usado por las políticas RLS; controla
  visibilidad/solicitud. Verificar su tipo y valor predeterminado.
- `featured boolean`: campo heredado para destacados; confirmar tipo/default.
- `category_prod`: campo heredado. Verificar tipo y uso antes de retirarlo.
- `category text`: añadida por la migración para conservar compatibilidad
  mientras se normalizan categorías; no sustituye a `category_id`.
- `stock_quantity integer`: añadida con default `0` y `CHECK >= 0`; decidir
  si cero significa agotado y si se controla stock real o solo disponibilidad.
- `benefits text[]`, `shades text[]`: añadidas con arrays vacíos por defecto;
  listas simples, sin elementos nulos ni cadenas vacías.
- `main_image_url`: no está creada por la migración. La imagen principal puede
  seguir en la columna heredada correspondiente o derivarse de `image`; elegir
  una fuente de verdad y confirmar el nombre real antes de agregarla.
- `display_order integer`: no está creado por la migración; añadir con
  `NOT NULL DEFAULT 0 CHECK (display_order >= 0)` si se requiere orden manual.
- `created_at`, `updated_at`: verificar si existen; objetivo `timestamptz NOT
  NULL DEFAULT now()`, con actualización automática de `updated_at`.

Integraciones pendientes:

- [ ] Ejecutar la migración existente y confirmar su resultado remoto.
- [ ] Verificar el tipo y restricciones de todos los campos heredados.
- [ ] Añadir `category_id` y migrar categorías antes de dejar de usar texto.
- [ ] Conectar el listado administrativo a Supabase.
- [ ] Conectar el catálogo público a Supabase.
- [ ] Crear producto persistente.
- [ ] Editar producto persistente.
- [ ] Cambiar disponibilidad.
- [ ] Marcar producto como destacado.
- [ ] Eliminar producto.
- [ ] Validar categoría existente.
- [ ] Validar y normalizar precios a `numeric(12,2)` en una migración segura.
- [ ] Cargar imágenes reales.
- [ ] Hacer visibles los cambios en la tienda pública.
- [ ] Sustituir `src/data/products.ts` como fuente principal.

### 3. Galería de productos

**Objetivo:** permitir varias imágenes por producto y controlar su orden
en la página de detalle.

**¿Es necesaria? Sí, si se conservarán las galerías de la interfaz actual.
Puede aplazarse hasta después de la tabla principal si inicialmente se acepta
una sola imagen por producto.**

Tabla existente: `public.image` (nombre heredado)

La migración actual confirma estos nombres usados:

- `id`: PK; la migración la fija como clave primaria. Verificar su tipo y
  generación por defecto en el esquema remoto.
- `products_id`: FK prevista por la migración hacia `products.product_id`;
  verificar que sea UUID y que la FK exista. Recomendación: hacerla `NOT NULL`
  y crearla con `ON DELETE CASCADE`, ya que la imagen no tiene sentido sin su
  producto.
- `image_url` (o el nombre URL heredado): texto con ruta/URL del objeto en
  Supabase Storage; confirmar el nombre real antes de usarlo en el cliente.
- `display_order integer`: la migración lo indexa; usar `NOT NULL DEFAULT 0
  CHECK (display_order >= 0)`.
- `created_at timestamptz`: si falta, añadir `NOT NULL DEFAULT now()`.

La migración no define la tabla desde cero ni crea la FK de `products_id`;
comprueba la tabla remota y añade cualquier restricción o columna faltante en
otra migración. Una fila por imagen permite la relación `products 1:N image`.
El índice actual es `(products_id, display_order)`. Para elegir la imagen
principal, usa la de menor orden o agrega un campo `is_primary` con restricción
que permita una única principal por producto; no mantengas dos fuentes de
verdad para la imagen principal.

Integraciones pendientes:

- [ ] Confirmar columnas, tipos y FK de `public.image` en Supabase.
- [ ] Conectar la interfaz de galería con `public.image`.
- [ ] Subir varias imágenes.
- [ ] Eliminar imágenes.
- [ ] Reordenar la galería.
- [ ] Asociar imágenes al producto correcto.
- [ ] Limpiar archivos huérfanos.
- [ ] Mostrar la galería en la página de detalle.

### 4. Ofertas

**Objetivo:** guardar promociones combinadas o individuales, fechas de
vigencia y los productos incluidos.

**¿Es necesaria? Sí para mantener la pantalla de ofertas como funcionalidad
real. Puede posponerse hasta después de productos si la primera versión solo
necesita precios fijos; no conviene repartir descuentos permanentes en varios
estados del frontend.**

Tabla a crear: `public.offers`

Campos recomendados:

- `id uuid`: PK, `NOT NULL DEFAULT gen_random_uuid()`.
- `name text`: `NOT NULL`; nombre comercial, longitud positiva tras recortar.
- `description text`: `NULL`; explicación que puede mostrarse al público.
- `type text`: `NOT NULL`; `CHECK (type IN ('product', 'bundle'))`.
- `discount_type text`: `NOT NULL`; `CHECK (discount_type IN ('percent',
  'fixed'))`.
- `discount_value numeric(12,2)`: `NOT NULL CHECK (discount_value > 0)`;
  porcentaje entre 0 y 100 si `discount_type = 'percent'`; importe monetario
  si es `fixed`. Añadir un `CHECK` combinado con `discount_type` para limitar
  porcentajes a 100. El cliente no debe decidir el cálculo final.
- `active boolean`: `NOT NULL DEFAULT true`.
- `starts_at timestamptz`: `NULL`; sin fecha significa sin inicio programado.
- `ends_at timestamptz`: `NULL`; sin fecha significa sin vencimiento.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; actualizar
  `updated_at` con trigger.
- Restricción temporal: `ends_at IS NULL OR starts_at IS NULL OR ends_at >
  starts_at`.

Tabla puente a crear: `public.offer_products`

- `offer_id uuid NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE`.
- `product_id uuid NOT NULL REFERENCES public.products(product_id) ON DELETE
  RESTRICT`.
- PK compuesta `(offer_id, product_id)` para evitar asociar dos veces el mismo
  producto a una oferta.

Relación: una oferta puede incluir varios productos y un producto puede estar
en varias ofertas; por eso es muchos-a-muchos mediante `offer_products`.
Exigir al menos un producto por oferta en la operación transaccional que la
crea/activa (un `CHECK` no puede validar filas de otra tabla). `type = 'bundle'`
puede requerir dos o más productos; validar esa regla en servidor. Definir qué
ocurre si coinciden ofertas activas: recomendación inicial, no acumularlas y
elegir una sola regla explícitamente en servidor.

Integraciones pendientes:

- [ ] Crear `offers` y `offer_products` con estas restricciones.
- [ ] Crear oferta individual o combinada.
- [ ] Editar oferta.
- [ ] Activar o desactivar oferta.
- [ ] Asociar varios productos.
- [ ] Aplicar fechas de vigencia.
- [ ] Calcular el precio final de forma centralizada.
- [ ] Evitar ofertas inválidas o vencidas.

### 5. Descuentos individuales

**Objetivo:** asignar descuentos específicos a un producto con vigencia y
evitar que los cambios sean solo temporales.

**¿Es necesaria? Depende de la estrategia comercial. Es necesaria si
además de las ofertas combinadas habrá descuentos directos; si las ofertas
siempre se administran desde `offers`, esta tabla puede omitirse para evitar
duplicar reglas de precio.**

Tabla opcional: `public.product_discounts`

Crearla solo si habrá descuentos directos independientes de las promociones.
Si cada descuento se puede expresar con `offers` y `offer_products`, omitirla
para evitar dos fuentes de precio.

Campos recomendados:

- `id uuid`: PK, `NOT NULL DEFAULT gen_random_uuid()`.
- `product_id uuid`: `NOT NULL UNIQUE REFERENCES
  public.products(product_id) ON DELETE CASCADE`; como máximo un descuento
  directo vigente/configurado por producto.
- `discount_type text`: `NOT NULL CHECK (discount_type IN ('percent',
  'fixed'))`.
- `discount_value numeric(12,2)`: `NOT NULL CHECK (discount_value > 0)`; si
  es porcentaje, máximo 100; si es importe, menor que el precio base vigente.
  Añadir un `CHECK` combinado con `discount_type` para limitar porcentajes a
  100; comparar contra el precio actual en servidor, porque un `CHECK` no
  valida otra tabla.
- `active boolean`: `NOT NULL DEFAULT true`.
- `starts_at`, `ends_at timestamptz`: nullable; cuando ambas existan,
  `ends_at > starts_at`.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; trigger
  para actualizar `updated_at`.

Relación: `products 1:0..1 product_discounts`. Definir en servidor si un
descuento directo y una oferta pueden aplicarse simultáneamente; por seguridad,
la primera versión debería seleccionar una sola regla y nunca sumar
descuentos automáticamente.

Integraciones pendientes:

- [ ] Asignar descuento a un producto.
- [ ] Quitar descuento.
- [ ] Compatibilidad con ofertas combinadas.
- [ ] Evitar descuentos superiores al precio permitido.
- [ ] Mostrar precio anterior y precio final.

### 6. Clientes

**Objetivo:** conservar datos de contacto y historial para identificar
compradores repetidos y asociarlos con pedidos.

**¿Es necesaria? Opcional en la primera fase. Para pedidos por WhatsApp puede
ser suficiente guardar nombre y teléfono directamente en `orders`; añadir
`customers` solo aporta valor si se implementará historial o gestión de
clientes, y requiere reglas adicionales de privacidad.**

Tabla opcional: `public.customers`

No hace falta para guardar pedidos invitados de WhatsApp: `orders` ya conserva
nombre y teléfono. Crear esta tabla solo si se necesita perfil/historial de
comprador independiente de su cuenta de autenticación.

Campos recomendados:

- `id uuid`: PK, `NOT NULL DEFAULT gen_random_uuid()`.
- `name text`: `NOT NULL`; nombre de contacto.
- `phone text`: `NOT NULL`; conservar prefijo internacional; validar y
  normalizar antes de comparar.
- `phone_normalized text`: `NOT NULL UNIQUE`; teléfono en formato canónico
  (dígitos y prefijo, sin espacios ni signos de presentación).
- `email text`: `NULL`; guardar normalizado en minúsculas si se proporciona.
- `address text`: `NULL`; dato personal, acceso limitado.
- `notes text`: `NULL`; notas internas, nunca exponer en la API pública.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; trigger
  para `updated_at`.

Relación opcional: agregar `orders.customer_id uuid NULL REFERENCES
public.customers(id) ON DELETE SET NULL`. `orders.customer_name` y
`customer_phone` deben conservar la instantánea del momento del pedido, aunque
se modifique/elimine el perfil de cliente. No guardar clientes duplicados por
variaciones de formato del teléfono.

Integraciones pendientes:

- [ ] Asociar cliente con pedidos.
- [ ] Evitar duplicados por teléfono.
- [ ] Guardar datos entregados desde el pedido.
- [ ] Permitir consultar historial del cliente.
- [ ] Tratar los datos personales con restricciones de acceso.

### 7. Pedidos

**Objetivo:** registrar solicitudes, estado de atención, datos del cliente,
total y origen para sustituir la gestión demostrativa.

**¿Es necesaria? Sí. Es esencial para convertir el pedido por WhatsApp en
una solicitud administrable y persistente.**

Tabla existente/creada por la migración: `public.orders`

Campos exactos definidos por la migración actual:

- `id bigint`: PK `GENERATED ALWAYS AS IDENTITY`.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; agregar
  trigger para mantener actualizado `updated_at`.
- `user_id uuid`: `NULL REFERENCES auth.users(id)`; cuenta autenticada, no es
  una tabla `customers`; si un usuario se elimina, definir `ON DELETE SET NULL`.
- `customer_name text`: `NOT NULL`; instantánea obligatoria del nombre al
  solicitar.
- `customer_phone text`: nullable en el SQL actual; recomendable `NOT NULL`
  para el flujo WhatsApp y guardar el teléfono de contacto de esa solicitud.
- `customer_note text`: `NULL`; instrucciones aportadas por el comprador.
- `status text`: `NOT NULL DEFAULT 'pending'`; CHECK actual:
  `pending`, `confirmed`, `preparing`, `completed`, `cancelled`. La interfaz
  debe mapear esos códigos a etiquetas en español; no guardar etiquetas
  traducidas distintas en la base.
- `subtotal numeric(12,2)`: `NOT NULL DEFAULT 0 CHECK (subtotal >= 0)`;
  verificar que el servidor lo calcule a partir de las líneas.
- `whatsapp_url text`: nullable; enlace generado para continuar el contacto,
  no es prueba de que el cliente haya enviado el mensaje.

Campos que el plan antiguo proponía pero la migración todavía NO crea:

- `order_number text UNIQUE`: código legible; generar en servidor y garantizar
  unicidad. No sustituir el PK `id`.
- `customer_id uuid NULL`: FK opcional a `customers(id)` solo si se crea esa
  tabla; conservar los campos snapshot del pedido.
- `discount_total numeric(12,2) NOT NULL DEFAULT 0 CHECK (discount_total >=
  0)` y `total numeric(12,2) NOT NULL CHECK (total >= 0)`: agregar solo cuando
  se implemente el cálculo formal; definir si el subtotal es antes de
  descuentos y verificar `total = subtotal - discount_total` (más envío si
  aplica) en servidor.
- `source text`: origen del pedido, por ejemplo `web` o `whatsapp`; si se
  agrega, restringir a valores conocidos con `CHECK`.
- Dirección/zona de entrega: agregar columna nullable solo si el formulario la
  recopila y definir quién puede leerla.

Relaciones:

- `orders 1:N order_items`; las líneas se eliminan en cascada al borrar el
  pedido, conforme a la migración.
- `orders N:1 auth.users` mediante `user_id` nullable.
- Si existe `customers`, `orders N:1 customers` mediante `customer_id`
  nullable, sin reemplazar `user_id`.

Integraciones pendientes:

- [x] Diseñar y maquetar la tabla administrativa de pedidos.
- [ ] Ejecutar y verificar `orders` y `order_items` remotas.
- [ ] Conectar el listado administrativo a Supabase.
- [ ] Conectar el flujo público de WhatsApp para crear pedidos.
- [ ] Crear pedido al enviar por WhatsApp o desde un formulario.
- [ ] Guardar nombre y teléfono.
- [ ] Guardar dirección o zona de entrega si se solicita.
- [ ] Cambiar estados desde el panel.
- [ ] Consultar pedidos por filtros.
- [ ] Generar número visible único.
- [ ] Registrar fecha y hora reales.
- [ ] Evitar duplicar el pedido al reenviar.

### 8. Líneas de pedido

**Objetivo:** guardar los productos, cantidades, tonos y precios de cada
pedido sin perderlos al cambiar el catálogo.

**¿Es necesaria? Sí, desde que el pedido tenga más de un producto. Es
indispensable para calcular totales y conservar el detalle histórico exacto;
una sola tabla de pedidos sin sus líneas no permitiría reconstruir la compra.**

Tabla existente/creada por la migración: `public.order_items`

Campos exactos definidos por la migración:

- `id bigint`: PK `GENERATED ALWAYS AS IDENTITY`.
- `order_id bigint`: `NOT NULL FK orders(id) ON DELETE CASCADE`.
- `product_id uuid`: `NOT NULL FK products(product_id)`; el SQL actual no
  especifica acción de borrado, por lo que la eliminación de un producto
  referenciado queda restringida por defecto. Mantener ese comportamiento para
  proteger historial.
- `quantity integer`: `NOT NULL CHECK (quantity > 0)`.
- `shade text`: nullable; tono/variante elegido.
- `unit_price numeric(12,2)`: `NOT NULL`; precio snapshot al crear el pedido,
  `CHECK (unit_price >= 0)`.
- `line_total numeric(12,2)`: `NOT NULL`; total snapshot de la línea,
  `CHECK (line_total >= 0)`.

El esquema actual no incluye `product_name` ni una columna `discount` por
línea. Recomendación: agregar `product_name text NOT NULL` (y opcionalmente
`product_slug text`) en una migración si el historial debe seguir siendo
legible aunque el producto cambie de nombre o se elimine. Si se aplican
descuentos por línea, guardar también el importe snapshot y definir la fórmula
de `line_total` en servidor. No asumir que `line_total` se calcula solo en la
base: la migración solo valida que sea no negativo.

Integraciones pendientes:

- [ ] Ejecutar y verificar la tabla `order_items` remota.
- [ ] Conectar las líneas con el detalle administrativo.
- [ ] Guardar cada producto seleccionado.
- [ ] Conservar nombre y precio del momento de compra.
- [ ] Asociar variante o tono cuando exista.
- [ ] Calcular totales con descuentos.
- [ ] Mantener historial aunque el producto sea editado posteriormente.

### 9. Configuración de tienda

**Objetivo:** centralizar nombre, WhatsApp, redes sociales e información de
entrega para que la interfaz pública y el panel compartan los mismos datos.

**¿Es necesaria? Sí. Es esencial para reemplazar variables y textos
incrustados por una configuración editable. Puede comenzar con una sola fila
de configuración única.**

Tabla a crear: `public.store_settings`

Usar una sola fila (por ejemplo, `id = 1`) para la configuración de esta tienda.
Aplicar una restricción que impida filas adicionales; no guardar secretos en
esta tabla.

- `id smallint`: PK, `NOT NULL DEFAULT 1 CHECK (id = 1)`; garantiza una sola
  configuración.
- `store_name text`: `NOT NULL`; nombre público, no vacío.
- `whatsapp_number text`: `NOT NULL`; formato internacional normalizado como
  dígitos con prefijo, sin `+`, espacios ni guiones si se usa directamente en
  el enlace.
- `instagram_url`, `facebook_url text`: `NULL`; URLs HTTPS validadas en
  servidor.
- `delivery_info text`: `NULL`; texto público de zonas/condiciones, no datos
  particulares de pedidos.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; trigger
  para `updated_at`.

No hay relación obligatoria con otras tablas. Si se necesita almacenar más de
una tienda, quitar el singleton y modelar tiendas explícitamente antes de
asociar productos o pedidos a una.

Integraciones pendientes:

- [ ] Guardar información de contacto.
- [ ] Actualizar el número de WhatsApp.
- [ ] Recuperar datos después de recargar.
- [ ] Validar formato de teléfono.
- [ ] Mostrar enlaces sociales en la tienda.
- [ ] Mostrar información de entrega.

### 10. Banner principal

**Objetivo:** administrar desde el panel el título, descripción, imagen,
visibilidad y enlaces del hero público.

**¿Es necesaria? Sí para completar la pantalla de configuración ya creada.
Puede comenzar como parte de `store_settings` si se busca menos complejidad,
pero una tabla separada facilita un carrusel futuro o varios banners.**

Tabla a crear: `public.banners` (preferible si se prevén varios banners)

Campos recomendados:

- `id uuid`: PK, `NOT NULL DEFAULT gen_random_uuid()`.
- `badge text`: `NULL`; etiqueta breve.
- `title text`: `NOT NULL`; titular no vacío.
- `description text`: `NULL`; descripción.
- `image_url text`: `NULL`; ruta/URL de Storage.
- `primary_action text`, `primary_href text`: ambos nullable; si se muestra la
  acción, exigir también destino válido.
- `secondary_action text`, `secondary_href text`: ambos nullable; misma regla.
- `visible boolean`: `NOT NULL DEFAULT false`; publicar solo después de
  validar contenido e imagen.
- `display_order integer`: `NOT NULL DEFAULT 0 CHECK (display_order >= 0)`.
- `starts_at`, `ends_at timestamptz`: nullable si se requiere programación;
  cuando ambas existan, `ends_at > starts_at`.
- `created_at`, `updated_at timestamptz`: `NOT NULL DEFAULT now()`; trigger
  para `updated_at`.

No necesita FK a productos. Validar enlaces en servidor: permitir rutas
internas relativas seguras o URLs HTTPS; rechazar esquemas como `javascript:`.
Si solo habrá un hero, puede guardarse en `store_settings`; elegir una sola
opción y no mantener ambas fuentes de verdad.

Integraciones pendientes:

- [ ] Guardar textos.
- [ ] Subir la imagen.
- [ ] Cambiar visibilidad.
- [ ] Configurar enlaces.
- [ ] Validar rutas internas o URLs externas.
- [ ] Mostrar el mismo banner en la tienda pública.

### 11. Usuarios administradores

**Objetivo:** identificar quién accede al panel, asignar permisos y limitar
las operaciones administrativas.

**¿Es necesaria? Sí. Ya existe autenticación Supabase y el panel debe
protegerse por rol para evitar accesos no autorizados.**

Tablas existentes/proveedor: `auth.users` y `public.profiles`

No crear `admin_profiles`: la migración ya usa `profiles` para todos los roles.
Campos asumidos por la migración:

- `id_user uuid`: FK/identificador asociado a `auth.users.id`, único; la
  migración aplica `UNIQUE (id_user)`. Verificar si además es la PK del esquema
  heredado.
- `full_name text`: nombre de presentación; la función de la migración lo
  rellena desde metadata/correo de Auth.
- `role text`: `NOT NULL DEFAULT 'customer'`; CHECK actual: `customer`,
  `admin`, `staff`. El rol debe asignarse desde un contexto administrativo
  confiable; nunca confiar en metadata editable por el usuario.
- `created_at`: conservar/añadir `timestamptz NOT NULL DEFAULT now()` si la
  tabla heredada no lo tiene.

`email` se obtiene de `auth.users`; no duplicarlo salvo una necesidad concreta.
`active` no está definido por la migración: no asumir que existe ni que protege
el acceso. Si se necesita, agregarlo explícitamente y comprobarlo en las
políticas RLS y en el servidor.

Relación: `auth.users 1:0..1 profiles`, por `profiles.id_user`. El trigger
`private.handle_new_user()` crea perfil con rol `customer`; luego un
administrador autorizado puede asignar `admin`/`staff`. El perfil de usuario
no debe poder elevar su propio rol.

Integraciones pendientes:

- [x] Reemplazar el acceso demostrativo por inicio de sesión Supabase.
- [ ] Crear usuarios autorizados en Supabase Auth.
- [ ] Crear sus perfiles y asignar roles.
- [ ] Ejecutar y comprobar las políticas y el disparador de perfiles.
- [ ] Proteger todas las operaciones administrativas en servidor y RLS.
- [ ] Implementar recuperación de contraseña.
- [ ] Añadir cierre de sesión en el panel.
- [ ] Ocultar opciones según permisos.

### 12. Registro de actividad

**Objetivo:** registrar quién creó, modificó o eliminó productos, pedidos y
configuración, aportando trazabilidad y soporte ante errores.

**¿Es necesaria? Opcional para el lanzamiento. Es recomendable después de
conectar las operaciones principales, porque ayuda a auditar cambios, pero
no bloquea catálogo, pedidos ni autenticación.**

Tabla opcional: `public.audit_logs`

Crear tras conectar las operaciones principales. Los registros deberían
generarse desde servidor o triggers confiables; no permitir que el cliente
declare libremente quién hizo una modificación.

- `id bigint`: PK `GENERATED ALWAYS AS IDENTITY`.
- `admin_user_id uuid`: nullable FK a `auth.users(id) ON DELETE SET NULL`; el
  evento se conserva aunque se elimine la cuenta.
- `entity text`: `NOT NULL`; nombre de entidad permitido por lista
  controlada (por ejemplo `products`, `orders`, `categories`).
- `entity_id text`: `NOT NULL`; identificador del registro como texto porque
  las entidades pueden tener tipos de PK distintos. No es FK polimórfica real.
- `action text`: `NOT NULL CHECK (action IN ('insert', 'update', 'delete'))`.
- `old_values jsonb`, `new_values jsonb`: nullable; guardar solo los campos
  necesarios y excluir contraseñas, tokens y datos sensibles innecesarios.
- `created_at timestamptz`: `NOT NULL DEFAULT now()`.

No se puede crear una FK de `entity_id` a varias tablas simultáneamente. Añadir
un índice por `(entity, entity_id, created_at DESC)` y restringir lectura a
administradores. Definir retención y protección de datos antes de almacenar
valores anteriores.

Integraciones pendientes:

- [ ] Registrar cambios de productos.
- [ ] Registrar cambios de pedidos.
- [ ] Registrar cambios de configuración.
- [ ] Consultar auditoría en el panel.
- [ ] Restringir su acceso a administradores.

### Reglas comunes de relaciones y acceso

- Declarar las FK en una migración SQL versionada; no basta con que los
  formularios envíen un identificador coincidente.
- Crear índices sobre las columnas FK usadas para consultas (por ejemplo,
  `products.category_id`, `offer_products.product_id`,
  `orders.customer_id`). PostgreSQL no crea automáticamente índices en el
  lado que referencia.
- Activar RLS en cada tabla expuesta por la API. Lectura pública solo para
  categorías activas, productos disponibles, imágenes de esos productos,
  ofertas vigentes y banners visibles. Escritura reservada a `admin`/`staff`
  mediante `profiles.role`.
- Los pedidos públicos necesitan una política de inserción acotada; no dar a
  `anon` permiso para leer/actualizar pedidos ni para cambiar precios o estado.
  Calcular y validar cantidades, precios y totales en servidor/transacción.
- `store_settings` puede tener lectura pública de campos no sensibles, pero
  solo escritura de personal autorizado. No expongas notas internas de
  clientes ni `audit_logs`.
- Mantener la moneda elegida consistente en productos, ofertas y pedidos. Si
  se soportan varias monedas, guardar el código ISO 4217 junto al precio y
  congelarlo en el pedido; no mezclar importes de monedas distintas.

## Integración del carrito y los pedidos

- [ ] Mantener el carrito en navegador como respaldo temporal.
- [x] Mantener el carrito actual en almacenamiento local.
- [ ] Validar disponibilidad al iniciar el pedido.
- [ ] Recalcular precios con descuentos vigentes.
- [ ] Crear el pedido persistente antes o después de abrir WhatsApp.
- [ ] Añadir un identificador único a la solicitud.
- [ ] Evitar que el usuario pierda el pedido al borrar el navegador.
- [ ] Permitir reordenar pedidos existentes.
- [ ] Sincronizar el pedido con el panel administrativo.

## Integración de archivos e imágenes

- [ ] Crear almacenamiento público o privado según el tipo.
- [ ] Definir tamaño máximo de archivo.
- [ ] Validar tipos de imagen.
- [ ] Generar nombres seguros y únicos.
- [ ] Comprimir imágenes cuando sea posible.
- [ ] Crear variantes responsivas si la infraestructura lo permite.
- [ ] Eliminar archivos al borrar registros.
- [ ] Evitar imágenes huérfanas.

## Actualización de la tienda pública

- [ ] Reemplazar `src/data/products.ts` como fuente principal por datos reales.
- [ ] Mostrar categorías desde la base de datos.
- [ ] Mostrar productos disponibles únicamente.
- [ ] Incorporar oferta y precio final.
- [ ] Mantener enlaces públicos mediante slugs.
- [ ] Mostrar estados de carga.
- [ ] Mostrar estados vacíos.
- [ ] Mostrar errores sin exponer detalles internos.
- [ ] Revalidar datos después de cambios administrativos.

## Validaciones necesarias

### Productos

- [ ] Nombre obligatorio.
- [ ] Descripción obligatoria o opcional según decisión.
- [ ] Categoría obligatoria.
- [ ] Precio numérico no negativo (y mayor que cero si no se permiten muestras gratuitas).
- [ ] Imagen principal obligatoria solo si se define una columna/fuente de imagen y el negocio la exige.
- [ ] `available` y `featured` booleanos con valores predeterminados.

### Categorías

- [ ] Nombre único.
- [ ] Slug único.
- [ ] Imagen opcional; exigirla solo si el diseño de la tienda lo requiere.
- [ ] No eliminar si tiene productos (FK con `ON DELETE RESTRICT`).

### Ofertas

- [ ] Nombre obligatorio.
- [ ] `discount_type` válido y descuento positivo; porcentaje máximo 100.
- [ ] Al menos un producto asociado.
- [ ] Fecha final posterior a la fecha inicial.
- [ ] Definir y validar si las ofertas se acumulan (recomendación: no).

### Pedidos

- [ ] Nombre obligatorio.
- [ ] Teléfono obligatorio y válido para pedidos por WhatsApp.
- [ ] Al menos un producto.
- [ ] Cantidad mayor que cero.
- [ ] Precio, subtotal y total calculados/validados en servidor; guardar valores snapshot.
- [ ] Estado limitado a los valores del `CHECK` actual en `orders`.

## Pruebas recomendadas

- [ ] Crear, editar y eliminar categorías.
- [ ] Crear, editar y eliminar productos.
- [ ] Subir y ordenar galería.
- [ ] Cambiar disponibilidad y destacado.
- [ ] Crear ofertas individuales y combinadas.
- [ ] Crear, filtrar y cerrar pedidos.
- [ ] Recargar y comprobar persistencia.
- [ ] Validar permisos sin iniciar sesión.
- [ ] Validar permisos con usuario administrador.
- [ ] Probar móvil y escritorio.
- [ ] Probar errores de base de datos.
- [ ] Probar archivo demasiado grande o formato inválido.
- [ ] Probar formulario vacío y datos incorrectos.
- [ ] Ejecutar lint y build.

## Fases sugeridas

### Fase 0 — Activación de Supabase

- [x] Instalar Supabase CLI si aún no está disponible.
- [x] Vincular el proyecto.
- [x] Ejecutar la migración (tablas creadas en `test.sql`).
- [x] Código de conexión creado (`src/lib/supabase/`, `src/hooks/`).
- [x] Frontend conectado a Supabase (catalogo, producto, pedido, carrito).
- [ ] Crear un usuario administrador en Supabase Auth.
- [ ] Asignar rol `admin`/`staff` en `public.profiles`.
- [ ] Confirmar que `/admin` funciona con acceso real.
- [ ] Confirmar que una cuenta sin permiso no puede entrar.

Estado: código de conexión y frontend integrados; pendiente crear admin y verificar acceso.

### Fase 1 — Base de datos y autenticación

- [x] Tablas principales creadas.
- [x] Código de conexión creado (clientes, hooks de productos, pedidos, auth).
- [x] Frontend conectado: catálogo, detalle de producto, pedido.
- [ ] Exponer tablas en la Data API de Supabase.
- [ ] Verificar políticas RLS activas en cada tabla.
- [x] Autenticación y sesiones configuradas (clientes de Supabase listos).
- [ ] Proteger rutas administrativas.

### Fase 2 — Categorías y productos

- Conectar categorías.
- Conectar productos.
- Conectar imágenes.
- Reemplazar datos demostrativos públicos.

### Fase 3 — Ofertas y precios

- Conectar ofertas individuales y combinadas.
- Conectar descuentos.
- Unificar cálculo de precios.

### Fase 4 — Pedidos

- Crear pedidos desde el flujo público.
- Conectar la tabla de pedidos.
- Conectar detalle y estados.
- Añadir historial y auditoría básica.

### Fase 5 — Configuración

- Conectar datos de tienda.
- Conectar WhatsApp.
- Conectar redes sociales.
- Conectar banner principal.

### Fase 6 — Verificación y lanzamiento

- Pruebas completas.
- Corrección de errores.
- Revisión de seguridad.
- Preparación de producción.
- Migración de datos reales.

## Criterios de finalización

La integración puede considerarse completa cuando:

- [ ] Los datos persisten después de recargar.
- [ ] Los cambios administrativos aparecen en la tienda pública.
- [ ] No quedan datos principales dependientes de estados de React.
- [ ] Los pedidos pueden crear, consultar y actualizarse.
- [ ] Las imágenes pueden subirse y eliminarse.
- [x] Las rutas administrativas están protegidas en el proxy.
- [ ] Las operaciones administrativas están protegidas además por RLS.
- Los errores son visibles y recuperables.
- [x] Lint pasa correctamente.
- [x] Build pasa correctamente.
- [ ] Los datos sensibles están protegidos en producción.

## Próximos pasos inmediatos

1. Verificar `.env`: `NEXT_PUBLIC_SUPABASE_ANON_KEY` debe tener la clave real de Supabase Dashboard → API → Settings.
2. Exponer en Supabase Dashboard → API → Data API las tablas: `products`, `image`, `categories`, `offers`, `offer_products`, `store_settings`, `banners`, `orders`, `order_items`, `profiles`.
3. Crear el usuario administrador en Supabase Auth (Authentication → Users).
4. Ejecutar en SQL Editor para asignar rol admin:
   ```sql
   insert into public.profiles (id_user, full_name, role)
   values ('<AUTH_USER_ID>', 'Administrador', 'admin')
   on conflict (id_user) do update set role = 'admin';
   ```
5. Iniciar sesión en `/admin/login`.
6. Verificar el acceso y el bloqueo de cuentas sin permiso.
7. Conectar las pantallas del admin (productos, categorías, ofertas, pedidos, configuración) usando los hooks de Supabase.
8. Retirar de las pantallas los datos demostrativos ya reemplazados.