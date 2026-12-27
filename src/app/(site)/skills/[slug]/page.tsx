import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Capa } from "@/components/site/capa";
import { Cartao } from "@/components/site/cartao";
import { Copiar } from "@/components/site/menu";
import { bytes, date } from "@/lib/format";
import { frente } from "@/lib/exame.mjs";
import { renderMarkdown } from "@/lib/markdown";
import { URL_SITE } from "@/lib/marca";
import { arquivo, contar, listaArquivos, publica, publicas, versoes } from "@/lib/skills";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ arquivo?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = await publica((await params).slug); if (!s) return { title: "Página não encontrada", robots: { index: false } };
  return { title: `${s.titulo}, skill do Claude Code`, description: s.resumo.slice(0, 158), alternates: { canonical: `/skills/${s.slug}` }, openGraph: { title: s.titulo, description: s.resumo, url: `/skills/${s.slug}`, type: "article" } };
}
export default async function Pagina({ params, searchParams }: P) {
  const s = await publica((await params).slug); if (!s) notFound();
  const pedido = (await searchParams).arquivo, nome = s.aberta && typeof pedido === "string" ? pedido : "SKILL.md";
  const [lista, vs, todas, arq] = await Promise.all([listaArquivos(s.id), versoes(s.id), publicas(), s.aberta ? arquivo(s.id, nome) : null]);
  if (!pedido) contar("ver", s.id).catch(() => {});
  if (s.aberta && pedido && !arq) notFound();
  const i = todas.findIndex((x) => x.id === s.id), outras = todas.filter((x) => x.id !== s.id && x.categoria === s.categoria).concat(todas.filter((x) => x.categoria !== s.categoria && x.destaque && x.id !== s.id)).slice(0, 3), instala = s.aberta && vs.length > 0;
  const texto = arq?.texto ? arq.conteudo.toString("utf8") : "", md = /\.md$/i.test(nome);
  const ld = { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: s.titulo, description: s.resumo, author: { "@type": s.autor === "Estevam Souza" ? "Person" : "Organization", name: s.autor }, inLanguage: s.idioma, url: `${URL_SITE}/skills/${s.slug}`, ...(s.licenca ? { license: s.licenca } : {}), dateModified: s.atualizado_em, isAccessibleForFree: true };
  const dados: [string, React.ReactNode][] = [["Feita para", s.para], ["Autor", s.autor_url ? <a key="a" href={s.autor_url} rel="noopener" className="underline">{s.autor}</a> : s.autor], ["Licença", s.licenca ?? "não informada"], ["Idioma", s.idioma === "en" ? "inglês" : "português"], ["Tamanho", `${s.arquivos} ${s.arquivos === 1 ? "arquivo" : "arquivos"}, ${bytes(s.tamanho)}`], ["Atualizada em", date(s.atualizado_em)], ...(s.downloads ? [["Baixada", `${s.downloads.toLocaleString("pt-BR")} ${s.downloads === 1 ? "vez" : "vezes"}`] as [string, string]] : []), ...(s.origem_repo && !s.origem_privada ? [["Origem", <a key="g" href={`https://github.com/${s.origem_repo}`} rel="noopener" className="break-all underline">{s.origem_repo}</a>] as [string, React.ReactNode]] : [])];
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <section className="escuro bg-tinta text-osso"><div className="caixa grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_.85fr] lg:py-20"><div><nav aria-label="Você está em" className="flex flex-wrap gap-2 text-[14px] text-white/75"><Link href="/skills" className="hover:text-lima">Skills</Link><span aria-hidden>/</span><Link href={`/skills?categoria=${encodeURIComponent(s.categoria)}`} className="hover:text-lima">{s.categoria}</Link></nav><h1 className="mt-5 !text-[clamp(30px,4.3vw,60px)]">{s.titulo}</h1><p className="mt-6 text-[clamp(17px,1.5vw,21px)] text-white/85">{s.resumo}</p>
      <div className="mt-9">{instala ? <><Copiar escuro slug={s.slug} texto={`curl -fsSL ${URL_SITE}/i/${s.slug} | sh`} /><div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4"><a href={`/baixar/${s.slug}`} className="bot bot-p" download>Baixar .zip</a><a href={`/i/${s.slug}`} className="text-[15px] underline underline-offset-4 hover:text-lima">Ler o instalador antes</a><span className="font-mono text-[13.5px] text-white/75">versão {s.versao}</span></div></> : <div className="border border-white/25 p-6"><p className="tit text-[16px] text-lima">Código fechado por enquanto</p><p className="mt-2 text-[15.5px] text-white/85">Esta skill mora em um repositório privado. A página mostra o que ela faz; o texto e o pacote só aparecem quando o autor liberar.</p><Link href={`/contato?assunto=liberar&skill=${s.slug}`} className="bot bot-p mt-5">Pedir a liberação</Link></div>}</div></div><Capa s={s} i={i < 0 ? 0 : i} /></div></section>

    <section className="claro py-14 lg:py-20"><div className="caixa grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="min-w-0">
      <h2 className="!text-[clamp(22px,2.3vw,32px)]">Quando usar</h2><p className="mt-5 whitespace-pre-line text-[17px]">{s.usar}</p>
      {arq ? <div className="mt-12" id="arquivo"><div className="flex flex-wrap items-center justify-between gap-3 bg-tinta px-5 py-3.5 text-osso"><h2 className="!font-mono !text-[14px] !tracking-normal break-all">{nome}</h2><span className="font-mono text-[13px] text-white/75">{bytes(arq.tamanho)}</span></div><div className="border border-t-0 border-risco p-5 sm:p-9">{!arq.texto ? <p className="text-cinza">Este arquivo não é texto. Ele vem dentro do .zip.</p> : md ? <div className="md" dangerouslySetInnerHTML={{ __html: renderMarkdown(frente(texto).corpo, `/skills/${s.slug}?arquivo=`) }} /> : <pre className="overflow-x-auto font-mono text-[13px] leading-[1.7]"><code>{texto}</code></pre>}</div></div>
        : <div className="mt-12"><h2 className="!text-[clamp(22px,2.3vw,32px)]">O que vem dentro</h2><ul className="mt-5 border border-risco font-mono text-[14px]">{lista.map((a) => <li key={a.id} className="flex justify-between gap-4 border-b border-risco px-5 py-3 last:border-0"><span className="break-all">{a.caminho}</span><span className="shrink-0 text-cinza">{bytes(a.tamanho)}</span></li>)}</ul></div>}
      {vs.length > 0 && <div className="mt-12"><h2 className="!text-[clamp(22px,2.3vw,32px)]">Versões</h2><ol className="mt-5">{vs.map((v) => <li key={v.id} className="border-t border-risco py-5"><p className="flex flex-wrap items-baseline justify-between gap-2"><b className="tit text-[17px]">{v.versao}</b><span className="text-[14px] text-cinza">{date(v.criado_em)}, {bytes(v.tamanho)}</span></p>{v.novidades && <p className="mt-1.5">{v.novidades}</p>}{s.aberta && <p className="mt-2 break-all font-mono text-[12px] text-cinza">sha256 {v.sha256}</p>}</li>)}</ol></div>}
    </div>
    <aside className="space-y-6">
      {s.aberta && <nav aria-label="Arquivos da skill" className="bg-tinta p-6 text-osso escuro"><h2 className="!text-[17px]">Arquivos</h2><ul className="mt-4 max-h-[420px] overflow-y-auto font-mono text-[13px]">{lista.map((a) => <li key={a.id}><Link scroll={false} prefetch={false} href={`/skills/${s.slug}?arquivo=${encodeURIComponent(a.caminho)}#arquivo`} aria-current={a.caminho === nome ? "true" : undefined} className={`block break-all border-t border-white/15 py-2.5 hover:text-lima ${a.caminho === nome ? "text-lima" : ""}`}>{a.caminho}</Link></li>)}</ul></nav>}
      <div className="bg-osso p-6"><h2 className="!text-[17px]">Ficha</h2><dl className="mt-4 text-[15px]">{dados.map(([k, v]) => <div key={k} className="flex justify-between gap-5 border-t border-risco py-2.5"><dt className="shrink-0 text-cinza">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl></div>
      <div className="bg-osso p-6"><h2 className="flex items-end justify-between !text-[17px]">Nota <span className="text-[38px] leading-none">{s.nota}</span></h2><ul className="mt-4 text-[14.5px]">{s.criterios.map((c) => <li key={c.t} className="border-t border-risco py-2.5"><span className="flex gap-3"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center text-[11px] font-bold ${c.ok ? "bg-lima" : "bg-coral text-white"}`} aria-label={c.ok ? "passou" : "não passou"}>{c.ok ? "✓" : "!"}</span><span>{c.t}{c.d && <span className="block text-[13px] text-cinza">{c.d}</span>}</span></span></li>)}</ul></div>
    </aside></div></section>
    {outras.length > 0 && <section className="claro bg-osso py-16 lg:py-24"><div className="mx-auto max-w-[1720px] px-4 lg:px-9"><h2 className="text-center !text-[clamp(24px,3vw,44px)]">Combina com</h2><div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">{outras.map((x) => <Cartao key={x.id} s={x} i={todas.findIndex((y) => y.id === x.id)} />)}</div></div></section>}
  </>;
}
