import type { Resumo } from "@/lib/skills";
import { Soquete } from "@/components/marca";
import { Asterisco } from "./casca";

type C = Pick<Resumo, "slug" | "titulo" | "categoria" | "caminhos" | "arquivos" | "versao" | "palavras">;
const letra = "font-titulo font-semibold tracking-[-.03em] leading-[1.16]";
/** Capa de cada skill: uma miniatura de página, como as demonstrações do modelo, feita com os dados reais dela. */
export function Capa({ s, i, className = "" }: { s: C; i: number; className?: string }) {
  const v = i % 6, pasta = s.caminhos.slice(0, 5);
  const barra = (claro: boolean) => <div className={`flex items-center justify-between px-[5cqw] pt-[3.4cqw] text-[2.5cqw] ${claro ? "text-tinta" : "text-osso"}`}><span className="flex items-center gap-[.8cqw] font-titulo font-semibold"><Soquete className="size-[3.2cqw]" cor={claro ? "#0A0C00" : "#E3FF04"} />{s.categoria}</span><span className="font-mono">{s.versao ? `v${s.versao}` : "sem versão"}</span></div>;
  const lista = (cor: string, max = 5) => <ul className={`font-mono text-[2.75cqw] leading-[1.95] ${cor}`}>{pasta.slice(0, max).map((p) => <li key={p} className="truncate">{p}</li>)}{s.arquivos > max && <li className="opacity-80">e mais {s.arquivos - max}</li>}</ul>;
  const corpo = [
    <div key={0} className="h-full bg-white">{barra(true)}<p className={`${letra} w-[78%] px-[7cqw] pt-[7cqw] text-[8cqw]`}>{s.titulo}</p><div className="absolute inset-x-0 bottom-0 grid h-[38%] grid-cols-2"><div className="grid place-items-center bg-tinta"><Soquete className="size-[20cqw]" cor="#E3FF04" /></div><div className="bg-lima p-[4cqw]">{lista("text-tinta", 4)}</div></div></div>,
    <div key={1} className="h-full bg-tinta text-osso">{barra(false)}<p className={`${letra} w-[86%] px-[7cqw] pt-[8cqw] text-[8.4cqw]`}>{s.titulo}</p><div className="absolute inset-x-0 bottom-[25%] flex items-center gap-[3cqw] overflow-hidden whitespace-nowrap bg-anil px-[3cqw] py-[2.2cqw] font-titulo text-[3.3cqw] font-semibold">{[0, 1, 2].map((k) => <span key={k} className="flex items-center gap-[3cqw]">/{s.slug}<Asterisco className="size-[3.4cqw] text-lima" /></span>)}</div><p className="absolute bottom-[8%] left-[7cqw] font-mono text-[3cqw]">{s.arquivos} {s.arquivos === 1 ? "arquivo" : "arquivos"}, {s.palavras.toLocaleString("pt-BR")} palavras</p></div>,
    <div key={2} className="h-full bg-osso">{barra(true)}<p className={`${letra} px-[7cqw] pt-[6cqw] text-[7.4cqw]`}>{s.titulo}</p><div className="absolute inset-x-[7cqw] bottom-0 h-[46%] bg-tinta p-[4.5cqw]"><div className="mb-[2cqw] flex gap-[1.3cqw]" aria-hidden>{["#d92f36", "#e3ff04", "#fff"].map((c) => <i key={c} className="size-[2cqw] rounded-full" style={{ background: c }} />)}</div>{lista("text-osso", 3)}</div></div>,
    <div key={3} className="h-full bg-lima">{barra(true)}<p className={`${letra} px-[7cqw] pt-[9cqw] text-[8.6cqw]`}>{s.titulo}</p><p className="absolute bottom-[9%] left-[7cqw] bg-tinta px-[4cqw] py-[2.6cqw] font-mono text-[3.1cqw] text-lima">/{s.slug}</p><Asterisco className="absolute -bottom-[5cqw] -right-[4cqw] size-[34cqw] text-tinta" /></div>,
    <div key={4} className="h-full bg-anil text-osso">{barra(false)}<p className={`${letra} w-[84%] px-[7cqw] pt-[7cqw] text-[8cqw]`}>{s.titulo}</p><div className="absolute bottom-[8%] left-[7cqw] right-[7cqw] border-t border-white/40 pt-[3cqw]">{lista("text-osso", 3)}</div></div>,
    <div key={5} className="h-full bg-tinta text-osso"><div className="absolute inset-y-0 right-0 grid w-[38%] place-items-center bg-osso"><Soquete className="size-[24cqw]" cor="#1B00B0" /></div>{barra(false)}<p className={`${letra} w-[62%] pl-[7cqw] pr-[3cqw] pt-[7cqw] text-[6.4cqw]`}>{s.titulo}</p><div className="absolute bottom-[8%] left-[7cqw] w-[50%]">{lista("text-white/80", 2)}</div></div>,
  ][v];
  return <div className={`relative aspect-[1.2] overflow-hidden border border-tinta/15 [container-type:inline-size] ${className}`} aria-hidden="true">{corpo}</div>;
}
