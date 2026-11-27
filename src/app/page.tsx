
import { Header } from "@/components/layout/header";
import { CategoriesSection } from "@/modules/home/components/categories-section";
import { HeroSection } from "@/modules/home/components/hero-section";
import { OffersSection } from "@/modules/home/components/offers-section";
import { CatalogPreviewSection } from "@/modules/home/components/catalog-preview-section";
import { HowToOrderSection } from "@/modules/home/components/how-to-order-section";
import { WhatsAppFloatButton } from "@/components/layout/whatsapp-float-button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <OffersSection />
        <CatalogPreviewSection />
        <HowToOrderSection />
      </main>

      <WhatsAppFloatButton />
    </div>
  );
}
