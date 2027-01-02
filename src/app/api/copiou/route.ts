import { contar, publica } from "@/lib/skills";
import { dentroDoLimite } from "@/lib/limite";
export async function POST(r: Request) {
  if (Number(r.headers.get("content-length") ?? 0) > 100) return new Response(null, { status: 413 });
  const t = (await r.text()).slice(0, 64);
  if (/^[a-z0-9-]{2,64}$/.test(t) && dentroDoLimite(`p:${r.headers.get("x-forwarded-for")?.split(",")[0]}`, 10, 60)) { const s = await publica(t); if (s) await contar("copiar", s.id); }
  return new Response(null, { status: 204 });
}
