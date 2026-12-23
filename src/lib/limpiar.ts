import { limpiarAdaptativas } from "@/contenido/adaptativas";
import { normalizarUrl } from "./enlaces";
import type { Respuestas } from "./esquema";

/** Lo que recibe VANTIA: con ligas completas y solo con respuestas que correspondan a este negocio. */
export const limpiar = (r: Respuestas): Respuestas => ({
  ...r,
  referencias: r.referencias.map(normalizarUrl).filter((u) => u !== null),
  adaptativas: limpiarAdaptativas(r.nicho, r.tipos, r.adaptativas),
  objetivoOtro: r.objetivos.includes("otro") ? r.objetivoOtro : "",
  enlaces: r.presencia.includes("ninguna") ? "" : r.enlaces,
  correo: r.correo.trim().toLowerCase(),
});
