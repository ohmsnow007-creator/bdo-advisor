import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";

const base = process.env.PAGES_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "BDO Advisor — SEA",
  description: "บอกผู้เล่นใหม่ BDO SEA ว่าต้องทำอะไรต่อ",
  manifest: `${base}/manifest.webmanifest`,
  icons: { apple: `${base}/apple-touch-icon.png`, icon: `${base}/icon-192.png` },
  appleWebApp: { capable: true, title: "BDO Advisor", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#0f1117",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full bg-bdo-dark">
        <Providers>
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
