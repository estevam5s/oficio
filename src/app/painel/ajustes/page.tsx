import { ajustes } from "@/lib/skills";
import { temToken } from "@/lib/github";
import { URL_SITE } from "@/lib/marca";
import { Badge, Campo, Enviar, Form, PageTitle, Pane } from "@/components/painel/ui";
import { salvarAjustes, trocarSenha } from "../acoes";
export const metadata = { title: "Ajustes" };
export default async function Ajustes() {
  const a = await ajustes();
  return <><PageTitle title="Ajustes" /><div className="grid items-start gap-3 lg:grid-cols-2"><Pane title="Letreiro do site"><Form action={salvarAjustes}><Campo rotulo="Frases" dica="Uma por linha, até 8. Passam na faixa azul acima do rodapé."><textarea name="faixa" rows={6} className="cb-input" defaultValue={a.faixa.join("\n")} /></Campo><div><Enviar>Salvar</Enviar></div></Form></Pane><Pane title="Trocar a senha"><Form action={trocarSenha} limpar><Campo rotulo="Senha atual"><input name="atual" type="password" required autoComplete="current-password" className="cb-input" /></Campo><Campo rotulo="Senha nova" dica="12 letras ou mais, com número."><input name="nova" type="password" required minLength={12} autoComplete="new-password" className="cb-input" /></Campo><Campo rotulo="Repita a senha nova"><input name="repete" type="password" required minLength={12} autoComplete="new-password" className="cb-input" /></Campo><div><Enviar>Trocar</Enviar></div></Form></Pane><Pane title="Ligações" className="lg:col-span-2"><ul className="text-[13.5px]">{([["Endereço do site", <code key="u">{URL_SITE}</code>], ["Token do GitHub no servidor", <Badge key="t" k={temToken() ? "ok" : "nada"}>{temToken() ? "ligado" : "sem token, só públicos"}</Badge>], ["Lista pública em JSON", <a key="j" className="underline" href="/api/skills">/api/skills</a>]] as const).map(([k, v]) => <li key={k} className="flex flex-wrap justify-between gap-2 border-t border-border py-3 first:border-0"><span className="text-muted-foreground">{k}</span>{v}</li>)}</ul></Pane></div></>;
}
