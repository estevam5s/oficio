import type { Metadata } from "next";
import { Titulo } from "@/components/site/casca";
import { Formulario } from "./formulario";
export const metadata: Metadata = { title: "Contato", description: "Peça uma skill, avise de um erro ou de uma falha de segurança, ou faça um pedido sobre os seus dados.", alternates: { canonical: "/contato" } };
export default async function Contato({ searchParams }: { searchParams: Promise<{ assunto?: string; skill?: string }> }) {
  const p = await searchParams, sk = typeof p.skill === "string" && /^[a-z0-9-]{2,64}$/.test(p.skill) ? p.skill : "";
  return <><Titulo t="Contato" s={<p>Uma pessoa lê e responde por e-mail.</p>} /><section className="claro bg-osso py-16 lg:py-24"><div className="caixa max-w-[900px]"><Formulario assunto={typeof p.assunto === "string" ? p.assunto : ""} skill={sk} /></div></section></>;
}
