import type { Respuestas } from "./esquema";
import { limpiar } from "./limpiar";
import { construirResumen, resumenEnTexto } from "./resumen";

/** Largo máximo del texto ya codificado en un enlace de wa.me. Más largo, algunos navegadores lo cortan. */
const MAXIMO = 4000;
const peso = (t: string) => encodeURIComponent(t).length;

/** Parte un texto sin perder nada: primero entre renglones, luego entre palabras. */
export function partir(texto: string, maximo: number): string[] {
  const partes: string[] = [];
  let actual = "";
  const agregar = (trozo: string) => {
    if (actual && peso(actual + trozo) > maximo) {
      partes.push(actual.trim());
      actual = "";
    }
    actual += trozo;
  };
  for (const renglon of texto.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    if (peso(renglon) <= maximo) agregar(renglon);
    else for (const palabra of renglon.match(/\S*\s|\S+$/g) ?? []) {
      if (peso(palabra) <= maximo) agregar(palabra);
      else for (const letra of palabra) agregar(letra);
    }
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes.filter(Boolean);
}

/** La solicitud como mensajes de WhatsApp. Casi siempre es uno; si escribieron mucho, van en varios. */
export function mensajesDeSolicitud(r: Respuestas): string[] {
  // Medio emoji (un texto pegado a la mitad) haría fallar la codificación del enlace.
  const texto = `Hola, quiero solicitar una propuesta web.\n\n${resumenEnTexto(construirResumen(limpiar(r)))}`.replace(/[\uD800-\uDFFF]/gu, "");
  const partes = partir(texto, MAXIMO - 40);
  return partes.length === 1 ? partes : partes.map((p, i) => `(${i + 1} de ${partes.length})\n${p}`);
}
