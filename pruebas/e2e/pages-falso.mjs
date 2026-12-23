/** Sirve el repositorio como lo hace GitHub Pages, para probar lo que de verdad se publica. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../..", import.meta.url));
const { homepage } = JSON.parse(await readFile(join(raiz, "package.json"), "utf8"));
const base = `${new URL(homepage).pathname}/`;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };

createServer(async (req, res) => {
  const ruta = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  // Pages distingue mayúsculas en el nombre del repositorio.
  if (!ruta.startsWith(base)) return res.writeHead(404).end();
  let archivo = ruta.slice(base.length);
  if (!archivo || archivo.endsWith("/")) archivo += "index.html";
  if (!/^(index\.html|formulario\/)/.test(archivo)) return res.writeHead(404).end();
  try {
    const datos = await readFile(join(raiz, archivo));
    res.writeHead(200, { "Content-Type": TIPOS[extname(archivo)] ?? "application/octet-stream" }).end(datos);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4020, "127.0.0.1");
