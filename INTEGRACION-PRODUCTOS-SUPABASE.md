# Supabase en el panel de administración

El panel usa Supabase Auth, Postgres y Storage. Los productos y las categorías
se consultan y guardan en la base de datos; las imágenes se suben al bucket
`product-images`.

## Configuración local

Configura estas variables en `.env.local` (o en el archivo de entorno local que
ya utilice el proyecto):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

También se acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY` como alternativa a la clave
publishable. Usa siempre la URL y la clave pública del mismo proyecto. Nunca
uses una `service_role` en variables `NEXT_PUBLIC_*`.

Reinicia `npm run dev` cuando cambies las variables.

## Preparar el proyecto de Supabase

1. Vincula el CLI al proyecto y aplica todas las migraciones incluidas:

   ```sh
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```

   Esto prepara las tablas y políticas del catálogo, el bucket de imágenes y
   las políticas de acceso. No sustituyas estas políticas por permisos de
   escritura públicos.

2. En Supabase Auth, crea el usuario que utilizarás para entrar en
   `/admin/login`. El perfil nuevo queda como `customer`; asígnale el rol de
   administrador desde el SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where id_user = (
     select id from auth.users where email = 'tu-correo@ejemplo.com'
   );
   ```

3. Si la Data API del proyecto requiere selección explícita de tablas, expón
   las tablas `products`, `image`, `categories` y `profiles` en el esquema
   `public`.

## Uso y diagnóstico

- `/admin/productos`: crea, edita y elimina productos; las imágenes principales
  y de galería se guardan en Storage. Las ediciones conservan las imágenes
  existentes cuando no se selecciona una galería nueva.
- `/admin/categorias`: crea, edita y elimina categorías. No permite borrar una
  categoría que todavía tenga productos asignados.
- Los cambios de disponibilidad y de producto destacado también se guardan en
  Supabase.
- Las sesiones del panel administrativo vencen a los 7 días desde el último
  inicio de sesión, aunque Supabase renueve los tokens mientras se usa la app.
- Las cargas por el formulario están limitadas a 10 MB por imagen y 24 MB en
  total; el bucket aplica el límite por archivo.
- Si aparece un error de acceso, verifica que el usuario tenga rol `admin` o
  `staff` y que las migraciones/RLS estén aplicadas. Un error 404 suele indicar
  una tabla no expuesta en la Data API o que falta aplicar una migración.
- El panel de ofertas y el de configuración todavía muestran datos de
  demostración; sus cambios no se guardan en Supabase.
