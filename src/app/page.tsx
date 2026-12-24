import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { Cabecera, FranjaEnvio, Hero } from "@/components/portada/Inicio";
import { Favoritos, Negocios, Pie, SeccionClub } from "@/components/portada/Secciones";
import { LOCAL_ID, cargarPortada, fichaRestaurante, type Local } from "@/lib/pos-publico";

// Portada pública de donnaany.com. El login del equipo está en /login.
export const revalidate = 300;

const playfair = Playfair_Display({ variable: "--font-portada", subsets: ["latin"], weight: "700" });

const TITULO = "Doña Any | Restaurante de lasañas y pastas en Iquique";
const DESCRIPCION =
  "Restaurante italiano de especialidad en Iquique: lasañas caseras, fetuchinis, raviolis, ñoquis y canelones. Visítanos en Padre Hurtado 2245 o pide online.";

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

const sitioLd = {
  "@type": "WebSite",
  "@id": "https://donnaany.com/#website",
  url: "https://donnaany.com/",
  name: "Doña Any",
  inLanguage: "es-CL",
  publisher: { "@id": LOCAL_ID },
};

/** Sitio + ficha del restaurante. Los datos vienen del POS: se escapa «<» para no cerrar el script. */
const textoLd = (local: Local) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": [sitioLd, fichaRestaurante(local)] }).replace(/</g, "\\u003c");

export default async function PortadaPage() {
  const { platos, categorias, local, promo, club } = await cargarPortada();
  const whatsapp = `https://wa.me/${local.telefono.replace(/\D/g, "")}?text=${encodeURIComponent("Hola, quiero hacer un pedido")}`;
  return (
    <div className={`${playfair.variable} min-h-screen bg-[#fbf6ee] font-sans text-[#421616]`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: textoLd(local) }} />
      <Cabecera />
      <main>
        <Hero local={local} whatsapp={whatsapp} />
        {promo && <FranjaEnvio promo={promo} />}
        {platos.length > 0 && <Favoritos platos={platos} categorias={categorias} />}
        {club && <SeccionClub club={club} />}
        <Negocios />
      </main>
      <Pie local={local} whatsapp={whatsapp} />
    </div>
  );
}
