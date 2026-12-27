import type { Metadata } from "next";
import Link from "next/link";
import { Titulo } from "@/components/site/casca";
import { Copiar } from "@/components/site/menu";
import { URL_SITE } from "@/lib/marca";
import { publicas } from "@/lib/skills";
export const metadata: Metadata = { title: "Como instalar uma skill no Claude Code", description: "Instalar com um comando, à mão ou só em um projeto. Como conferir, atualizar e remover.", alternates: { canonical: "/instalar" } };
export default async function Instalar() {
  const s = (await publicas({ so: "abertas" }))[0]?.slug ?? "nome-da-skill";
  const P: [string, React.ReactNode][] = [
    ["Leia a skill", <p key="1">Abra a página dela, veja o SKILL.md e os scripts. Uma skill pode mandar o Claude rodar comandos: só instale o que você entendeu.</p>],
    ["Rode o comando", <div key="2" className="space-y-4"><p>Funciona no macOS, no Linux e no Windows com WSL ou Git Bash. Precisa de <code>curl</code> e <code>unzip</code>.</p><Copiar texto={`curl -fsSL ${URL_SITE}/i/${s} | sh`} /><p>Para valer só no projeto aberto, acrescente <code>--projeto</code>:</p><Copiar texto={`curl -fsSL ${URL_SITE}/i/${s} | sh -s -- --projeto`} /></div>],
    ["Ou faça à mão", <div key="3" className="space-y-4"><p>Baixe o .zip na página da skill e abra dentro da pasta de skills:</p><Copiar texto={`mkdir -p ~/.claude/skills && unzip ${s}.zip -d ~/.claude/skills`} /></div>],
    ["Confira", <p key="4">Abra uma conversa nova no Claude Code e digite <code>/</code>. O nome da skill aparece na lista. Você também pode só pedir o trabalho: o Claude escolhe a skill pela descrição.</p>],
    ["Atualize ou remova", <div key="5" className="space-y-4"><p>Rodar o comando de novo troca pela versão mais recente e guarda a pasta anterior em <code>~/.claude/skills-anteriores</code>. Para tirar, apague a pasta:</p><Copiar texto={`rm -r ~/.claude/skills/${s}`} /></div>],
  ];
  return <><Titulo t="Como instalar" s={<p>Cinco passos, dois minutos.</p>} /><section className="claro py-16 lg:py-24"><ol className="caixa max-w-[1000px]">{P.map(([t, c], i) => <li key={t} className="grid gap-5 border-t border-risco py-10 md:grid-cols-[110px_1fr]"><span className="tit text-[54px] leading-none text-anil" aria-hidden>{i + 1}</span><div className="min-w-0 [&_p>code]:bg-osso [&_p>code]:px-1.5 [&_p>code]:font-mono [&_p>code]:text-[.9em]"><h2 className="mb-4 !text-[26px]">{t}</h2>{c}</div></li>)}</ol><p className="caixa max-w-[1000px]"><Link href="/skills" className="bot bot-tinta">Escolher uma skill</Link></p></section></>;
}
