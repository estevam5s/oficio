/** Leitura do SKILL.md, busca de segredos e nota de qualidade. Usado pelo site e pelos scripts. */
export function frente(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { campos: {}, corpo: md };
  const campos = {}, linhas = m[1].split(/\r?\n/);
  for (let i = 0; i < linhas.length; i++) {
    const k = linhas[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!k) continue;
    let v = k[2].trim();
    if (/^[>|][-+]?$/.test(v)) { const b = []; while (i + 1 < linhas.length && /^(\s+|$)/.test(linhas[i + 1])) b.push(linhas[++i].trim()); v = b.join(" ").trim(); }
    campos[k[1]] = v.replace(/^(["'])([\s\S]*)\1$/, "$2");
  }
  return { campos, corpo: md.slice(m[0].length) };
}
const SEGREDOS = [
  ["chave da Stripe", /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}/], ["token do GitHub", /\bgh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}/], ["token do Supabase", /\bsbp_[a-f0-9]{40}/],
  ["token JWT", /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{20,}/], ["chave da NVIDIA", /\bnvapi-[A-Za-z0-9_-]{40,}/], ["chave da Anthropic ou OpenAI", /\bsk-(?:ant-|proj-|or-)?[A-Za-z0-9_-]{32,}/],
  ["token do Telegram", /\b\d{8,10}:AA[A-Za-z0-9_-]{32,}/], ["chave do Google", /\bAIza[A-Za-z0-9_-]{35}/], ["chave da AWS", /\bAKIA[A-Z0-9]{16}/], ["chave privada", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/=]{20,}/], ["assinatura de webhook", /\bwhsec_[A-Za-z0-9]{24,}/],
];
/** Lista onde há algo com cara de chave de verdade. Devolve só o arquivo e o tipo, nunca o valor. */
export function acharSegredos(arquivos) {
  const r = [];
  for (const a of arquivos) { if (a.texto === false) continue; const t = Buffer.from(a.conteudo).toString("utf8"); for (const [tipo, re] of SEGREDOS) { const m = t.match(re); if (m && !/(x{6,}|0{8,}|exemplo|example|TROQUE|SEU_|COLE)/i.test(m[0])) r.push({ arquivo: a.caminho, tipo }); } }
  return r;
}
export function examinar(slug, arquivos, extra = {}) {
  const s = arquivos.find((a) => a.caminho === "SKILL.md"), md = s ? Buffer.from(s.conteudo).toString("utf8") : "", { campos, corpo } = frente(md);
  const nome = campos.name || campos.nome || "", desc = campos.description || campos.descricao || "", linhas = md.split("\n").length, palavras = corpo.split(/\s+/).filter(Boolean).length;
  const nomes = new Set(arquivos.map((a) => a.caminho)), fora = corpo.replace(/```[\s\S]*?```/g, "");
  const refs = [...new Set([...fora.matchAll(/\]\((?!https?:|#|mailto:|\/)([^)\s#]+)/g)].map((m) => m[1].replace(/^\.\//, "")))], perdidas = refs.filter((r) => !nomes.has(r) && ![...nomes].some((x) => x.startsWith(r.replace(/\/$/, "") + "/")));
  const seg = acharSegredos(arquivos), leia = arquivos.some((a) => /(^|\/)(readme|leia)/i.test(a.caminho)), apoio = arquivos.length > 1;
  const c = [
    ["Tem SKILL.md com cabeçalho", 15, !!s && !!nome, "Sem o cabeçalho o Claude Code não encontra a skill."],
    ["Nome válido e igual ao endereço", 10, /^[a-z0-9-]{2,64}$/.test(nome) && nome === slug, nome && nome !== slug ? `No arquivo está "${nome}".` : "Use letras minúsculas, números e hífen."],
    ["Descrição diz o que faz e quando usar", 20, desc.length >= 60 && desc.length <= 1024, desc.length > 1024 ? `Passou de 1.024 letras (${desc.length}): o Claude Code corta o resto.` : `Tem ${desc.length} letras; o bom é de 60 a 1.024.`],
    ["SKILL.md com até 500 linhas", 10, linhas <= 500, `São ${linhas} linhas. Leve o detalhe para arquivos de apoio.`],
    ["Texto com conteúdo suficiente", 10, palavras >= 120, `São ${palavras} palavras.`],
    ["Arquivos citados existem", 10, !perdidas.length, perdidas.length ? `Faltam: ${perdidas.slice(0, 4).join(", ")}.` : ""],
    ["Nenhuma chave ou senha", 15, !seg.length, seg.length ? `Achei ${seg.map((x) => `${x.tipo} em ${x.arquivo}`).slice(0, 3).join("; ")}.` : ""],
    ["Licença informada", 5, !!extra.licenca, "Sem licença, ninguém sabe se pode copiar."],
    ["Traz exemplos, modelos ou um LEIAME", 5, apoio || leia, "Um exemplo pronto ajuda mais que um parágrafo."],
  ].map(([t, p, ok, d]) => ({ t, p, ok, d: ok ? "" : d }));
  return { nota: c.reduce((t, x) => t + (x.ok ? x.p : 0), 0), criterios: c, palavras, segredos: seg, nome, desc };
}
