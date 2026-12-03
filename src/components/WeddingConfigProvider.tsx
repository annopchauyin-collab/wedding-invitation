"use client";

import React, { createContext, useContext } from "react";
import type { FullWeddingSettings } from "@/lib/types";

const WeddingConfigContext = createContext<FullWeddingSettings | null>(null);

export function WeddingConfigProvider({
  settings,
  children,
}: {
  settings: FullWeddingSettings;
  children: React.ReactNode;
}) {
  return (
    <WeddingConfigContext.Provider value={settings}>
      {children}
    </WeddingConfigContext.Provider>
  );
}

export function useWeddingConfig(): FullWeddingSettings {
  const ctx = useContext(WeddingConfigContext);
  if (!ctx) {
    throw new Error(
      "useWeddingConfig must be used inside WeddingConfigProvider"
    );
  }
  return ctx;
}
