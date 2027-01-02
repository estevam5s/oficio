"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit, requireAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { CATEGORIAS } from "@/lib/marca";
import { baixar, procurar, repo } from "@/lib/github";
import { abrirZip, caminhoLimpo, criarSkill, ErroSkill, eTexto, fecharVersao, gravarArquivos, reexaminar, ultimoPacote, type Skill } from "@/lib/skills";
import type { Resposta } from "@/components/painel/ui";

const t = (fd: FormData, k: string, n = 300) => String(fd.get(k) ?? "").trim().slice(0, n);
const id = (fd: FormData) => { const n = Number(fd.get("id")); if (!Number.isInteger(n) || n < 1) throw new ErroSkill("Skill não encontrada."); return n; };
async function pega(n: number) { const s = await one<Skill>("select * from skills where id=$1", [n]); if (!s) throw new ErroSkill("Skill não encontrada."); return s; }
/** Todo erro previsto vira frase na tela; o resto fica no registro do servidor. */
async function tenta(f: () => Promise<Resposta>): Promise<Resposta> {
  try { const r = await f(); revalidatePath("/", "layout"); return r; }
  catch (e) { if (e instanceof ErroSkill) return { erro: e.message }; if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e; console.error("[oficio]", e); return { erro: "Algo falhou no servidor. Tente de novo." }; }
}
const url = (s: string) => { if (!s) return null; try { const u = new URL(s); if (u.protocol === "https:") return u.href; } catch { /* abaixo */ } throw new ErroSkill("O endereço precisa começar com https://"); };

export async function salvarFicha(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const s = await pega(id(fd)), titulo = t(fd, "titulo", 80), resumo = t(fd, "resumo", 260), cat = t(fd, "categoria");
    if (titulo.length < 2 || resumo.length < 10) throw new ErroSkill("Preencha o título e o resumo.");
    if (!(CATEGORIAS as readonly string[]).includes(cat)) throw new ErroSkill("Escolha uma gaveta da lista.");
    await q("update skills set titulo=$2, resumo=$3, usar=$4, categoria=$5, para=$6, autor=$7, autor_url=$8, licenca=$9, idioma=$10, etiqueta=$11, ordem=$12, destaque=$13, atualizado_em=now() where id=$1",
      [s.id, titulo, resumo, t(fd, "usar", 2000), cat, t(fd, "para") === "JARVIS" ? "JARVIS" : "Claude Code", t(fd, "autor", 80) || "Estevam Souza", url(t(fd, "autor_url")), t(fd, "licenca", 60) || null, t(fd, "idioma") === "en" ? "en" : "pt-BR", t(fd, "etiqueta", 16) || null, Math.min(999, Math.max(0, Number(fd.get("ordem")) || 0)), fd.get("destaque") === "on"]);
    await reexaminar(s.id); await audit(a.id, "editar_ficha", s.slug); return { ok: "Ficha salva." };
  });
}
export async function mudarEstado(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const s = await pega(id(fd)), campo = t(fd, "campo"), liga = t(fd, "liga") === "1";
    if (campo === "publicada") { await q("update skills set publicada=$2 where id=$1", [s.id, liga]); await audit(a.id, liga ? "publicar_pagina" : "tirar_do_ar", s.slug); return { ok: liga ? "A página está no site." : "A página saiu do site." }; }
    if (campo === "aberta") {
      if (liga) { const e = await reexaminar(s.id); if (e?.segredos.length) throw new ErroSkill(`Não abri: achei ${e.segredos[0].tipo} em ${e.segredos[0].arquivo}.`); if (!(await ultimoPacote(s.id))) await fecharVersao(s.id, "1.0.0", "Primeira versão na loja."); }
      await q("update skills set aberta=$2 where id=$1", [s.id, liga]); await audit(a.id, liga ? "abrir_codigo" : "fechar_codigo", s.slug); return { ok: liga ? "Código aberto: qualquer pessoa pode ler, baixar e instalar." : "Código fechado. Quem já baixou continua com a cópia." };
    }
    throw new ErroSkill("Mudança desconhecida.");
  });
}
export async function emLote(_: Resposta, fd: FormData): Promise<Resposta> {
  await requireAdmin(); const ids = fd.getAll("ids").map(Number).filter((n) => n > 0).slice(0, 200), [campo, liga] = t(fd, "acao").split(":");
  if (!ids.length) return { erro: "Marque pelo menos uma skill." };
  let n = 0; const falhas: string[] = [];
  for (const i of ids) { const f = new FormData(); f.set("id", String(i)); f.set("campo", campo); f.set("liga", liga); const r = await mudarEstado(undefined, f); if (r?.ok) n++; else falhas.push(r?.erro ?? "erro"); }
  return falhas.length ? { erro: `${n} mudaram e ${falhas.length} não. ${falhas[0]}` } : { ok: `${n} ${n === 1 ? "skill mudou" : "skills mudaram"}.` };
}
export async function salvarArquivo(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const s = await pega(id(fd)), c = caminhoLimpo(t(fd, "caminho", 200)), txt = String(fd.get("conteudo") ?? "").replace(/\r\n/g, "\n");
    if (txt.length > 1048576) throw new ErroSkill("O arquivo passa de 1 MB.");
    const e = await gravarArquivos(s.id, [{ caminho: c, conteudo: new TextEncoder().encode(txt) }], false); await audit(a.id, "salvar_arquivo", `${s.slug}/${c}`);
    if (fd.get("novo")) redirect(`/painel/skills/${s.id}/arquivos?a=${encodeURIComponent(c)}`);
    return e?.segredos.length ? { erro: `Salvei, mas há ${e.segredos[0].tipo} em ${e.segredos[0].arquivo}. Tire antes de fechar uma versão.` } : { ok: `Salvo. Nota: ${e?.nota}.` };
  });
}
export async function apagarArquivo(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const s = await pega(id(fd)), c = t(fd, "caminho", 200); if (c === "SKILL.md") throw new ErroSkill("O SKILL.md não pode ser apagado."); await q("delete from arquivos where skill_id=$1 and caminho=$2", [s.id, c]); await reexaminar(s.id); await audit(a.id, "apagar_arquivo", `${s.slug}/${c}`); redirect(`/painel/skills/${s.id}/arquivos`); });
}
async function doEnvio(fd: FormData) {
  const f = fd.get("pacote"); if (!(f instanceof File) || !f.size) throw new ErroSkill("Escolha um arquivo .zip ou .md.");
  if (f.size > 5 * 1048576) throw new ErroSkill("O arquivo passa de 5 MB."); const b = new Uint8Array(await f.arrayBuffer());
  if (/\.md$/i.test(f.name)) { if (!eTexto(b)) throw new ErroSkill("O arquivo não é texto."); return [{ caminho: "SKILL.md", conteudo: b }]; } return abrirZip(b);
}
export async function trocarPacote(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const s = await pega(id(fd)), arqs = await doEnvio(fd), e = await gravarArquivos(s.id, arqs, fd.get("tudo") === "on"); await audit(a.id, "enviar_pacote", s.slug, { arquivos: arqs.length }); return { ok: `${arqs.length} ${arqs.length === 1 ? "arquivo gravado" : "arquivos gravados"}. Nota: ${e?.nota}.` }; });
}
export async function novaSkill(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const slug = t(fd, "slug", 64), titulo = t(fd, "titulo", 80), desc = t(fd, "descricao", 1000), f = fd.get("pacote"), temPacote = f instanceof File && f.size > 0;
    if (!temPacote && desc.length < 40) throw new ErroSkill("Escreva a descrição (40 letras ou mais): é por ela que o Claude escolhe a skill.");
    const arqs = temPacote ? await doEnvio(fd) : [{ caminho: "SKILL.md", conteudo: new TextEncoder().encode(`---\nname: ${slug}\ndescription: ${JSON.stringify(desc)}\n---\n\n# ${titulo || slug}\n\n## Antes de começar\n\n- O que conferir e o que perguntar.\n\n## Passos\n\n1. Primeiro passo.\n2. Segundo passo.\n\n## Cuidados\n\n- O que nunca fazer sem perguntar.\n\n## Como saber que deu certo\n\n- O teste que prova o resultado.\n`) }];
    const n = await criarSkill(slug, arqs, { titulo: titulo || undefined, categoria: (CATEGORIAS as readonly string[]).includes(t(fd, "categoria")) ? t(fd, "categoria") : "Outros" }); await audit(a.id, "criar_skill", slug); redirect(`/painel/skills/${n}`);
  });
}
export type Busca = { erro?: string; repo?: string; privado?: boolean; licenca?: string | null; achados?: { caminho: string; nome: string; ja: boolean }[] } | undefined;
export async function procurarRepo(_: Busca, fd: FormData): Promise<Busca> {
  await requireAdmin();
  try { const r = repo(t(fd, "repo", 200)), x = await procurar(r); if (!x.achados.length) return { erro: "Esse repositório não tem nenhum SKILL.md." }; const ja = new Set((await q<{ k: string }>("select origem_repo||'/'||coalesce(origem_caminho,'') k from skills")).map((y) => y.k)); return { repo: r, privado: x.privado, licenca: x.licenca, achados: x.achados.map((y) => ({ ...y, ja: ja.has(`${r}/${y.caminho}`) })) }; }
  catch (e) { return { erro: e instanceof ErroSkill ? e.message : "O GitHub não respondeu. Tente de novo." }; }
}
export async function importarRepo(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const r = repo(t(fd, "repo", 200)), pasta = t(fd, "caminho", 200), x = await procurar(r); if (!x.achados.some((y) => y.caminho === pasta)) throw new ErroSkill("Essa pasta não tem SKILL.md.");
    const arqs = await baixar(r, pasta), ja = await one<{ id: number; slug: string }>("select id, slug from skills where origem_repo=$1 and coalesce(origem_caminho,'')=$2", [r, pasta]);
    if (ja) { const e = await gravarArquivos(ja.id, arqs, true); await audit(a.id, "atualizar_do_github", ja.slug, { repo: r }); return { ok: `${ja.slug} atualizada: ${arqs.length} arquivos, nota ${e?.nota}. Feche uma versão nova para quem instala receber.` }; }
    const slug = (pasta.split("/").pop() || r.split("/")[1]).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""), n = await criarSkill(slug, arqs, { origem_repo: r, origem_caminho: pasta, origem_privada: x.privado, licenca: x.licenca, autor: x.dono === "estevam5s" ? undefined : x.dono }); await audit(a.id, "importar_do_github", slug, { repo: r }); redirect(`/painel/skills/${n}`);
  });
}
export async function novaVersao(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin(); return tenta(async () => { const s = await pega(id(fd)), v = t(fd, "versao", 20); await fecharVersao(s.id, v, t(fd, "novidades", 600)); await audit(a.id, "fechar_versao", `${s.slug} ${v}`); return { ok: `Versão ${v} fechada.` }; });
}
export async function apagarSkill(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin(); return tenta(async () => { const s = await pega(id(fd)); if (s.publicada) throw new ErroSkill("Tire a página do ar antes de apagar."); await q("delete from skills where id=$1", [s.id]); await q("delete from contagens where skill_id=$1", [s.id]); await audit(a.id, "apagar_skill", s.slug); redirect("/painel/skills"); });
}
export async function mensagem(fd: FormData) {
  const a = await requireAdmin(), n = Number(fd.get("id")), o = t(fd, "o");
  if (o === "apagar") { await q("delete from mensagens where id=$1", [n]); await audit(a.id, "apagar_mensagem", String(n)); } else await q("update mensagens set lida=$2 where id=$1", [n, o === "lida"]);
  revalidatePath("/painel", "layout");
}
export async function salvarAjustes(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin(); return tenta(async () => { const faixa = t(fd, "faixa", 600).split("\n").map((x) => x.trim().slice(0, 60)).filter(Boolean).slice(0, 8); if (!faixa.length) throw new ErroSkill("Escreva pelo menos uma frase."); await q("insert into ajustes (chave, valor) values ('site',$1) on conflict (chave) do update set valor=excluded.valor, em=now()", [JSON.stringify({ faixa })]); await audit(a.id, "ajustar_site"); return { ok: "Salvo. O site já mostra as frases novas." }; });
}
export async function trocarSenha(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin(), { bloqueado, clientIp, registrarTentativa } = await import("@/lib/auth"), { hashPassword, verifyPassword } = await import("@/lib/crypto");
  return tenta(async () => {
    const atual = String(fd.get("atual") ?? ""), nova = String(fd.get("nova") ?? ""), ip = await clientIp(); if (await bloqueado(a.email, ip)) throw new ErroSkill("Muitas tentativas. Espere 15 minutos.");
    const c = await one<{ password_hash: string }>("select password_hash from admins where id=$1", [a.id]); if (!(await verifyPassword(atual, c!.password_hash))) { await registrarTentativa(a.email, ip, false); throw new ErroSkill("A senha atual não confere."); }
    if (nova.length < 12 || !/[a-z]/i.test(nova) || !/\d/.test(nova)) throw new ErroSkill("Use 12 letras ou mais, com pelo menos um número."); if (nova !== String(fd.get("repete") ?? "")) throw new ErroSkill("As duas senhas novas estão diferentes."); if (nova === atual) throw new ErroSkill("Escolha uma senha diferente da atual.");
    await q("update admins set password_hash=$2, password_changed_at=now() where id=$1", [a.id, await hashPassword(nova)]); await q("update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, a.session_id]); await audit(a.id, "trocar_senha"); return { ok: "Senha trocada. As outras sessões foram encerradas." };
  });
}
export async function encerrarSessao(fd: FormData) {
  const a = await requireAdmin(), n = Number(fd.get("id")); await q(n ? "update sessions set revoked_at=now() where admin_id=$1 and id=$2" : "update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, n || a.session_id]); await audit(a.id, n ? "encerrar_sessao" : "encerrar_outras_sessoes"); revalidatePath("/painel/seguranca");
}
