export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge?: string;
  stock: string;
  description: string;
  benefits: string[];
  shades?: string[];
}

export const categories = [
  { name: "Maquillaje", image: "/images/categories/maquillaje.jpg" },
  { name: "Skincare", image: "/images/categories/skincare.jpg" },
  { name: "Cabello", image: "/images/categories/cabello.jpg" },
  { name: "Perfumes", image: "/images/categories/perfumes.jpg" },
  { name: "Corporal", image: "/images/categories/corporal.jpg" },
  { name: "Nutriplus", image: "/images/categories/nutriplus.jpg" },
];

export const products: Product[] = [
  {
    id: "vfx-base",
    slug: "vfx-pro-base",
    name: "VFX Pro Base",
    category: "Maquillaje",
    price: 16.5,
    image: "/images/products/crema.jpg",
    badge: "Top ventas",
    stock: "Disponible",
    description:
      "Base líquida de alta cobertura con acabado mate natural, pensada para acompañarte durante todo el día.",
    benefits: [
      "Controla el brillo sin resecar la piel.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
    shades: ["01 Porcelain", "02 Warm Beige", "03 Natural Rose", "04 Honey"],
  },
  {
    id: "labial-coral",
    slug: "labial-coral",
    name: "Labial Coral",
    category: "Maquillaje",
    price: 9,
    originalPrice: 12,
    image: "/images/products/producto2.jpg",
    badge: "-25%",
    stock: "Disponible",
    description:
      "Un tono coral versátil para darle color a tu look de día o de noche.",
    benefits: [
      "Color intenso y fácil de combinar.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
  {
    id: "gel-paprika",
    slug: "gel-paprika",
    name: "Gel Paprika",
    category: "Corporal",
    price: 14,
    image: "/images/products/images.jpg",
    badge: "Dr. C. Tuna",
    stock: "Disponible",
    description:
      "Gel corporal de la línea Dr. C. Tuna para sumar a tu rutina de cuidado personal.",
    benefits: [
      "Ideal para complementar tu cuidado corporal.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
  {
    id: "shampoo-ajo",
    slug: "shampoo-ajo",
    name: "Shampoo Ajo",
    category: "Cabello",
    price: 15,
    image: "/images/products/jabon.webp",
    badge: "Top ventas",
    stock: "Disponible",
    description:
      "Champú de ajo para una rutina capilar práctica y revitalizante.",
    benefits: [
      "Limpia el cabello como parte de tu rutina diaria.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
  {
    id: "nutriplus-cafe",
    slug: "nutriplus-cafe",
    name: "Nutriplus Café",
    category: "Nutriplus",
    price: 19.9,
    originalPrice: 25,
    image: "/images/products/producto4.jpg",
    badge: "-20%",
    stock: "Últimas unidades",
    description:
      "Una opción de la línea Nutriplus para disfrutar en tu día a día.",
    benefits: [
      "Práctico para incorporar a tu rutina.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
  {
    id: "perfume-hera",
    slug: "perfume-hera",
    name: "Perfume Hera",
    category: "Perfumes",
    price: 26,
    image: "/images/products/producto3.jpg",
    badge: "Nuevo",
    stock: "Disponible",
    description:
      "Una fragancia femenina para acompañarte en cada ocasión.",
    benefits: [
      "Aroma elegante para el día o la noche.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
  {
    id: "crema-calendula",
    slug: "crema-calendula",
    name: "Crema Caléndula",
    category: "Skincare",
    price: 13.5,
    image: "/images/products/serum.jpg",
    badge: "Skincare",
    stock: "Disponible",
    description:
      "Crema de caléndula para completar tu rutina de cuidado de la piel.",
    benefits: [
      "Una opción sencilla para tu rutina diaria.",
      "Producto original FARMASI, sellado de fábrica.",
    ],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
