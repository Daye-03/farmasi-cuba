
import { CategoriesSection } from "@/modules/home/components/categories-section";
import { HeroSection } from "@/modules/home/components/hero-section";
import { OffersSection } from "@/modules/home/components/offers-section";
import { CatalogPreviewSection } from "@/modules/home/components/catalog-preview-section";
import { HowToOrderSection } from "@/modules/home/components/how-to-order-section";

export default function HomeScreen() {
  return (
    <main>
        <HeroSection />
        <CategoriesSection />
        <OffersSection />
        <CatalogPreviewSection />
        <HowToOrderSection />
    </main>
  );
}
