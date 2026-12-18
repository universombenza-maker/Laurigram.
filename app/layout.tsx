import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laurigram — liga pessoas",
  description: "Partilha momentos, acompanha amigos e descobre novas histórias no Laurigram.",
  manifest: "/manifest.webmanifest"
};
export const viewport: Viewport = { themeColor: "#100b1d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-AO"><body>{children}</body></html>;
}