export type Arq = { caminho: string; conteudo: Uint8Array | Buffer; texto?: boolean };
export type Criterio = { t: string; p: number; ok: boolean; d: string };
export function frente(md: string): { campos: Record<string, string>; corpo: string };
export function acharSegredos(arquivos: Arq[]): { arquivo: string; tipo: string }[];
export function examinar(slug: string, arquivos: Arq[], extra?: { licenca?: string | null }): { nota: number; criterios: Criterio[]; palavras: number; segredos: { arquivo: string; tipo: string }[]; nome: string; desc: string };
