import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileTabBar from "@/components/MobileTabBar";
import Providers from "@/components/Providers";
import { Ambient, ScrollProgress } from "@/components/fx";
import { getCurrentUser } from "@/lib/auth";
import { site } from "@/lib/content";
import "./globals.css";
import { publicSiteUrl } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", style: ["normal", "italic"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl()),
  title: { default: `${site.name} — India's verified spice & commodity marketplace`, template: `%s · ${site.name}` },
  description: site.description,
  icons: { icon: "/favicon.svg", apple: "/pwa-icon/180" },
  appleWebApp: { capable: true, title: "ImpexSphere", statusBarStyle: "black-translucent" },
  openGraph: { title: site.name, description: site.description, siteName: site.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#050a17", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await getCurrentUser();
  const headerUser = u ? { name: u.name, email: u.email, role: u.role, hasSupplier: !!u.supplier } : null;
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body>
        <Providers signedIn={!!u}>
          <Ambient />
          <ScrollProgress />
          <Header user={headerUser} />
          <main>{children}</main>
          <Footer />
          {headerUser && <MobileTabBar user={headerUser} />}
        </Providers>
      </body>
    </html>
  );
}
