"use client";
import { useEffect, useState } from "react";
export function Editor({ inicial }: { inicial: string }) {
  const [v, setV] = useState(inicial), mudou = v !== inicial;
  useEffect(() => { if (!mudou) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", f); return () => removeEventListener("beforeunload", f); }, [mudou]);
  return <div><textarea name="conteudo" value={v} onChange={(e) => setV(e.target.value)} spellCheck={false} aria-label="Conteúdo do arquivo" className="cb-input cb-scroll min-h-[60vh] font-mono !text-[13px]" onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} /><p className="mt-1.5 text-[12.5px] text-muted-foreground">{v.split("\n").length} linhas, {v.split(/\s+/).filter(Boolean).length} palavras. {mudou ? "Há mudança sem salvar." : "Cmd+S ou Ctrl+S salva."}</p></div>;
}
