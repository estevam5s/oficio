import { contar, publica, ultimoPacote } from "@/lib/skills";
import { dentroDoLimite } from "@/lib/limite";
export async function GET(r: Request, { params }: { params: Promise<{ slug: string }> }) {
  const s = await publica((await params).slug), p = s?.aberta ? await ultimoPacote(s.id) : null;
  if (!s || !p) return new Response("Skill não encontrada ou com o código fechado.\n", { status: 404 });
  const ip = r.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  if (!dentroDoLimite(`d:${ip}`, 30, 60)) return new Response("Muitos pedidos. Espere um minuto.\n", { status: 429 });
  if (dentroDoLimite(`dc:${ip}:${s.id}`, 1, 3600)) await contar(new URL(r.url).searchParams.get("por") === "comando" ? "instalar" : "baixar", s.id);
  return new Response(new Uint8Array(p.pacote), { headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${s.slug}.zip"`, "x-versao": p.versao, "x-sha256": p.sha256, "cache-control": "no-store" } });
}
