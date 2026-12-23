import type { Page } from "@playwright/test";
import { homepage } from "../../package.json";
import { mensajesDeSolicitud } from "@/lib/mensajes";
import { ejemplo } from "../ejemplo";
import { abrir, abrirEn, contestarTodo, expect, sinDesborde, test } from "./ayuda";

const SITIO = `http://127.0.0.1:4020${new URL(homepage).pathname}/`;

/** Ninguna prueba sale a WhatsApp: se contesta aquí mismo con una página vacía. */
const sinSalir = (page: Page) =>
  page.context().route("https://wa.me/**", (r) => r.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }));
const mensajeDe = (url: string) => {
  const u = new URL(url);
  expect(u.origin + u.pathname).toBe("https://wa.me/523111390156");
  return u.searchParams.get("text")!;
};

test("GitHub Pages: el formulario completo termina en WhatsApp @movil", async ({ page }) => {
  await sinSalir(page);
  const pedidos: string[] = [];
  page.on("response", (r) => { if (r.status() >= 400) pedidos.push(`${r.status()} ${r.url()}`); });

  await abrir(page, SITIO);
  await expect(page).toHaveURL(`${SITIO}formulario/`);
  await page.getByRole("button", { name: "Comenzar mi propuesta" }).click();
  await contestarTodo(page, "La Casona");
  await expect(page.getByText("Solo tendrás que tocar enviar.")).toBeVisible();

  const abierta = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Enviar por WhatsApp" }).click();
  const mensaje = mensajeDe((await abierta).url());
  for (const dato of ["La Casona", "Restaurante de mariscos", "Tepic, México", "Mariscos frescos y cocina nayarita.\nDesde 1998.", "Contratar personal", "Reparto propio", "Transferencia", "https://stripe.com/mx", "$10,000 – $20,000 MXN", "En 1-2 meses", "Ana Pérez Ruiz", "ana@lacasona.mx", "+52 311 123 4567"]) {
    expect(mensaje).toContain(dato);
  }

  await expect(page.getByRole("heading", { name: "Toca enviar en WhatsApp." })).toBeVisible();
  await expect(page.getByText("Solicitud enviada"), "No se puede asegurar que el mensaje se envió").toHaveCount(0);
  await expect(page.getByText("máximo 24 horas")).toBeVisible();
  expect(mensajeDe((await page.getByRole("link", { name: "Abrir WhatsApp" }).getAttribute("href"))!)).toBe(mensaje);
  await sinDesborde(page);

  // Si no lo mandó, sus respuestas siguen ahí.
  await page.getByRole("button", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("button", { name: "Continuar mi propuesta" })).toBeVisible();
  expect(pedidos).toEqual([]);
});

test("GitHub Pages: lo que no cabe en un mensaje va en varios, sin cortar nada", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await sinSalir(page);
  const r = ejemplo({ descripcion: "Ñandú, café y más. ".repeat(80).trim(), imprescindible: "¿Así? ¡Sí! ".repeat(120).trim() });
  const esperados = mensajesDeSolicitud(r);
  expect(esperados.length).toBeGreaterThan(1);

  await abrirEn(page, "contacto", 4, r, SITIO);
  await page.getByText("Autorizo a VANTIA").click({ position: { x: 5, y: 5 } });
  const abierta = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Enviar por WhatsApp" }).click();
  expect(mensajeDe((await abierta).url())).toBe(esperados[0]);
  await expect(page.getByText(`van en ${esperados.length} mensajes`)).toBeVisible();
  for (const [n, esperado] of esperados.entries()) {
    expect(mensajeDe((await page.getByRole("link", { name: `Abrir mensaje ${n + 1} de ${esperados.length}` }).getAttribute("href"))!)).toBe(esperado);
  }
  await page.getByRole("button", { name: "Copiar mis respuestas" }).click();
  await expect(page.getByText("Respuestas copiadas")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(esperados.join("\n\n"));
});

test("GitHub Pages: el aviso de privacidad dice lo que pasa en esta versión", async ({ page }) => {
  await abrir(page, SITIO);
  await page.getByRole("link", { name: "Aviso de privacidad" }).click();
  await expect(page).toHaveURL(`${SITIO}formulario/privacidad/`);
  await expect(page.getByText("Este sitio no guarda tus respuestas en ningún servidor")).toBeVisible();
  await sinDesborde(page);
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page).toHaveURL(`${SITIO}formulario/`);
});
