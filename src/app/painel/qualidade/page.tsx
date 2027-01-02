import Link from "next/link";
import { todas } from "@/lib/skills";
import { Barras, Nota, PageTitle, Pane, Vazio } from "@/components/painel/ui";
export const metadata = { title: "Qualidade" };
export default async function Qualidade() {
  const s = await todas(), falhas = Object.entries(s.flatMap((x) => x.criterios.filter((c) => !c.ok).map((c) => c.t)).reduce<Record<string, number>>((o, t) => ({ ...o, [t]: (o[t] ?? 0) + 1 }), {})).map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor), l = s.filter((x) => x.nota < 100).sort((a, b) => a.nota - b.nota);
  return <><PageTitle title="Qualidade" sub="Nove checagens que rodam sozinhas quando um arquivo ou a ficha muda." /><div className="grid items-start gap-3 lg:grid-cols-[360px_minmax(0,1fr)]"><Pane title="O que mais falta">{falhas.length ? <Barras itens={falhas} /> : <Vazio>Tudo certo.</Vazio>}</Pane><Pane title="Para melhorar">{l.length ? <ul>{l.map((x) => <li key={x.id} className="grid gap-2 border-t border-border py-3 first:border-0 sm:grid-cols-[190px_1fr_auto]"><Link href={`/painel/skills/${x.id}`} className="font-semibold hover:underline">{x.titulo}</Link><span className="text-[13px] text-muted-foreground">{x.criterios.filter((c) => !c.ok).map((c) => c.d || c.t).join(" ")}</span><Nota v={x.nota} /></li>)}</ul> : <Vazio>Todas com nota 100.</Vazio>}</Pane></div></>;
}
