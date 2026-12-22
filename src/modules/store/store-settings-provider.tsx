"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  defaultPublicStoreSettings,
  type PublicStoreSettings,
} from "@/lib/store-settings-shared";

const StoreSettingsContext = createContext<PublicStoreSettings>(
  defaultPublicStoreSettings,
);

export function StoreSettingsProvider({
  settings,
  children,
}: {
  settings: PublicStoreSettings;
  children: ReactNode;
}) {
  return (
    <StoreSettingsContext.Provider value={settings}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): PublicStoreSettings {
  return useContext(StoreSettingsContext);
}
