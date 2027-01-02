import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/unbounded";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { Progresso } from "@/components/ui/progresso";
import { URL_SITE } from "@/lib/marca";
import Abertura from "@/components/abertura";

const D = "Skills do Claude Code feitas no uso: segurança, cobrança, telas, tarefas agendadas e rotina. Leia o texto inteiro, baixe e instale com um comando.";
export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE), title: { default: "Ofício: skills para o Claude Code, em português", template: "%s | Ofício" }, description: D, applicationName: "Ofício",
  authors: [{ name: "Estevam Souza", url: "https://www.estevamsouza.com.br" }], keywords: ["skills Claude Code", "Claude Code", "SKILL.md", "skills em português", "agente de código"], alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Ofício", locale: "pt_BR", title: "Ofício: skills para o Claude Code", description: D, url: "/", images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Ofício, skills para o Claude Code" }] }, twitter: { card: "summary_large_image", images: ["/brand/og.png"] },
};
export const viewport: Viewport = { themeColor: "#0A0C00", width: "device-width", initialScale: 1 };
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><Abertura /><a className="pular" href="#conteudo">Pular para o conteúdo</a><Suspense><Progresso /></Suspense>{children}</body></html>;
}
