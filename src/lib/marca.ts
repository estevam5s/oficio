export const MARCA = { id: "oficio", nome: "Ofício", curta: "Skills do Claude Code", dono: "Estevam Souza", contato: "/contato" } as const;
export const URL_SITE = process.env.APP_URL || "https://oficio.77-216-203-35.sslip.io";
export const CATEGORIAS = ["Segurança", "Cobrança e planos", "Interface e marca", "Infraestrutura", "Marketing", "Código", "Rotina de trabalho", "Outros"] as const;
export const DESCRICAO_CATEGORIA: Record<string, string> = {
  "Segurança": "Auditoria, login protegido, limites de uso e checagem de chaves expostas.",
  "Cobrança e planos": "Planos, preços, Stripe e a troca de plano sem susto.",
  "Interface e marca": "Telas, painéis, marca e a tela de login do Google com o seu nome.",
  "Infraestrutura": "Tarefas agendadas, formatação de computadores em rede e servidores.",
  "Marketing": "Campanhas, medição de anúncio e publicação em rede social.",
  "Código": "Linguagens, revisão e escrita de programas.",
  "Rotina de trabalho": "Atas, planilhas, propostas, pesquisa e organização do dia.",
  "Outros": "O que não cabe nas outras gavetas.",
};
