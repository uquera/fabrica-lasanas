import { Clock, MapPin, MessageCircle } from "lucide-react";
import { TIENDA_URL, pesos, type Local, type PromoEnvio } from "@/lib/pos-publico";

export function Cabecera() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e8d2d2] bg-[#fbf6ee]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <a href="#inicio" aria-label="Doña Any, inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/portada/logo.webp" alt="Doña Any" width={480} height={220} className="h-11 w-auto" />
        </a>
        <nav aria-label="Principal" className="flex items-center gap-6 text-sm font-semibold">
          <a href="/pos/carta" className="hidden hover:underline sm:block">Carta</a>
          <a href="/pos/club" className="hidden hover:underline sm:block">Club de puntos</a>
          <a href="/landing" className="hidden hover:underline md:block">Para negocios</a>
          <a href={TIENDA_URL} className="rounded-full bg-[#b94e1d] px-5 py-2.5 text-white transition-colors hover:bg-[#9c3f14]">
            Pedir ahora
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Hero({ local, whatsapp }: { local: Local; whatsapp: string }) {
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Doña Any, ${local.direccion}, Iquique`)}`;
  return (
    <section id="inicio" className="relative overflow-hidden bg-[#0f0301] text-white">
      <picture>
        <source media="(min-width: 1024px)" srcSet="/portada/lasana.webp" />
        <img
          src="/portada/lasana-movil.webp"
          alt="Lasaña de Doña Any gratinada con queso parmesano"
          fetchPriority="high"
          className="h-60 w-full object-cover sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[72%]"
        />
      </picture>
      <div className="absolute inset-0 hidden bg-gradient-to-r from-[#0f0301] from-28% to-transparent to-52% lg:block" />
      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-8 lg:py-28">
        <div className="max-w-lg">
          <h1 className="font-(family-name:--font-portada) text-[2.5rem] font-bold leading-[1.08] text-balance md:text-6xl">
            Restaurante de lasañas y pastas en Iquique
          </h1>
          <p className="mt-4 text-lg text-[#f0dccb]">Recetas caseras, hechas con molto amore.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={TIENDA_URL} className="rounded-full bg-[#c9531b] px-8 py-4 text-lg font-bold transition-colors hover:bg-[#b04512]">
              Pedir ahora
            </a>
            <a href="/pos/carta" className="rounded-full border border-white/50 px-7 py-4 text-lg font-semibold transition-colors hover:bg-white/10">
              Ver la carta
            </a>
          </div>
          <ul className="mt-9 space-y-2.5 text-[15px] text-[#f0dccb]">
            {local.horario.map((h) => (
              <li key={h} className="flex items-center gap-2.5"><Clock className="h-4 w-4 shrink-0" aria-hidden />{h}</li>
            ))}
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden />
              <a href={mapa} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{local.direccion}, Iquique</a>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">Escríbenos por WhatsApp</a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function FranjaEnvio({ promo }: { promo: PromoEnvio }) {
  return (
    <a href={TIENDA_URL} className="block bg-[#1f7a45] px-5 py-4 text-center text-white transition-colors hover:bg-[#1a693b]">
      <strong className="text-lg">{promo.nombre}:</strong>{" "}
      <span className="text-[15px]">
        envío a {pesos(promo.tarifa)}, {promo.dias}, si estás a {promo.radioKm.toLocaleString("es-CL")} km o menos del local.
      </span>
    </a>
  );
}
