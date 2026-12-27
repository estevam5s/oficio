import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Cabeca, Pe } from "@/components/site/casca";
import { Soquete } from "@/components/marca";
import { publicas } from "@/lib/skills";
export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false, follow: false } };
export default async function NaoAchei() {
  await connection();
  const s = await publicas().then((x) => x.slice(0, 4)).catch(() => []);
  return <div className="site"><Cabeca /><main id="conteudo" tabIndex={-1}><section className="escuro bg-tinta py-16 text-center text-osso lg:py-24"><div className="caixa"><p className="tit flex items-center justify-center text-[clamp(110px,24vw,340px)] leading-none text-lima"><span className="sr-only">Erro 404</span><span aria-hidden>4</span><Soquete className="size-[.8em]" /><span aria-hidden>4</span></p><h1 className="mt-6 !text-[clamp(28px,4vw,54px)]">Essa peça não encaixa</h1><p className="mx-auto mt-5 max-w-[620px] text-[18px] text-white/85">A página mudou de endereço, saiu do ar ou nunca existiu. Procure pelo nome:</p><form role="search" action="/skills" className="mx-auto mt-9 flex max-w-[640px] max-sm:flex-col"><label className="sr-only" htmlFor="q404">Procurar skill</label><input id="q404" name="q" type="search" className="campo flex-1" placeholder="Nome ou assunto" /><button className="bot">Procurar</button></form></div></section>
    <section className="claro bg-osso py-16"><nav aria-label="Sugestões" className="caixa grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[...s.map((x) => [`/skills/${x.slug}`, x.titulo, x.categoria]), ["/", "Página inicial", "Início"], ["/skills", "Todas as skills", "Lista"], ["/instalar", "Como instalar", "Ajuda"], ["/contato", "Avisar do erro", "Contato"]].map(([h, t, c]) => <Link key={h} href={h} className="bg-white p-6 transition-colors hover:bg-lima"><span className="text-[14px] text-cinza">{c}</span><b className="tit mt-2 block text-[17px]">{t}</b></Link>)}</nav></section></main><Pe /></div>;
}
