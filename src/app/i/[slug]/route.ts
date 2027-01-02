import { URL_SITE } from "@/lib/marca";
import { publica, ultimoPacote } from "@/lib/skills";
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const s = await publica((await params).slug), p = s?.aberta ? await ultimoPacote(s.id) : null, cab = { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" };
  if (!s || !p) return new Response('echo "Skill não encontrada ou com o código fechado." >&2; exit 1\n', { status: 404, headers: cab });
  return new Response(`#!/bin/sh
# Ofício: instala a skill ${s.slug}, versão ${p.versao}.
# O que faz: baixa o .zip, confere a impressão digital e copia para a pasta de skills do Claude Code.
# Não pede senha, não usa sudo, não apaga nada seu e não deixa nada rodando.
# Uso: sh            instala em ~/.claude/skills
#      --projeto     instala em .claude/skills, na pasta atual
set -eu
principal() {
  slug='${s.slug}'; versao='${p.versao}'; soma='${p.sha256}'; url='${URL_SITE}/baixar/${s.slug}?por=comando'
  base="\${CLAUDE_CONFIG_DIR:-$HOME/.claude}"; destino="$base/skills"; antigas="$base/skills-anteriores"
  [ "\${1:-}" = "--projeto" ] && { destino=".claude/skills"; antigas=".claude/skills-anteriores"; }
  for c in curl unzip; do command -v "$c" >/dev/null 2>&1 || { echo "Falta o programa $c." >&2; exit 1; }; done
  tmp=$(mktemp -d)
  echo "Baixando $slug, versão $versao"
  curl -fsSL "$url" -o "$tmp/p.zip"
  if command -v sha256sum >/dev/null 2>&1; then achada=$(sha256sum "$tmp/p.zip" | cut -d' ' -f1); else achada=$(shasum -a 256 "$tmp/p.zip" | cut -d' ' -f1); fi
  [ "$achada" = "$soma" ] || { echo "A impressão digital não confere. Nada foi instalado." >&2; exit 1; }
  unzip -q "$tmp/p.zip" -d "$tmp/x"
  mkdir -p "$destino"
  if [ -e "$destino/$slug" ]; then
    mkdir -p "$antigas"; guardada="$antigas/$slug-$(date +%Y%m%d%H%M%S)"
    mv "$destino/$slug" "$guardada"; echo "A pasta anterior foi guardada em $guardada"
  fi
  mv "$tmp/x/$slug" "$destino/$slug"
  echo "Instalada em $destino/$slug"
  echo "Abra uma conversa nova no Claude Code e digite /$slug"
}
principal "$@"
`, { headers: cab });
}
