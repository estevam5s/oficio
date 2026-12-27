export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  const { migrate, q } = await import("./lib/db");
  try { await migrate(); } catch (e) { console.error("[oficio] migração falhou", e); return; }
  // Descarte prometido em /legal/retencao
  const limpar = () => Promise.all([
    q("delete from mensagens where em < now() - interval '12 months'"), q("delete from login_attempts where at < now() - interval '6 months'"), q("delete from audit_log where at < now() - interval '12 months'"),
    q("delete from sessions where expires_at < now() - interval '6 months'"), q("delete from horas where hora < now() - interval '30 days'"), q("delete from buscas where ultima < now() - interval '6 months'"),
  ]).catch((e) => console.error("[oficio] limpeza", e));
  setTimeout(limpar, 60_000).unref(); setInterval(limpar, 86_400_000).unref();
}
