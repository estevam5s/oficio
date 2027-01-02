"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
export const ITENS: [string, string][] = [["/", "Início"], ["/skills", "Skills"], ["/instalar", "Instalar"], ["/sobre", "Sobre"], ["/contato", "Contato"]];
export function NavLinks({ aoClicar }: { aoClicar?: () => void }) { const p = usePathname(); return <>{ITENS.map(([h, n]) => <Link key={h} href={h} onClick={aoClicar} aria-current={(h === "/" ? p === h : p.startsWith(h)) ? "page" : undefined}><span>{n}</span></Link>)}</>; }
export function MenuCelular() {
  const r = useRef<HTMLDialogElement>(null), p = usePathname();
  useEffect(() => { r.current?.close(); }, [p]);
  return <><button type="button" aria-label="Abrir menu" onClick={() => r.current?.showModal()} className="grid size-12 place-items-center bg-white/10 lg:hidden"><svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M3 7h18M3 13h18M9 19h12" /></svg></button>
    <dialog ref={r} aria-label="Menu" className="escuro m-0 h-dvh max-h-none w-full max-w-none bg-tinta p-4 text-osso sm:px-8"><div className="flex h-[52px] justify-end"><button type="button" aria-label="Fechar menu" onClick={() => r.current?.close()} className="grid size-12 place-items-center bg-white/10"><svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button></div><nav aria-label="Menu do celular" className="menu mt-8 grid gap-6 [&_a]:!text-[28px]"><NavLinks aoClicar={() => r.current?.close()} /></nav><Link href="/login" className="bot mt-12 w-full" onClick={() => r.current?.close()}>Entrar no painel</Link></dialog></>;
}
export function Topo() {
  const [v, setV] = useState(false);
  useEffect(() => { const f = () => setV(scrollY > 900); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  return v ? <button type="button" onClick={() => scrollTo({ top: 0 })} aria-label="Voltar ao topo" className="fixed bottom-6 right-5 z-40 grid size-12 place-items-center bg-lima text-tinta shadow-[0_12px_18px_-8px_rgb(0_0_0/.45)]"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m5 15 7-7 7 7" /></svg></button> : null;
}
export function Copiar({ texto, slug, escuro }: { texto: string; slug?: string; escuro?: boolean }) {
  const [ok, setOk] = useState(false);
  const copiar = async () => { try { await navigator.clipboard.writeText(texto); } catch { const t = document.createElement("textarea"); t.value = texto; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } setOk(true); setTimeout(() => setOk(false), 2200); if (slug) fetch("/api/copiou", { method: "POST", body: slug, keepalive: true }).catch(() => {}); };
  return <div className={`flex items-stretch ${escuro ? "bg-white/10" : "bg-tinta"} text-osso`}><code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-5 py-4 font-mono text-[14px]"><span className="select-none text-lima" aria-hidden>$ </span>{texto}</code><button type="button" onClick={copiar} className="tit shrink-0 bg-lima px-5 text-[12.5px] uppercase text-tinta" aria-live="polite">{ok ? "Copiado" : "Copiar"}</button></div>;
}
