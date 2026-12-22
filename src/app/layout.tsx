
import type { Metadata } from "next";
import {
  Instrument_Sans,
  Red_Hat_Text,
  Spline_Sans_Mono,
  Geist,
} from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import { SiteChrome } from "@/components/layout/site-chrome";
import { CartProvider } from "@/modules/cart/cart-provider";
import { StoreSettingsProvider } from "@/modules/store/store-settings-provider";
import { getPublicStoreSettings } from "@/lib/store-settings";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const redHatText = Red_Hat_Text({
  variable: "--font-red-hat-text",
  subsets: ["latin"],
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-sans-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Farmasi Cuba | Belleza y cuidado personal",
    template: "%s | Farmasi Cuba",
  },
  description:
    "Descubre productos Farmasi de belleza, maquillaje y cuidado personal en Cuba.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const storeSettings = await getPublicStoreSettings();

  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn(instrumentSans.variable, redHatText.variable, splineSansMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <StoreSettingsProvider settings={storeSettings}>
          <CartProvider>
            <SiteChrome>{children}</SiteChrome>
          </CartProvider>
        </StoreSettingsProvider>
      </body>
    </html>
  );
}
