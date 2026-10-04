import type { ReactNode } from "react";
import { ThemeSync } from "@/components/theme-sync";
import type { ThemeColor } from "@/lib/themes";

export function AppShell({
  children,
  className = "",
  theme = "pink",
}: {
  children: ReactNode;
  className?: string;
  theme?: ThemeColor;
}) {
  return (
    <main className={`app-shell ${className}`} data-theme={theme}>
      <ThemeSync theme={theme} />
      {children}
    </main>
  );
}
