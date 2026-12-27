import type { MetadataRoute } from "next";
import { LEGAL, LEGAL_ISO } from "@/lib/legal";
import { CATEGORIAS, URL_SITE } from "@/lib/marca";
import { publicas } from "@/lib/skills";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await publicas().catch(() => []);
  return [{ url: URL_SITE, priority: 1 }, ...["/skills", "/instalar", "/sobre", "/contato"].map((p) => ({ url: URL_SITE + p, priority: 0.8 })), ...CATEGORIAS.filter((c) => s.some((x) => x.categoria === c)).map((c) => ({ url: `${URL_SITE}/skills?categoria=${encodeURIComponent(c)}` })), ...s.map((x) => ({ url: `${URL_SITE}/skills/${x.slug}`, lastModified: x.atualizado_em, priority: 0.9 })), ...["/legal", ...LEGAL.map((d) => `/legal/${d.slug}`)].map((p) => ({ url: URL_SITE + p, lastModified: LEGAL_ISO, priority: 0.3 }))];
}
