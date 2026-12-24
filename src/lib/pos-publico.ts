// Datos públicos del POS (donnaany.com/pos) para la portada: platos, horario, promo de envío y club.
// Todo se lee en vivo, así un cambio de precio u horario en el POS llega solo a la portada.

export const POS_URL = "https://donnaany.com/pos";
export const TIENDA_URL = "/pos/tienda";
/** Identificador del restaurante en los datos estructurados: el mismo que publica la tienda. */
export const LOCAL_ID = `${POS_URL}/tienda#local`;

/** Cada cuánto se refresca la portada (segundos). */
const REVALIDAR = 300;

/**
 * Los más pedidos en el POS entre sept. y dic. de 2026, sin bebidas y en orden.
 * Solo se usan si el POS no tiene productos marcados como destacados.
 */
const MAS_PEDIDOS = [
  "cmvh7l4pt0012ky7u4zqjpeo4", // Lasaña tradicional individual
  "cmvh7l4ok000wky7u6gfmm3f0", // Promo Trio
  "cmvh7l4k50009ky7uh4dwpxvk", // Tequeños
  "cmvh7l4o2000uky7u6r225hvo", // Promo Super Plus
  "cmvh7l4nq000sky7uput3by4o", // Promo mini
  "cmvh7l4jh0004ky7u5n8wljhf", // Milanesa Pollo Napolitana
];

/** Especialidades que se enlazan desde la portada, en orden. El id se lee del POS. */
const ESPECIALIDADES = ["Lasañas", "Fetuchinis", "Raviolis", "Ñoquis", "Canelones"];

export type Categoria = { id: string; nombre: string };
export type Plato = { id: string; nombre: string; descripcion: string | null; precio: number; foto: string };
export type PromoEnvio = { nombre: string; tarifa: number; radioKm: number; dias: string };
export type Local = { telefono: string; direccion: string; horario: string[]; instagram: string; facebook: string; ficha: LocalLd };
export type Club = { titulo: string; diasRestantes: number; premios: { puesto: number; premio: string }[] };

type ProductoPos = { id: string; name: string; description: string | null; price: number; imageUrl: string | null };
type MenuPos = { categories: { id: string; name: string; showOnStore?: boolean; products: ProductoPos[] }[]; featured: ProductoPos[] };
type HorarioLd = { dayOfWeek: string; opens: string; closes: string };
type LocalLd = {
  name?: string;
  url?: string;
  image?: string[];
  telephone?: string;
  priceRange?: string;
  hasMenu?: string;
  address?: { streetAddress?: string };
  sameAs?: string[];
  openingHoursSpecification?: HorarioLd[];
};

const LOCAL_BASE: Local = {
  telefono: "+56958315506",
  direccion: "Padre Hurtado 2245",
  horario: [],
  instagram: "https://instagram.com/donna.any",
  facebook: "https://www.facebook.com/Do%C3%B1a-Any-103297571480638",
  ficha: {},
};

async function pedir(ruta: string): Promise<Response> {
  const r = await fetch(`${POS_URL}${ruta}`, { next: { revalidate: REVALIDAR }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`POS ${ruta}: ${r.status}`);
  return r;
}

function urlFoto(u: string) {
  return u.startsWith("http") ? u : `/pos${u}`;
}

/** Destacados del POS o, si no hay, los más pedidos. Sin foto no entran. */
export function elegirPlatos(menu: MenuPos, cuantos = 4): Plato[] {
  const todos = menu.categories.flatMap((c) => c.products);
  const destacados = menu.featured.filter((p) => p.imageUrl);
  const lista = destacados.length >= cuantos
    ? destacados
    : MAS_PEDIDOS.map((id) => todos.find((p) => p.id === id)).filter((p): p is ProductoPos => !!p?.imageUrl);
  return lista.slice(0, cuantos).map((p) => ({
    id: p.id, nombre: p.name, descripcion: p.description, precio: p.price, foto: urlFoto(p.imageUrl as string),
  }));
}

/** Especialidades que existen hoy en la tienda y tienen platos. */
export function elegirCategorias(menu: MenuPos): Categoria[] {
  return ESPECIALIDADES.flatMap((nombre) => {
    const c = menu.categories.find((x) => x.name.trim() === nombre && x.showOnStore !== false && x.products.length > 0);
    return c ? [{ id: c.id, nombre }] : [];
  });
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIAS_LD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** La semana parte el lunes. */
const SEMANA = [1, 2, 3, 4, 5, 6, 0];

/** [1,2,3,4] → «lunes a jueves»; [1,3] → «lunes y miércoles»; los 7 → «todos los días». */
export function textoDias(dias: number[]): string {
  if (new Set(dias).size === 7) return "todos los días";
  const pos = SEMANA.map((d, i) => (dias.includes(d) ? i : -1)).filter((i) => i >= 0);
  const nombre = (i: number) => DIAS[SEMANA[i]];
  const seguidos = pos.every((p, i) => i === 0 || p === pos[i - 1] + 1);
  if (seguidos && pos.length > 2) return `${nombre(pos[0])} a ${nombre(pos[pos.length - 1])}`;
  const n = pos.map(nombre);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} y ${n[n.length - 1]}` : n[0] ?? "";
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Agrupa los días con el mismo horario: «Todos los días de 11:00 a 17:00». */
export function textoHorario(filas: HorarioLd[]): string[] {
  const porDia = new Map<number, string>();
  for (const f of filas) {
    const d = DIAS_LD.indexOf(f.dayOfWeek);
    if (d < 0) continue;
    const tramo = `${f.opens} a ${f.closes}`;
    porDia.set(d, porDia.has(d) ? `${porDia.get(d)} y ${tramo}` : tramo);
  }
  const grupos = new Map<string, number[]>();
  for (const d of SEMANA) {
    const h = porDia.get(d);
    if (h) grupos.set(h, [...(grupos.get(h) ?? []), d]);
  }
  return [...grupos].map(([h, ds]) => `${mayuscula(textoDias(ds))} de ${h}`);
}

/** Ficha del local (JSON-LD) que publica la tienda. */
export function leerLocal(html: string): Local {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) return LOCAL_BASE;
  const ld = JSON.parse(m[1]) as LocalLd;
  const red = (n: string) => ld.sameAs?.find((u) => u.includes(n));
  return {
    telefono: ld.telephone ?? LOCAL_BASE.telefono,
    direccion: ld.address?.streetAddress ?? LOCAL_BASE.direccion,
    horario: textoHorario(ld.openingHoursSpecification ?? []),
    instagram: red("instagram") ?? LOCAL_BASE.instagram,
    facebook: red("facebook") ?? LOCAL_BASE.facebook,
    ficha: ld,
  };
}

/** Ficha schema.org del restaurante, con los datos del POS y los fijos solo si el POS no los entrega. */
export function fichaRestaurante(local: Local) {
  const { ficha } = local;
  return {
    "@type": "Restaurant",
    "@id": LOCAL_ID,
    name: ficha.name ?? "Doña Any",
    url: ficha.url ?? `${POS_URL}/tienda`,
    image: ficha.image ?? ["https://donnaany.com/portada/og.jpg"],
    telephone: local.telefono,
    priceRange: ficha.priceRange ?? "$$",
    servesCuisine: ["Italiana", "Lasañas", "Pastas"],
    address: {
      "@type": "PostalAddress",
      streetAddress: local.direccion,
      addressLocality: "Iquique",
      addressRegion: "Tarapacá",
      addressCountry: "CL",
    },
    hasMenu: ficha.hasMenu ?? `${POS_URL}/carta`,
    sameAs: [local.instagram, local.facebook],
    // Sin valor (el POS no respondió al compilar), JSON.stringify omite el campo.
    openingHoursSpecification: ficha.openingHoursSpecification,
  };
}

/** Promo de envío («Delivery a luka») si está encendida en Tu Delivery → Envíos. */
export function leerPromo(html: string): PromoEnvio | null {
  const m = html.replace(/\\"/g, '"').match(/"promo":(\{"on":true[^{}]*\})/);
  if (!m) return null;
  const p = JSON.parse(m[1]) as { name?: string; fee?: number; radiusKm?: number; days?: number[] };
  if (!p.name || typeof p.fee !== "number" || typeof p.radiusKm !== "number" || !p.days?.length) return null;
  return { nombre: p.name, tarifa: p.fee, radioKm: p.radiusKm, dias: textoDias(p.days) };
}

async function cargarTienda() {
  const html = await (await pedir("/tienda")).text();
  return { local: leerLocal(html), promo: leerPromo(html) };
}

async function cargarClub(): Promise<Club | null> {
  const c = (await (await pedir("/api/public/club/mes")).json()) as {
    enabled: boolean; title?: string; daysLeft?: number; prizes?: { place: number; prize: string }[];
  };
  if (!c.enabled || !c.prizes?.length) return null;
  return {
    titulo: c.title ?? "",
    diasRestantes: c.daysLeft ?? 0,
    premios: c.prizes.map((p) => ({ puesto: p.place, premio: p.prize })),
  };
}

/**
 * Todo lo que muestra la portada. Si el POS no responde (por ejemplo, mientras se reinicia), se lanza el error:
 * Next sigue sirviendo la última versión buena. Solo al compilar, sin versión anterior, la sección se omite.
 */
export async function cargarPortada() {
  const compilando = process.env.NEXT_PHASE === "phase-production-build";
  const seguro = async <T>(fn: () => Promise<T>, vacio: T): Promise<T> => {
    try {
      return await fn();
    } catch (e) {
      console.error("[portada]", e instanceof Error ? e.message : e);
      if (compilando) return vacio;
      throw e;
    }
  };
  const [carta, tienda, club] = await Promise.all([
    seguro(async () => {
      const menu = (await (await pedir("/api/public/menu")).json()) as MenuPos;
      return { platos: elegirPlatos(menu), categorias: elegirCategorias(menu) };
    }, { platos: [], categorias: [] }),
    seguro(cargarTienda, { local: LOCAL_BASE, promo: null }),
    seguro(cargarClub, null),
  ]);
  return { ...carta, club, ...tienda };
}

export const pesos = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;
