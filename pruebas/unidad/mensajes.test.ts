import { describe, expect, it } from "vitest";
import { mensajesDeSolicitud, partir } from "@/lib/mensajes";
import { ejemplo } from "../ejemplo";

const junto = (t: string) => t.replace(/\s+/g, "");
const peso = (t: string) => encodeURIComponent(t).length;

describe("mensajes de WhatsApp", () => {
  it("una solicitud normal cabe en un solo mensaje", () => {
    const [mensaje, ...mas] = mensajesDeSolicitud(ejemplo());
    expect(mas).toEqual([]);
    expect(mensaje).toMatch(/^Hola, quiero solicitar una propuesta web\.\n\n/);
    expect(mensaje).toContain("Presupuesto estimado: $10,000 – $20,000 MXN");
    expect(mensaje).toContain("WhatsApp: +52 311 123 4567");
    expect(mensaje).toContain("Páginas de referencia: https://apple.com/");
  });

  it("parte lo largo sin perder ni una letra y sin pasarse", () => {
    const texto = `${"Renglón con acentos áéí. ".repeat(90)}\n\n${"🍤".repeat(900)}\nFin`;
    const partes = partir(texto, 1000);
    expect(partes.length).toBeGreaterThan(3);
    for (const p of partes) expect(peso(p)).toBeLessThanOrEqual(1000);
    expect(junto(partes.join(""))).toBe(junto(texto));
  });

  it("numera los mensajes cuando son varios", () => {
    const partes = mensajesDeSolicitud(ejemplo({ descripcion: "ñ".repeat(1900) }));
    expect(partes.length).toBeGreaterThan(1);
    partes.forEach((p, i) => {
      expect(p.startsWith(`(${i + 1} de ${partes.length})\n`)).toBe(true);
      expect(peso(p)).toBeLessThanOrEqual(4000);
    });
  });

  it("no falla con un emoji cortado a la mitad", () => {
    expect(mensajesDeSolicitud(ejemplo({ descripcion: "Mariscos \ud83c" }))[0]).toContain("Descripción: Mariscos");
  });
});
