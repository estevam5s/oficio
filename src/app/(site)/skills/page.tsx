import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Titulo } from "@/components/site/casca";
import { Cartao } from "@/components/site/cartao";
import { q as banco } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { CATEGORIAS, DESCRICAO_CATEGORIA } from "@/lib/marca";
import { publicas } from "@/lib/skills";

type P = { searchParams: Promise<{ q?: string; categoria?: string; so?: string; ordem?: string }> };
const um = (x: unknown) => (typeof x === "string" ? x.slice(0, 80) : "");
export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const s = await searchParams, c = CATEGORIAS.find((x) => x === s.categoria);
  return { title: c ? `Skills de ${c.toLowerCase()} para o Claude Code` : "Todas as skills para o Claude Code", description: c ? DESCRICAO_CATEGORIA[c] : "Procure por nome, assunto ou gaveta. Cada skill mostra arquivos, nota, licença e origem.", alternates: { canonical: c ? `/skills?categoria=${encodeURIComponent(c)}` : "/skills" }, ...(s.q ? { robots: { index: false } } : {}) };
}
export default async function Lista({ searchParams }: P) {
  const p = await searchParams, f = { q: um(p.q).trim(), categoria: um(p.categoria), so: um(p.so), ordem: um(p.ordem) }, [r, tudo] = await Promise.all([publicas(f), publicas()]);
  if (f.q.length > 2) { const h = await headers(); if (dentroDoLimite(`b:${h.get("x-forwarded-for")?.split(",")[0]}`, 20, 60) && !/@|\d{6,}/.test(f.q)) await banco("insert into buscas (termo, vazias) values ($1,$2) on conflict (termo) do update set n=buscas.n+1, vazias=buscas.vazias+excluded.vazias, ultima=now()", [f.q.toLowerCase().slice(0, 60), r.length ? 0 : 1]).catch(() => {}); }
  const url = (x: Partial<typeof f>) => { const u = new URLSearchParams(Object.entries({ ...f, ...x }).filter(([, v]) => v) as [string, string][]).toString(); return u ? `/skills?${u}` : "/skills"; };
  const fil = "tit inline-flex min-h-11 items-center gap-2 border px-4 text-[12.5px]", on = "border-tinta bg-tinta text-white", off = "border-risco bg-white hover:border-tinta";
  return <><Titulo t={f.categoria || "Todas as skills"} s={<p>{f.categoria ? DESCRICAO_CATEGORIA[f.categoria] ?? "" : "Procure pelo trabalho que precisa fazer."}</p>} />
    <section className="claro bg-osso py-14 lg:py-20"><div className="mx-auto max-w-[1720px] px-4 lg:px-9">
      <form role="search" action="/skills" className="flex max-sm:flex-col"><label htmlFor="q" className="sr-only">Procurar skill</label><input id="q" name="q" type="search" defaultValue={f.q} maxLength={80} placeholder="Por exemplo: login, Stripe, planilha" className="campo flex-1" />{f.categoria && <input type="hidden" name="categoria" value={f.categoria} />}<button className="bot bot-tinta">Procurar</button></form>
      <nav aria-label="Gavetas" className="mt-6 flex flex-wrap gap-2"><Link href={url({ categoria: "" })} className={`${fil} ${!f.categoria ? on : off}`} aria-current={!f.categoria ? "true" : undefined}>Todas <span className="font-mono font-normal">{tudo.length}</span></Link>{CATEGORIAS.map((c) => ({ c, n: tudo.filter((x) => x.categoria === c).length })).filter((x) => x.n).map(({ c, n }) => <Link key={c} href={url({ categoria: c })} className={`${fil} ${f.categoria === c ? on : off}`} aria-current={f.categoria === c ? "true" : undefined}>{c} <span className="font-mono font-normal">{n}</span></Link>)}</nav>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-risco py-4 text-[15px]"><p role="status">{r.length} {r.length === 1 ? "skill" : "skills"}{f.q && <> para <b>{f.q}</b></>}</p><div className="flex flex-wrap gap-x-6 gap-y-2"><Link className={f.so === "abertas" ? "font-semibold underline" : "hover:underline"} href={url({ so: f.so === "abertas" ? "" : "abertas" })}>Só com código aberto</Link>{([["", "Escolhidas"], ["novas", "Mexidas há pouco"], ["procuradas", "Mais baixadas"], ["nome", "De A a Z"]] as const).map(([k, n]) => <Link key={k} href={url({ ordem: k })} className={f.ordem === k ? "font-semibold underline" : "text-cinza hover:underline"} aria-current={f.ordem === k ? "true" : undefined}>{n}</Link>)}</div></div>
      {r.length ? <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 xl:grid-cols-3">{r.map((s, i) => <Cartao key={s.id} s={s} i={tudo.findIndex((x) => x.id === s.id) || i} h="h2" />)}</div> : <div className="mt-14 bg-white p-10 text-center"><h2 className="!text-[26px]">Nenhuma skill com esse nome</h2><p className="mt-3 text-cinza">Tente uma palavra mais curta ou diga o que você precisa.</p><p className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/skills" className="bot bot-p">Limpar a busca</Link><Link href="/contato?assunto=pedido" className="bot bot-p bot-tinta">Pedir uma skill</Link></p></div>}
    </div></section></>;
}
