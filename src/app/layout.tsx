import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { fetchInitialSiteState } from "@/lib/api";
import { SiteProvider } from "@/components/SiteProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileActionBar } from "@/components/MobileActionBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "ADITYA VILLAS | Luxury Private Villa & Suites",
    template: "%s | ADITYA VILLAS",
  },
  description:
    "Explore rooms, live tariffs, villa facilities, and photo gallery at ADITYA VILLAS. Contact us directly via phone or WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#19231E",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialState = await fetchInitialSiteState();

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-ivory text-forest flex flex-col">
        <SiteProvider initialState={initialState}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileActionBar />
        </SiteProvider>
      </body>
    </html>
  );
}
