import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { Cabecera, FranjaEnvio, Hero } from "@/components/portada/Inicio";
import { Favoritos, Negocios, Pie, SeccionClub } from "@/components/portada/Secciones";
import { cargarPortada } from "@/lib/pos-publico";

// Portada pública de donnaany.com. El login del equipo está en /login.
export const revalidate = 300;

const playfair = Playfair_Display({ variable: "--font-portada", subsets: ["latin"], weight: "700" });

const TITULO = "Doña Any | Lasañas y pastas a domicilio en Iquique";
const DESCRIPCION =
  "Lasañas caseras y pastas en Iquique. Pide online con delivery o retira en Padre Hurtado 2245. Con molto amore.";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITULO, description: DESCRIPCION, url: "/", siteName: "Doña Any", locale: "es_CL", type: "website",
    images: [{ url: "/portada/og.jpg", width: 1200, height: 630, alt: "Lasaña de Doña Any" }],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: ["/portada/og.jpg"] },
};

// La ficha del restaurante la publica la tienda; aquí solo se apunta a ella para no duplicarla.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://donnaany.com/#website",
  url: "https://donnaany.com/",
  name: "Doña Any",
  inLanguage: "es-CL",
  publisher: { "@id": "https://donnaany.com/pos/tienda#local" },
};

export default async function PortadaPage() {
  const { platos, local, promo, club } = await cargarPortada();
  const whatsapp = `https://wa.me/${local.telefono.replace(/\D/g, "")}?text=${encodeURIComponent("Hola, quiero hacer un pedido")}`;
  return (
    <div className={`${playfair.variable} min-h-screen bg-[#fbf6ee] font-sans text-[#421616]`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Cabecera />
      <main>
        <Hero local={local} whatsapp={whatsapp} />
        {promo && <FranjaEnvio promo={promo} />}
        {platos.length > 0 && <Favoritos platos={platos} />}
        {club && <SeccionClub club={club} />}
        <Negocios />
      </main>
      <Pie local={local} whatsapp={whatsapp} />
    </div>
  );
}
