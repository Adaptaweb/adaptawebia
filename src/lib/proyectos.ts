import datos from "../data/proyectos.json";

/**
 * La data, el orden y los textos vienen del portafolio personal
 * (portfolio-json, src/data/cv.json -> projects). Para actualizar, se copia
 * esa lista tal cual a src/data/proyectos.json junto con sus medios.
 */

/** Formato del marco: ventana del navegador, teléfono, tablet o lámina de tienda. */
export type Formato = "web" | "phone" | "tablet" | "lamina";

/**
 * Una pantalla del reproductor.
 *
 * - `src` con `foto` falso: base de un par de clips, `${src}-claro.mp4` y
 *   `${src}-oscuro.mp4`, cada uno con su póster `.webp`.
 * - `src` con `foto`: base de un par de capturas fijas, `${src}-claro.webp` y
 *   `${src}-oscuro.webp`.
 * - `still`: una imagen única, sin versión clara u oscura.
 *
 * El selector de Demos.astro alterna entre claro y oscuro las dos primeras.
 */
export interface Medio {
  src?: string;
  foto?: boolean;
  still?: string;
  caption: string;
  title?: string;
  device?: Formato;
}

export interface Nodo {
  name: string;
  detail: string;
  primary?: boolean;
}

export interface Detalle {
  title: string;
  text: string;
}

/** Imagen de la tarjeta del índice. */
export interface Miniatura {
  /** Base de un par claro/oscuro (clips, o capturas si `still`). */
  base?: string;
  /** Imagen única. */
  src?: string;
  /** Con `base`: solo hay capturas, sin clip para el hover. */
  still?: boolean;
  /** Clip del hover cuando la miniatura es una imagen única. */
  video?: string;
  frame: "phone" | "browser";
  domain?: string;
  alt: string;
  wide?: boolean;
}

export interface Promo {
  src: string;
  poster: string;
  caption: string;
  vertical?: boolean;
  youtube?: string;
}

export interface Proyecto {
  slug: string;
  name: string;
  shortName?: string;
  type: string;
  entity: string;
  startDate: string;
  endDate?: string;
  description: string;
  summary?: string;
  highlights?: (string | Detalle)[];
  uxDetails?: Detalle[];
  keywords: string[];
  problem?: string;
  context?: string[];
  decisions?: Detalle[];
  architecture?: { clients: Nodo[]; services: Nodo[]; data: Nodo[] };
  results?: string[];
  url?: string;
  urlLabel?: string;
  media?: Medio[];
  /** Capturas fijas con versión clara y oscura (base sin sufijo). */
  shots?: { src: string; caption: string; title?: string }[];
  /** Láminas de la ficha de la tienda. */
  gallery?: { src: string; caption: string }[];
  stores?: { googlePlay?: string; ios?: string };
  promo?: Promo;
  thumb?: Miniatura;
}

export const proyectos = datos as Proyecto[];

/**
 * Solo los que tienen material para sostener un caso completo. Los demás
 * tienen su página igual, pero la tarjeta lo dice distinto.
 */
export const tieneFicha = (p: Proyecto) => Boolean(p.problem);

export const fichas = proyectos.filter(tieneFicha);

export const porSlug = (slug: string) => proyectos.find((p) => p.slug === slug);

/**
 * Las pantallas que muestra el reproductor de la página del proyecto: las
 * demos grabadas; si no hay, las capturas fijas; si tampoco, las láminas de
 * la tienda.
 */
export function pantallas(p: Proyecto): Medio[] {
  if (p.media?.length) return p.media;
  if (p.shots?.length) return p.shots.map((s) => ({ ...s, foto: true }));
  if (p.gallery?.length) return p.gallery.map((g) => ({ still: g.src, caption: g.caption, device: "lamina" }));
  return [];
}

/** Separa los highlights en frases sueltas y fichas con título. */
export function partirHighlights(lista: Proyecto["highlights"]) {
  const frases: string[] = [];
  const fichas: Detalle[] = [];
  for (const h of lista ?? []) {
    if (typeof h === "string") frases.push(h);
    else fichas.push(h);
  }
  return { frases, fichas };
}

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "2026-03" -> "marzo de 2026". Devuelve el rango cuando hay fecha de término. */
export function fecha(inicio: string, fin?: string) {
  const uno = (v: string) => {
    const [anio, mes] = v.split("-");
    return mes ? `${MESES[Number(mes) - 1]} de ${anio}` : anio;
  };
  if (!fin) return `desde ${uno(inicio)}`;
  return `${uno(inicio)} — ${uno(fin)}`;
}

/**
 * Lo que muestra la tarjeta del índice: la captura, el clip que se reproduce
 * al pasar el cursor y, cuando hay varios, la lista para encadenarlos.
 */
export function portada(p: Proyecto) {
  const t = p.thumb;
  if (t) {
    const device = t.frame === "phone" ? "phone" : "web";
    if (t.base) {
      const conClip = !t.still;
      const hermanos = conClip
        ? (p.media ?? []).filter((x) => (x.device ?? "web") === device && x.src)
        : [];
      return {
        img: `${t.base}-claro.webp`,
        video: conClip ? `${t.base}-claro.mp4` : null,
        base: conClip ? t.base : null,
        clips: hermanos.length > 1 ? hermanos.map((x) => x.src!) : null,
        device,
      };
    }
    return { img: t.src!, video: t.video ?? null, base: null, clips: null, device };
  }

  const m = p.media?.[0];
  if (!m) return null;
  const device = m.device === "phone" ? "phone" : "web";
  const hermanos = (p.media ?? []).filter((x) => (x.device ?? "web") === (m.device ?? "web") && x.src);
  return {
    img: m.still ?? `${m.src}-claro.webp`,
    video: m.src ? `${m.src}-claro.mp4` : null,
    base: m.src ?? null,
    clips: hermanos.length > 1 ? hermanos.map((x) => x.src!) : null,
    device,
  };
}

/** El rótulo de la barra del navegador: el de la miniatura, o el dominio si está publicado. */
export const dominio = (p: Proyecto) =>
  p.thumb?.domain ??
  (p.url?.startsWith("http") ? new URL(p.url).host : (p.shortName ?? p.name).toLowerCase());
