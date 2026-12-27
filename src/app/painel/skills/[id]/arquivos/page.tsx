import Link from "next/link";
import { notFound } from "next/navigation";
import { bytes } from "@/lib/format";
import { arquivo, listaArquivos, porId } from "@/lib/skills";
import { Campo, Certeza, Enviar, Form, PageTitle, Pane } from "@/components/painel/ui";
import { apagarArquivo, salvarArquivo } from "../../../acoes";
import { Editor } from "./editor";
export const metadata = { title: "Arquivos da skill" };
export default async function Arquivos({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ a?: string }> }) {
  const n = Number((await params).id), s = Number.isInteger(n) && n > 0 && n < 2147483647 ? await porId(n) : null; if (!s) notFound();
  const { a } = await searchParams, nome = typeof a === "string" ? a : "SKILL.md", [l, f] = await Promise.all([listaArquivos(s.id), arquivo(s.id, nome)]);
  return <><PageTitle title="Arquivos" sub={s.titulo}><Link href={`/painel/skills/${s.id}`} className="cb-btn">Voltar à ficha</Link></PageTitle><div className="grid items-start gap-3 lg:grid-cols-[290px_minmax(0,1fr)]"><div className="grid gap-3"><Pane><ul className="cb-scroll -mx-2 max-h-[520px] overflow-y-auto">{l.map((x) => <li key={x.id}><Link href={`/painel/skills/${s.id}/arquivos?a=${encodeURIComponent(x.caminho)}`} aria-current={x.caminho === nome ? "true" : undefined} className={`flex justify-between gap-3 rounded-xl px-3 py-2 font-mono text-[12.5px] ${x.caminho === nome ? "bg-muted font-semibold" : "hover:bg-muted"}`}><span className="break-all">{x.caminho}</span><span className="shrink-0 text-muted-foreground">{bytes(x.tamanho)}</span></Link></li>)}</ul></Pane><Pane title="Arquivo novo"><Form action={salvarArquivo} className="grid gap-3"><input type="hidden" name="id" value={s.id} /><input type="hidden" name="novo" value="1" /><Campo rotulo="Caminho"><input name="caminho" required maxLength={200} placeholder="modelos/exemplo.md" className="cb-input font-mono" /></Campo><Enviar className="cb-btn">Criar</Enviar></Form></Pane></div>
    <Pane title={<code className="break-all text-[14px]">{nome}</code>} action={f && nome !== "SKILL.md" ? <Certeza action={apagarArquivo} campos={{ id: String(s.id), caminho: nome }} pergunta="Apagar?">Apagar</Certeza> : undefined}>{!f ? <p className="text-muted-foreground">Arquivo não encontrado.</p> : !f.texto ? <p className="text-muted-foreground">Não é um arquivo de texto ({bytes(f.tamanho)}). Para trocar, envie um pacote na ficha.</p> : <Form action={salvarArquivo} key={nome} className="grid gap-3"><input type="hidden" name="id" value={s.id} /><input type="hidden" name="caminho" value={nome} /><Editor inicial={f.conteudo.toString("utf8")} /><div><Enviar>Salvar</Enviar></div></Form>}</Pane></div></>;
}
