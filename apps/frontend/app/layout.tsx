import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/organisms/navbar";
import { Footer } from "@/components/organisms/footer";

// Configuración de Tipografía: Personalidades combinadas [02-TRD, 20; 991]
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const montserrat = Montserrat({ 
  subsets: ["latin"], 
  variable: "--font-display",
  weight: ["700", "900"] 
});

export const metadata: Metadata = {
  title: "KINETIKA | Viste con Propósito",
  description: "La tienda oficial de la generación que no espera. Surtido nacional y contraentrega local en CDMX.",
  // Optimización Social-First (Meta Tags) [01-PRD, 1]
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "https://capital.store",
    siteName: "Capital Online",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body
        className={`${inter.variable} ${montserrat.variable} font-sans bg-background antialiased`}
      >
        {/* 1. ESTRUCTURA DE NAVEGACIÓN PERSISTENTE [4, 5] */}
        <div className="flex flex-col min-h-screen">
          <Navbar /> {/* Se mantiene sticky vía globals.css */}

          {/* 2. ÁREA DE CONTENIDO DINÁMICO */}
          <main className="flex-grow">
            {children}
          </main>

          {/* 3. CIERRE DE CONFIANZA (Acto III) [01-PRD, 12] */}
          <Footer />
        </div>

        {/* 4. VECTORES DE TRACKING (Growth Hacking) [02-TRD, 26] */}
        {/* Aquí se integrarían los scripts de Meta Pixel, TikTok Pixel y GA4 */}
      </body>
    </html>
  );
}