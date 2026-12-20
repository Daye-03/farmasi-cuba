import { categories, products } from "@/data/products";

export interface AdminCategory {
  id: number;
  name: string;
  image: string;
  imageFile?: File;
}

export interface AdminGalleryImage {
  image_url: string;
  display_order: number;
  file?: File;
}

export interface AdminProduct {
  id: number;
  product_id: string;
  name_prod: string;
  description_prod: string;
  category_id: number | null;
  image: string;
  imageFile?: File;
  available: boolean;
  featured: boolean;
  price: number;
  images: AdminGalleryImage[];
}

export interface AdminOffer {
  id: string;
  name: string;
  description: string;
  type: "combo" | "individual";
  discount: number;
  productIds: number[];
  active: boolean;
}

export const demoCategoryData: AdminCategory[] = categories.map(
  (category, index) => ({
    ...category,
    id: index + 1,
  }),
);

export const demoProductData: AdminProduct[] = products.map(
  (product, index) => ({
    id: index + 1,
    product_id: `demo-${product.id}`,
    name_prod: product.name,
    description_prod: product.description,
    category_id:
      demoCategoryData.find((category) => category.name === product.category)
        ?.id ?? null,
    image: product.image,
    available: index !== 4,
    featured: index === 0 || index === 5,
    price: product.price,
    images: [],
  }),
);

export const demoOfferData: AdminOffer[] = [
  {
    id: "demo-combo-maquillaje",
    name: "Combo Maquillaje Total",
    description: "VFX Pro Base + Labial Coral + Shampoo Ajo",
    type: "combo",
    discount: 25,
    productIds: [1, 2, 4],
    active: true,
  },
  {
    id: "demo-duo-nutriplus",
    name: "Dúo Café Nutriplus",
    description: "Nutriplus Café + Crema Caléndula",
    type: "combo",
    discount: 20,
    productIds: [5, 7],
    active: true,
  },
];

export const demoProductDiscountData: Record<number, number> = {
  1: 10,
  2: 25,
  5: 15,
};
