import { URL_SITE } from "@/lib/marca";
import { publicas } from "@/lib/skills";
export const dynamic = "force-dynamic";
/** Lista pública, só leitura, para quem quiser montar uma ferramenta em cima. */
export async function GET() {
  return Response.json({ skills: (await publicas()).map((s) => ({ nome: s.slug, titulo: s.titulo, resumo: s.resumo, categoria: s.categoria, para: s.para, autor: s.autor, licenca: s.licenca, versao: s.versao, nota: s.nota, codigo_aberto: s.aberta, pagina: `${URL_SITE}/skills/${s.slug}`, ...(s.aberta && s.versao ? { pacote: `${URL_SITE}/baixar/${s.slug}` } : {}) })) }, { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } });
}
