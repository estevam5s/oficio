import { BarChart3, FolderInput, Gauge, LayoutGrid, Library, MessageSquare, Plus, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
export const MENU: { t: string | null; itens: { href: string; label: string; icon: LucideIcon }[] }[] = [
  { t: null, itens: [{ href: "/painel", label: "Visão geral", icon: LayoutGrid }, { href: "/painel/skills", label: "Skills", icon: Library }, { href: "/painel/nova", label: "Nova skill", icon: Plus }, { href: "/painel/importar", label: "Importar do GitHub", icon: FolderInput }] },
  { t: "Acompanhar", itens: [{ href: "/painel/numeros", label: "Números", icon: BarChart3 }, { href: "/painel/qualidade", label: "Qualidade", icon: Gauge }, { href: "/painel/mensagens", label: "Mensagens", icon: MessageSquare }] },
  { t: "Sistema", itens: [{ href: "/painel/seguranca", label: "Segurança", icon: ShieldCheck }, { href: "/painel/ajustes", label: "Ajustes", icon: Settings }] },
];
