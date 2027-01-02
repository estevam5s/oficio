import Link from "next/link";
import { Nome } from "@/components/marca";
import { LEGAL_LINKS } from "@/lib/legal-links";
import { CATEGORIAS } from "@/lib/marca";
import { ajustes } from "@/lib/skills";
import { MenuCelular, NavLinks, Topo } from "./menu";

export const Asterisco = ({ className = "size-7" }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="4.2" aria-hidden="true"><path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11" /></svg>;
export function Letreiro({ frases }: { frases: string[] }) {
  const v = Array.from({ length: Math.max(2, Math.ceil(8 / Math.max(1, frases.length))) }, () => frases).flat();
  return <div className="escuro overflow-hidden bg-anil py-6 text-osso"><p className="sr-only">{frases.join(". ")}</p><div className="letreiro" aria-hidden="true">{[0, 1].map((k) => <div key={k} className="flex shrink-0">{v.map((f, i) => <span key={i} className="tit flex items-center gap-7 pr-7 text-[clamp(20px,2.4vw,32px)] whitespace-nowrap">{f}<Asterisco className="size-7 text-lima" /></span>)}</div>)}</div></div>;
}
export function Cabeca() {
  return <header className="escuro sticky top-0 z-50 bg-tinta text-white"><div className="mx-auto flex h-[84px] max-w-[1840px] items-center justify-between gap-6 px-4 sm:px-8 lg:h-[102px] lg:px-12"><Link href="/" aria-label="Ofício, página inicial" className="text-[27px] lg:text-[30px]"><Nome /></Link><nav aria-label="Principal" className="menu hidden items-center gap-9 lg:flex"><NavLinks /></nav><div className="flex items-center gap-3"><Link href="/skills" className="bot bot-p max-sm:hidden">Ver as skills</Link><MenuCelular /></div></div></header>;
}
export async function Pe() {
  const a = await ajustes().catch(() => ({ faixa: ["Leia antes de instalar"] }));
  return <><Letreiro frases={a.faixa} /><footer className="escuro bg-tinta text-osso"><div className="caixa grid gap-12 py-20 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
    <div><Link href="/" className="text-[34px]" aria-label="Ofício, página inicial"><Nome /></Link><p className="mt-5 max-w-[330px] text-[15px] text-white/75">Skills para o Claude Code escritas por Estevam Souza enquanto construía os próprios sistemas. Projeto independente, sem ligação com a Anthropic.</p></div>
    <Coluna t="Páginas" l={[["/skills", "Todas as skills"], ["/instalar", "Como instalar"], ["/sobre", "Sobre"], ["/contato", "Contato"], ["/login", "Entrar no painel"]]} />
    <Coluna t="Gavetas" l={CATEGORIAS.filter((c) => c !== "Outros").map((c) => [`/skills?categoria=${encodeURIComponent(c)}`, c])} />
    <Coluna t="Documentos" l={LEGAL_LINKS} />
  </div><div className="caixa flex flex-wrap justify-between gap-3 border-t border-white/15 py-7 text-[14px] text-white/75"><p>© {new Date().getFullYear()} Estevam Souza</p><p>Claude e Claude Code são marcas da Anthropic.</p></div></footer><Topo /></>;
}
const Coluna = ({ t, l }: { t: string; l: readonly (readonly [string, string])[] }) => <nav aria-label={t}><h2 className="!text-[17px]">{t}</h2><ul className="mt-5 space-y-2.5 text-[15px] text-white/75">{l.map(([h, n]) => <li key={h}><Link href={h} prefetch={false} className="hover:text-lima">{n}</Link></li>)}</ul></nav>;
export function Titulo({ t, s, trilha }: { t: string; s?: React.ReactNode; trilha?: [string, string][] }) {
  return <div className="escuro bg-tinta text-osso"><div className="caixa py-16 lg:py-24">{trilha && <nav aria-label="Você está em" className="mb-6 flex flex-wrap gap-2 text-[14px] text-white/70"><Link href="/" className="hover:text-lima">Início</Link>{trilha.map(([h, n]) => <span key={h} className="flex gap-2"><span aria-hidden>/</span><Link href={h} className="hover:text-lima">{n}</Link></span>)}</nav>}<h1 className="!text-[clamp(30px,5vw,68px)]">{t}</h1>{s && <div className="mt-6 max-w-[780px] text-[clamp(17px,1.6vw,22px)] text-white/85">{s}</div>}</div></div>;
}
