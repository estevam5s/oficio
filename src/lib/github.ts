import "server-only";
import { ErroSkill, abrirZip, type Entrada } from "./skills";

const API = "https://api.github.com";
const cab = () => ({ accept: "application/vnd.github+json", "user-agent": "oficio", ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) });
export const temToken = () => !!process.env.GITHUB_TOKEN;
export function repo(s: string) {
  const m = s.trim().replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "").match(/^([A-Za-z0-9-]{1,39})\/([\w.-]{1,100})(?:\/.*)?$/);
  if (!m) throw new ErroSkill("Escreva no formato dono/repositorio."); return `${m[1]}/${m[2]}`;
}
async function pedir(url: string) {
  const r = await fetch(url, { headers: cab(), signal: AbortSignal.timeout(20000), cache: "no-store" });
  if (r.status === 404) throw new ErroSkill(temToken() ? "Repositório não encontrado." : "Não encontrei. Se for privado, envie a skill em .zip ou configure o GITHUB_TOKEN no servidor.");
  if (r.status === 403 || r.status === 429) throw new ErroSkill("O GitHub limitou as consultas. Tente daqui a uma hora.");
  if (!r.ok) throw new ErroSkill(`O GitHub respondeu ${r.status}.`);
  return r;
}
export type Achado = { caminho: string; nome: string };
export async function procurar(r: string) {
  const i = await (await pedir(`${API}/repos/${r}`)).json() as { private: boolean; license: { spdx_id: string } | null; default_branch: string; owner: { login: string } };
  const a = await (await pedir(`${API}/repos/${r}/git/trees/${encodeURIComponent(i.default_branch)}?recursive=1`)).json() as { tree: { path: string; type: string }[] };
  const achados: Achado[] = a.tree.filter((t) => t.type === "blob" && /(^|\/)SKILL\.md$/.test(t.path)).slice(0, 60).map((t) => { const d = t.path.replace(/\/?SKILL\.md$/, ""); return { caminho: d, nome: d.split("/").pop() || r.split("/")[1] }; });
  return { privado: i.private, licenca: i.license && i.license.spdx_id !== "NOASSERTION" ? i.license.spdx_id : null, achados, dono: i.owner.login };
}
/** Baixa o repositório inteiro como .zip e separa só a pasta pedida. */
export async function baixar(r: string, pasta: string): Promise<Entrada[]> {
  const z = new Uint8Array(await (await pedir(`${API}/repos/${r}/zipball`)).arrayBuffer());
  const { unzipSync, zipSync } = await import("fflate");
  if (z.length > 60 * 1048576) throw new ErroSkill("O repositório é grande demais para importar por aqui. Envie a skill em .zip.");
  const f = unzipSync(z, { filter: (x) => { const p = x.name.split("/").slice(1).join("/"); return !!p && !p.endsWith("/") && (!pasta || p.startsWith(pasta + "/")) && x.originalSize < 3 * 1048576; } });
  return abrirZip(zipSync(f, { level: 1 }));
}
