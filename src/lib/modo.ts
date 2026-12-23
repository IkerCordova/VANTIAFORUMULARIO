/**
 * El sitio funciona de dos maneras:
 *
 * - Completo (Vercel): guarda en Supabase, avisa por correo y tiene panel.
 * - Solo WhatsApp (GitHub Pages, `npm run pages`): ahí no hay servidor, así que
 *   el formulario termina en un mensaje de WhatsApp con todas las respuestas.
 *
 * next.config.ts fija el valor al compilar.
 */
export const SOLO_WHATSAPP = process.env.SOLO_WHATSAPP === "1";
