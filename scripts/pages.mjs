/**
 * Arma la versión para GitHub Pages en la carpeta formulario/:  npm run pages
 *
 * Pages solo sirve archivos, así que esta versión no lleva panel ni base de
 * datos: al terminar, el formulario abre WhatsApp con las respuestas escritas.
 * La dirección sale de "homepage" en package.json; si cambia el nombre del
 * repositorio hay que actualizarla y volver a ejecutar el comando.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const { homepage } = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
const CARPETA = "formulario";
const sitio = `${homepage.replace(/\/$/, "")}/${CARPETA}`;

// Se compila una copia, para no mover ni un archivo del proyecto.
const copia = join(raiz, ".pages");
rmSync(copia, { recursive: true, force: true });
for (const f of ["src", "public", "next.config.ts", "postcss.config.mjs", "tsconfig.json"]) cpSync(join(raiz, f), join(copia, f), { recursive: true });
for (const f of ["src/app/admin", "src/app/api", "src/app/robots.ts", "src/componentes/panel", "src/proxy.ts"]) rmSync(join(copia, f), { recursive: true });

const { status } = spawnSync(process.execPath, [join(raiz, "node_modules/next/dist/bin/next"), "build"], {
  cwd: copia,
  stdio: "inherit",
  env: { ...process.env, SOLO_WHATSAPP: "1", RUTA_BASE: new URL(sitio).pathname, SITIO_URL: sitio },
});
if (status !== 0 || !existsSync(join(copia, "out/index.html"))) process.exit(status || 1);

const destino = join(raiz, CARPETA);
rmSync(destino, { recursive: true, force: true });
cpSync(join(copia, "out"), destino, { recursive: true });
rmSync(copia, { recursive: true, force: true });

// La raíz del repositorio lleva al formulario y tiene la vista previa para WhatsApp.
const portada = readFileSync(join(destino, "index.html"), "utf8");
const etiquetas = (portada.match(/<title>.*?<\/title>|<meta (?:name="description"|property="og:|name="twitter:)[^>]*>/g) ?? []).join("\n");
writeFileSync(
  join(raiz, "index.html"),
  `<!doctype html>
<html lang="es-MX">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Generado por scripts/pages.mjs -->
${etiquetas}
<link rel="canonical" href="${sitio}/">
<style>html{background:#000}a{color:#fff;font:16px system-ui}</style>
<script>location.replace("${CARPETA}/" + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=${CARPETA}/"><a href="${CARPETA}/">Abrir el formulario de VANTIA</a></noscript>
</html>
`,
);
// Sin esto, Pages ignora las carpetas que empiezan con guion bajo.
writeFileSync(join(raiz, ".nojekyll"), "");
console.log(`\nListo: ${CARPETA}/ e index.html. Súbelos a GitHub y quedan en ${homepage}/`);
