import type { Metadata, Viewport } from "next";
import "@fontsource/dotgothic16/400.css";
import "@fontsource/zen-maru-gothic/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "けいおん！レコーズ | バンド管理",
  description: "バンドとメンバーを管理するスマホ向けWebアプリ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#df79a4",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
