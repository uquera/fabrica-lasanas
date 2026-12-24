import { Fragment } from "react";
import { TIENDA_URL, pesos, type Categoria, type Club, type Local, type Plato } from "@/lib/pos-publico";

const TITULO = "font-(family-name:--font-portada) text-3xl font-bold text-balance text-[#8b1e1e] md:text-4xl";

/** «lasañas, fetuchinis y canelones», cada una con enlace a su sección de la tienda. */
function EnlacesCategorias({ categorias }: { categorias: Categoria[] }) {
  return categorias.map((c, i) => (
    <Fragment key={c.id}>
      {i > 0 && (i === categorias.length - 1 ? " y " : ", ")}
      <a href={`${TIENDA_URL}#cat-${c.id}`} className="font-semibold text-[#b94e1d] underline underline-offset-4 hover:no-underline">
        {c.nombre.toLocaleLowerCase("es-CL")}
      </a>
    </Fragment>
  ));
}

export function Favoritos({ platos, categorias }: { platos: Plato[]; categorias: Categoria[] }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className={TITULO}>Lo que más nos piden</h2>
        <a href={TIENDA_URL} className="font-semibold text-[#b94e1d] underline-offset-4 hover:underline">Ver todos los platos</a>
      </div>
      {categorias.length > 0 && (
        <p className="mt-4 max-w-3xl text-lg text-[#6b3f3f]">
          Somos un restaurante italiano de especialidad en Iquique. Preparamos <EnlacesCategorias categorias={categorias} /> con recetas
          caseras. Pide online y retira en el local o recibe con delivery.
        </p>
      )}
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {platos.map((p) => (
          <li key={p.id}>
            <a href={`${TIENDA_URL}?p=${encodeURIComponent(p.id)}`} className="group block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.foto} alt={p.nombre} loading="lazy" width={443} height={443} className="aspect-square w-full rounded-2xl object-cover" />
              <h3 className="mt-3 font-bold leading-snug group-hover:underline">{p.nombre}</h3>
              <p className="mt-0.5 font-semibold text-[#8b1e1e]">{pesos(p.precio)}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function cierre(dias: number) {
  if (dias <= 0) return "Termina hoy.";
  return dias === 1 ? "Queda 1 día." : `Quedan ${dias} días.`;
}

export function SeccionClub({ club }: { club: Club }) {
  return (
    <section className="bg-[#8b1e1e] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <h2 className="font-(family-name:--font-portada) text-3xl font-bold text-balance md:text-4xl">Cada pedido suma puntos</h2>
          <p className="mt-4 max-w-md text-lg text-[#f6dcdc]">
            Únete gratis al club de Doña Any. Los que más puntos juntan en la temporada se llevan un premio.
          </p>
          <a href="/pos/club" className="mt-7 inline-block rounded-full bg-white px-7 py-3.5 font-bold text-[#8b1e1e] transition-colors hover:bg-[#fbf6ee]">
            Ver el club
          </a>
        </div>
        <div>
          <p className="font-semibold text-[#f6dcdc]">{club.titulo ? `${club.titulo}. ` : ""}{cierre(club.diasRestantes)}</p>
          <ol className="mt-3 divide-y divide-white/20 border-y border-white/20">
            {club.premios.map((p) => (
              <li key={p.puesto} className="flex items-baseline gap-5 py-4">
                <span className="font-(family-name:--font-portada) w-10 text-3xl font-bold text-[#f2b35c]">{p.puesto}.º</span>
                <span className="text-lg font-semibold">{p.premio}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Negocios() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
        <div>
          <h2 className={TITULO}>¿Tienes un negocio?</h2>
          <p className="mt-3 max-w-2xl text-lg text-[#6b3f3f]">
            Fabricamos lasañas listas para vender en restaurantes, casinos, minimarkets y tiendas. Te las despachamos refrigeradas y etiquetadas.
          </p>
        </div>
        <a href="/landing" className="justify-self-start rounded-full border-2 border-[#8b1e1e] px-7 py-3.5 font-bold text-[#8b1e1e] transition-colors hover:bg-[#8b1e1e] hover:text-white">
          Vender Doña Any en mi local
        </a>
      </div>
    </section>
  );
}

export function Pie({ local, whatsapp }: { local: Local; whatsapp: string }) {
  const enlace = "underline-offset-4 hover:underline";
  return (
    <footer className="border-t border-[#e8d2d2] bg-[#f3e9e0]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-[15px] md:flex-row md:items-end md:justify-between">
        <address className="space-y-1 not-italic">
          <p className="font-bold">Doña Any</p>
          <p>{local.direccion}, Iquique</p>
          {local.horario.map((h) => <p key={h}>{h}</p>)}
        </address>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-3">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={enlace}>WhatsApp</a>
          <a href={local.instagram} target="_blank" rel="noopener noreferrer" className={enlace}>Instagram</a>
          <a href={local.facebook} target="_blank" rel="noopener noreferrer" className={enlace}>Facebook</a>
          <a href="/landing" className={enlace}>Para negocios</a>
          <a href="/login" rel="nofollow" className={`${enlace} text-[#804f4f]`}>Acceso equipo</a>
        </nav>
      </div>
    </footer>
  );
}
