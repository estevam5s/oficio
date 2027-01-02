import "server-only";
import { createHash } from "node:crypto";
import { unzipSync, zipSync } from "fflate";
import { one, q } from "./db";
import { examinar, frente, type Criterio } from "./exame.mjs";

export type Skill = {
  id: number; slug: string; titulo: string; resumo: string; usar: string; categoria: string; para: string; autor: string; autor_url: string | null; licenca: string | null; idioma: string;
  origem_repo: string | null; origem_caminho: string | null; origem_privada: boolean; publicada: boolean; aberta: boolean; destaque: boolean; etiqueta: string | null; ordem: number;
  versao: string | null; nota: number; criterios: Criterio[]; palavras: number; criado_em: string; atualizado_em: string;
};
export type Resumo = Skill & { arquivos: number; tamanho: number; vistas: number; downloads: number; caminhos: string[] };
export type Arquivo = { id: number; caminho: string; tamanho: number; texto: boolean };

const SELECT = `select s.*, coalesce(a.n,0)::int arquivos, coalesce(a.t,0)::int tamanho, coalesce(a.c,'{}') caminhos, coalesce(c.v,0)::int vistas, coalesce(c.b,0)::int downloads from skills s
  left join (select skill_id, count(*) n, sum(tamanho) t, (array_agg(caminho order by (caminho='SKILL.md') desc, caminho))[1:6] c from arquivos group by 1) a on a.skill_id=s.id
  left join (select skill_id, sum(n) filter (where tipo='ver') v, sum(n) filter (where tipo in ('baixar','instalar')) b from contagens group by 1) c on c.skill_id=s.id`;

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export async function publicas(f: { q?: string; categoria?: string; so?: string; ordem?: string } = {}) {
  let r = await q<Resumo>(`${SELECT} where s.publicada order by s.destaque desc, s.ordem, s.titulo`);
  if (f.categoria) r = r.filter((s) => s.categoria === f.categoria);
  if (f.so === "abertas") r = r.filter((s) => s.aberta);
  if (f.so === "jarvis") r = r.filter((s) => s.para === "JARVIS");
  if (f.q) { const t = norm(f.q).split(/\s+/).filter(Boolean); r = r.filter((s) => { const x = norm(`${s.titulo} ${s.slug} ${s.resumo} ${s.usar} ${s.categoria} ${s.autor}`); return t.every((p) => x.includes(p)); }); }
  if (f.ordem === "nome") r.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  if (f.ordem === "novas") r.sort((a, b) => +new Date(b.atualizado_em) - +new Date(a.atualizado_em));
  if (f.ordem === "procuradas") r.sort((a, b) => b.downloads - a.downloads || b.vistas - a.vistas);
  return r;
}
export const todas = () => q<Resumo>(`${SELECT} order by s.publicada desc, s.ordem, s.titulo`);
export const publica = (slug: string) => one<Resumo>(`${SELECT} where s.publicada and s.slug=$1`, [slug]);
export const porId = (id: number) => one<Resumo>(`${SELECT} where s.id=$1`, [id]);
export const listaArquivos = (id: number) => q<Arquivo>("select id, caminho, tamanho, texto from arquivos where skill_id=$1 order by (caminho='SKILL.md') desc, caminho", [id]);
export const arquivo = (id: number, caminho: string) => one<Arquivo & { conteudo: Buffer }>("select id, caminho, tamanho, texto, conteudo from arquivos where skill_id=$1 and caminho=$2", [id, caminho]);
export const versoes = (id: number) => q<{ id: number; versao: string; novidades: string; sha256: string; tamanho: number; arquivos: number; criado_em: string }>("select id, versao, novidades, sha256, tamanho, arquivos, criado_em from versoes where skill_id=$1 order by id desc", [id]);
export const ultimoPacote = (id: number) => one<{ versao: string; sha256: string; pacote: Buffer }>("select versao, sha256, pacote from versoes where skill_id=$1 order by id desc limit 1", [id]);

/* ---- contagem sem identificar ninguém ---- */
export async function contar(tipo: "ver" | "baixar" | "instalar" | "copiar" | "visita", skill = 0) {
  await q("insert into contagens (dia, skill_id, tipo, n) values ((now() at time zone 'America/Sao_Paulo')::date,$1,$2,1) on conflict (dia, skill_id, tipo) do update set n=contagens.n+1", [skill, tipo]);
  if (tipo === "visita") await q("insert into horas values (date_trunc('hour',now()),1) on conflict (hora) do update set n=horas.n+1");
}

/* ---- arquivos ---- */
export class ErroSkill extends Error {}
const LIMITE = 5 * 1048576, MAX_ARQ = 300;
const RUIM = /(^|\/)(\.git|node_modules|__MACOSX|\.DS_Store|\._[^/]*)(\/|$)|(^|\/)\.env(\.(?!example|exemplo)[^/]*)?$|(^|\/)config\.json$/;
export function caminhoLimpo(p: string) {
  const c = p.replace(/\\/g, "/").replace(/^\.?\/+/, "").trim();
  if (!c || c.length > 200 || c.split("/").some((x) => !x || x === "." || x === "..") || /[\u0000-\u001f<>:"|?*`$]/.test(c)) throw new ErroSkill(`Caminho de arquivo inválido: ${p.slice(0, 80)}`);
  return c;
}
export const eTexto = (b: Uint8Array) => !b.subarray(0, 8000).includes(0);
export type Entrada = { caminho: string; conteudo: Uint8Array };

/** Abre um .zip e devolve os arquivos da skill, tirando a pasta de fora. */
export function abrirZip(z: Uint8Array): Entrada[] {
  if (z.length > LIMITE) throw new ErroSkill("O arquivo passa de 5 MB.");
  let total = 0, n = 0, f: Record<string, Uint8Array>;
  try { f = unzipSync(z, { filter: (x) => { if (x.name.endsWith("/") || RUIM.test(x.name)) return false; total += x.originalSize; if (total > LIMITE * 3 || ++n > MAX_ARQ) throw new ErroSkill("O pacote é grande demais: até 300 arquivos e 15 MB abertos."); return true; } }); }
  catch (e) { throw e instanceof ErroSkill ? e : new ErroSkill("Não consegui abrir. Envie um arquivo .zip."); }
  const ps = Object.keys(f), raiz = ps.filter((p) => /(^|\/)SKILL\.md$/.test(p)).sort((a, b) => a.length - b.length)[0];
  if (!raiz) throw new ErroSkill("Não achei um SKILL.md dentro do pacote.");
  const base = raiz.slice(0, -"SKILL.md".length);
  return ps.filter((p) => p.startsWith(base)).map((p) => ({ caminho: caminhoLimpo(p.slice(base.length)), conteudo: f[p] }));
}

export async function reexaminar(id: number) {
  const s = await one<Skill>("select * from skills where id=$1", [id]); if (!s) return null;
  const arqs = await q<{ caminho: string; conteudo: Buffer; texto: boolean }>("select caminho, conteudo, texto from arquivos where skill_id=$1", [id]);
  const e = examinar(s.slug, arqs, { licenca: s.licenca });
  await q("update skills set nota=$2, criterios=$3, palavras=$4 where id=$1", [id, e.nota, JSON.stringify(e.criterios), e.palavras]);
  return e;
}
export async function gravarArquivos(id: number, arqs: Entrada[], trocarTudo: boolean) {
  if (trocarTudo) await q("delete from arquivos where skill_id=$1 and not (caminho = any($2))", [id, arqs.map((a) => a.caminho)]);
  for (const a of arqs) await q("insert into arquivos (skill_id, caminho, conteudo, tamanho, texto) values ($1,$2,$3,$4,$5) on conflict (skill_id, caminho) do update set conteudo=excluded.conteudo, tamanho=excluded.tamanho, texto=excluded.texto, atualizado_em=now()", [id, a.caminho, Buffer.from(a.conteudo), a.conteudo.length, eTexto(a.conteudo)]);
  await q("update skills set atualizado_em=now() where id=$1", [id]);
  return reexaminar(id);
}
export async function criarSkill(slug: string, arqs: Entrada[], extra: Partial<Skill> = {}) {
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(slug)) throw new ErroSkill("O endereço usa só letras minúsculas, números e hífen.");
  if (await one("select 1 from skills where slug=$1", [slug])) throw new ErroSkill(`Já existe uma skill em /skills/${slug}.`);
  const md = arqs.find((a) => a.caminho === "SKILL.md"), { campos } = frente(md ? Buffer.from(md.conteudo).toString("utf8") : ""), desc = campos.description || campos.descricao || "";
  const s = await one<{ id: number }>("insert into skills (slug,titulo,resumo,usar,licenca,origem_repo,origem_caminho,origem_privada,autor,categoria) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id",
    [slug, extra.titulo || slug.replaceAll("-", " ").replace(/^./, (c) => c.toUpperCase()), extra.resumo || desc.split(/(?<=\.)\s/)[0].slice(0, 220), desc.slice(0, 1500), extra.licenca || campos.license || null, extra.origem_repo ?? null, extra.origem_caminho ?? null, extra.origem_privada ?? true, extra.autor || "Estevam Souza", extra.categoria || "Outros"]);
  await gravarArquivos(s!.id, arqs, true);
  return s!.id;
}
/** Fecha uma versão: junta os arquivos num .zip que não muda mais. */
export async function fecharVersao(id: number, versao: string, novidades: string) {
  if (!/^\d+\.\d+\.\d+$/.test(versao)) throw new ErroSkill("Use três números, como 1.0.0.");
  if (await one("select 1 from versoes where skill_id=$1 and versao=$2", [id, versao])) throw new ErroSkill(`A versão ${versao} já existe.`);
  const s = await porId(id); if (!s) throw new ErroSkill("Skill não encontrada.");
  const e = await reexaminar(id);
  if (e?.segredos.length) throw new ErroSkill(`Não fechei a versão: achei ${e.segredos[0].tipo} em ${e.segredos[0].arquivo}. Tire a chave e troque-a no serviço de origem.`);
  const arqs = await q<{ caminho: string; conteudo: Buffer }>("select caminho, conteudo from arquivos where skill_id=$1 order by caminho", [id]);
  if (!arqs.some((a) => a.caminho === "SKILL.md")) throw new ErroSkill("Falta o SKILL.md.");
  const z = Buffer.from(zipSync(Object.fromEntries(arqs.map((a) => [`${s.slug}/${a.caminho}`, new Uint8Array(a.conteudo)])), { level: 9, mtime: new Date("2026-01-01T12:00:00Z") })), sha = createHash("sha256").update(z).digest("hex");
  await q("insert into versoes (skill_id, versao, novidades, sha256, pacote, tamanho, arquivos) values ($1,$2,$3,$4,$5,$6,$7)", [id, versao, novidades, sha, z, z.length, arqs.length]);
  await q("update skills set versao=$2, atualizado_em=now() where id=$1", [id, versao]);
}

/* ---- ajustes ---- */
export const PADRAO = { faixa: ["Leia antes de instalar", "Código aberto onde dá", "Feitas no uso, não na teoria", "Em português"], apresentacao: "" };
export async function ajustes(): Promise<typeof PADRAO> { const r = await one<{ valor: Partial<typeof PADRAO> }>("select valor from ajustes where chave='site'"); return { ...PADRAO, ...r?.valor }; }
