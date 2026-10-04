"use client";

import { useEffect } from "react";
import type { ThemeColor } from "@/lib/themes";

export function ThemeSync({ theme }: { theme: ThemeColor }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return null;
}
