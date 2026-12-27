"use client";
import { useActionState } from "react";
import { Badge, Campo, Enviar, Form, Pane, semReset } from "@/components/painel/ui";
import { importarRepo, procurarRepo } from "../acoes";
export function Importador() {
  const [r, f, p] = useActionState(procurarRepo, undefined);
  return <div className="grid max-w-[860px] gap-3"><Pane><form action={f} onSubmit={semReset(f)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><Campo rotulo="Repositório"><input name="repo" required className="cb-input font-mono" placeholder="estevam5s/saas-secure-auth" defaultValue={r?.repo} key={r?.repo} /></Campo><button className="cb-btn cb-btn-ink" disabled={p}>{p ? "Procurando" : "Procurar"}</button></form>{r?.erro && <p role="alert" className="mt-3 text-[13.5px] text-[var(--cb-down)]">{r.erro}</p>}</Pane>
    {r?.achados && <Pane title={`${r.achados.length} ${r.achados.length === 1 ? "skill encontrada" : "skills encontradas"}`} action={<Badge k={r.privado ? "aviso" : "ok"}>{r.privado ? "privado" : "público"}, licença {r.licenca ?? "não informada"}</Badge>}><ul>{r.achados.map((x) => <li key={x.caminho} className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3"><span><b>{x.nome}</b><span className="block font-mono text-[12px] text-muted-foreground">{x.caminho || "raiz do repositório"}</span></span><Form action={importarRepo} className="flex flex-wrap items-center gap-2"><input type="hidden" name="repo" value={r.repo} /><input type="hidden" name="caminho" value={x.caminho} /><Enviar className="cb-btn cb-btn-sm">{x.ja ? "Atualizar" : "Importar"}</Enviar></Form></li>)}</ul></Pane>}</div>;
}
