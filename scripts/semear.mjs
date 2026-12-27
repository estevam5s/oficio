// Grava as skills de um JSON recebido pela entrada padrão. Não mexe na ficha nem no estado de quem já existe: só nos arquivos.
// Uso: docker exec -i oficio node scripts/semear.mjs < semente.json
import { createHash } from "node:crypto";
import { zipSync } from "fflate";
import { pool, migrate } from "./_lib.mjs";
import { examinar } from "../src/lib/exame.mjs";
let t = ""; for await (const c of process.stdin) t += c;
await migrate(); const q = (s, p) => pool.query(s, p).then((r) => r.rows); let novas = 0;
for (const s of JSON.parse(t)) {
  let [x] = await q("select id from skills where slug=$1", [s.slug]); const nova = !x;
  if (nova) { novas++; [x] = await q(`insert into skills (slug,titulo,resumo,usar,categoria,para,autor,autor_url,licenca,idioma,origem_repo,origem_caminho,origem_privada,publicada,destaque,etiqueta,ordem) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) returning id`,
    [s.slug, s.titulo, s.resumo, s.usar, s.categoria, s.para ?? "Claude Code", s.autor ?? "Estevam Souza", s.autor_url ?? null, s.licenca ?? null, s.idioma ?? "pt-BR", s.repo, s.caminho, s.privada, s.pub !== 0, !!s.destaque, s.etiqueta ?? null, s.ordem ?? 100]); }
  const arqs = s.arquivos.map((a) => ({ caminho: a.c, conteudo: Buffer.from(a.b, "base64") })).map((a) => ({ ...a, texto: !a.conteudo.subarray(0, 8000).includes(0) }));
  for (const a of arqs) await q("insert into arquivos (skill_id,caminho,conteudo,tamanho,texto) values ($1,$2,$3,$4,$5) on conflict (skill_id,caminho) do update set conteudo=excluded.conteudo,tamanho=excluded.tamanho,texto=excluded.texto,atualizado_em=now()", [x.id, a.caminho, a.conteudo, a.conteudo.length, a.texto]);
  const [f] = await q("select licenca from skills where id=$1", [x.id]), e = examinar(s.slug, arqs, f);
  await q("update skills set nota=$2,criterios=$3,palavras=$4 where id=$1", [x.id, e.nota, JSON.stringify(e.criterios), e.palavras]);
  if (nova && s.aberta && !e.segredos.length) {
    const z = Buffer.from(zipSync(Object.fromEntries(arqs.sort((a, b) => (a.caminho < b.caminho ? -1 : 1)).map((a) => [`${s.slug}/${a.caminho}`, new Uint8Array(a.conteudo)])), { level: 9, mtime: new Date("2026-01-01T12:00:00Z") }));
    await q("insert into versoes (skill_id,versao,novidades,sha256,pacote,tamanho,arquivos) values ($1,'1.0.0','Primeira versão na loja.',$2,$3,$4,$5)", [x.id, createHash("sha256").update(z).digest("hex"), z, z.length, arqs.length]);
    await q("update skills set versao='1.0.0', aberta=true where id=$1", [x.id]);
  }
  console.log(String(e.nota).padStart(3), s.slug, `${arqs.length} arquivos`, e.segredos.length ? `CHAVE: ${JSON.stringify(e.segredos)}` : "");
}
console.log(`${novas} novas`); await pool.end();
