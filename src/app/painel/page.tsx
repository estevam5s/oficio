import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { ago, bytes } from "@/lib/format";
import { todas } from "@/lib/skills";
import { Abertura, Atividade, Blocos, Cartas, Destaque, Divisao, Faixa, Grade, Grafico, Medidor } from "@/components/ui/bento";
const CORES = [["#e3ff04", "#a9c400", "#0a0c00"], ["#2d10d8", "#1b00b0", "#fff"], ["#f6f5f3", "#cbc9c2", "#0a0c00"], ["#d92f36", "#8f1b20", "#fff"], ["#33362a", "#0a0c00", "#f6f5f3"]];
export default async function Visao() {
  const a = await requireAdmin();
  const [s, dias, horas, log, desde] = await Promise.all([todas(),
    q<{ d: string; visitas: number; paginas: number; downloads: number }>(`select to_char(d,'DD/MM') d, coalesce(sum(n) filter (where tipo='visita'),0)::int visitas, coalesce(sum(n) filter (where tipo='ver'),0)::int paginas, coalesce(sum(n) filter (where tipo in ('baixar','instalar')),0)::int downloads from generate_series((now() at time zone 'America/Sao_Paulo')::date-89,(now() at time zone 'America/Sao_Paulo')::date,'1 day') d left join contagens c on c.dia=d::date group by d.d order by d.d`),
    q<{ h: string; n: number }>("select to_char(g at time zone 'America/Sao_Paulo','DD/MM HH24\"h\"') h, coalesce(n,0)::int n from generate_series(date_trunc('hour',now())-interval '41 hours',date_trunc('hour',now()),'1 hour') g left join horas on hora=g order by g"),
    q<{ id: string; action: string; target: string | null; at: string; ip: string | null }>("select id, action, target, at, ip from audit_log order by id desc limit 5"), one<{ n: number }>("select count(*)::int n from versoes")]);
  const no = s.filter((x) => x.publicada), ab = no.filter((x) => x.aberta), m30 = dias.slice(-30), vis = m30.reduce((t, x) => t + x.visitas, 0), ant = dias.slice(-60, -30).reduce((t, x) => t + x.visitas, 0), dl = dias.reduce((t, x) => t + x.downloads, 0);
  const media = (l: typeof s) => (l.length ? Math.round(l.reduce((t, x) => t + x.nota, 0) / l.length) : 0), cat = Object.entries(s.reduce<Record<string, number>>((o, x) => ({ ...o, [x.categoria]: (o[x.categoria] ?? 0) + 1 }), {})).map(([nome, valor]) => ({ nome, valor })).sort((x, y) => y.valor - x.valor).slice(0, 6);
  const pilha = [...(no.filter((x) => x.destaque).length ? no.filter((x) => x.destaque) : no)].slice(0, 5).reverse(), pal = [...s.map((x) => x.palavras)].sort((x, y) => x - y), meio = pal[Math.floor(pal.length / 2)] ?? 0, mh = Math.max(1, ...horas.map((h) => h.n)), tot = horas.reduce((t, h) => t + h.n, 0), problemas = s.filter((x) => x.criterios.some((c) => !c.ok && c.t.startsWith("Nenhuma"))).length;
  return <><h1 className="sr-only">Visão geral</h1><Grade>
    <Abertura nome={a.name.split(" ")[0]} frase="O mês da loja de relance." rotulo="Páginas vistas em 30 dias" valor={vis} sub={<span className="text-muted-foreground">{ant ? `${ant.toLocaleString("pt-BR")} nos 30 dias anteriores` : "primeiro mês de contagem"}</span>} legenda="Páginas vistas por dia" dias={m30.map((x) => ({ d: x.d, v: x.visitas, txt: `${x.visitas} páginas` }))} />
    <Cartas titulo="Em destaque" cartas={pilha.map((x, i) => ({ id: String(x.id), nome: x.titulo, selo: x.versao ? `v${x.versao}` : "sem versão", linha: `/${x.slug}`, sub: `${x.arquivos} arquivos, ${bytes(x.tamanho)}`, valor: String(x.nota), href: `/painel/skills/${x.id}`, cor: CORES[i % 5][0], cor2: CORES[i % 5][1], tinta: CORES[i % 5][2] }))} />
    <Medidor titulo="Qualidade" unidade="de 100" leituras={[{ nome: "Todas", valor: media(s), texto: `média de ${s.length} skills` }, { nome: "No ar", valor: media(no), texto: `média de ${no.length} publicadas` }, { nome: "Abertas", valor: media(ab), texto: `média de ${ab.length} abertas` }]} />
    <Grafico titulo="Skills abertas e baixadas" nomeA="Páginas de skill" nomeB="Downloads" pontos={dias.map((x) => ({ d: x.d, a: x.paginas, b: x.downloads }))} />
    <Divisao titulo="Por gaveta" total={`${s.length} skills`} itens={cat} />
    <Destaque titulo="Código aberto" selo={problemas ? "atenção" : "sem chaves"} valor={String(ab.length)} unidade={` de ${s.length}`} sub="podem ser lidas, baixadas e instaladas" linhas={[["Páginas no ar", String(no.length)], ["Rascunhos", String(s.length - no.length)], ["Versões fechadas", String(desde?.n ?? 0)], ["Com chave exposta", String(problemas)]]} pe={{ rotulo: "Downloads em 90 dias", valor: dl.toLocaleString("pt-BR"), sub: "arquivo e comando somados", barras: dias.slice(-10).map((x) => x.downloads / Math.max(1, ...dias.slice(-10).map((y) => y.downloads))), legenda: "últimos 10 dias" }} acao={<Link href="/painel/skills?ver=fechadas" className="block w-full rounded-2xl py-3 text-center text-sm font-semibold" style={{ background: "var(--ac-tinta)", color: "var(--ac-fundo)" }}>Ver as fechadas</Link>} />
    <Faixa titulo="Tamanho do SKILL.md" valor={meio} min={300} max={3000} sub="palavras, no meio da lista" pe={<>Muito curto não ensina; muito longo gasta a memória da conversa.</>} />
    <Blocos titulo="Movimento por hora" nota="42 horas" blocos={horas.map((h) => ({ r: h.h, v: h.n / mh, txt: `${h.n} páginas` }))} grande={`${tot} páginas`} sub="vistas nas últimas 42 horas" pares={[["Hora mais cheia", horas.reduce((x, y) => (y.n > x.n ? y : x), horas[0]).h], ["Média por hora", (tot / 42).toFixed(1).replace(".", ",")], ["Agora", `${horas.at(-1)?.n ?? 0}`]]} />
    <Atividade titulo="O que foi feito" href="/painel/seguranca" itens={log.map((l) => ({ id: l.id, t: l.action.replaceAll("_", " "), d: l.target ?? "painel", v: ago(l.at) }))} />
  </Grade></>;
}
