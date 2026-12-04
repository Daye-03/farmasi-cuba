# farmasi-cuba
Catálogo adaptable de productos FARMASI para Cuba. Incluye búsqueda por nombre,
filtros por categoría, detalle del producto y generación de solicitudes por
WhatsApp. El pedido se conserva en el navegador.

## Desarrollo

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Abre [http://localhost:3000](http://localhost:3000) para ver el catálogo.

## Configuración

Define `NEXT_PUBLIC_WHATSAPP_NUMBER` en `.env.local` con el número del negocio
en formato internacional, sin el signo `+` ni espacios. Si no se configura, el
enlace abre WhatsApp sin destinatario preseleccionado.

Edita la lista de productos, precios, descripciones e imágenes en
`src/data/products.ts`. Las imágenes deben estar dentro de `public`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
