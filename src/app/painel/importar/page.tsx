import { temToken } from "@/lib/github";
import { PageTitle } from "@/components/painel/ui";
import { Importador } from "./importador";
export const metadata = { title: "Importar do GitHub" };
export default function Importar() { return <><PageTitle title="Importar do GitHub" sub={`Procura todo SKILL.md do repositório. ${temToken() ? "O servidor tem um token e alcança os privados." : "Sem token no servidor, só os públicos. Para um privado, envie o .zip em Nova skill."}`} /><Importador /></>; }
