import Link from "next/link";
import type { Resumo } from "@/lib/skills";
import { Capa } from "./capa";
export function Cartao({ s, i, h = "h3" }: { s: Resumo; i: number; h?: "h2" | "h3" }) {
  const T = h;
  return <article className="surge group relative">{s.etiqueta && <span className="etq">{s.etiqueta}</span>}<div className="overflow-hidden"><Capa s={s} i={i} className="transition-transform duration-500 group-hover:scale-[1.03]" /></div><T className="mt-6 text-center !text-[20px]"><Link href={`/skills/${s.slug}`} prefetch={false} className="after:absolute after:inset-0">{s.titulo}</Link></T><p className="mx-auto mt-2 max-w-[400px] text-center text-[15px] text-cinza">{s.resumo}</p><p className="mt-2 text-center font-mono text-[12.5px] text-cinza">{s.aberta ? "código aberto" : "código fechado"}{s.downloads > 0 && `, ${s.downloads} ${s.downloads === 1 ? "download" : "downloads"}`}</p></article>;
}
