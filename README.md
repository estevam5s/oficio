<p align="center"><img src="public/brand/logo.svg" width="96" alt="Ofício"></p>

# Ofício

Loja de skills do Claude Code: ler cada arquivo, ver a nota e instalar com um comando. Com painel para importar do GitHub, editar, fechar versões e decidir o que fica aberto.

No ar: https://oficio.77-216-203-35.sslip.io

## O que faz

| Parte | O que tem |
|---|---|
| Site | busca, gavetas, página de cada skill com leitor de arquivos, nota com critérios, versões com SHA-256, instalador, contato, nove documentos em `/legal` |
| Painel `/painel` | visão geral, skills (uma a uma e em lote), editor de arquivos, envio de `.zip`, importação do GitHub, números, qualidade, mensagens, segurança (chave física, biometria, autenticador), ajustes |
| Público por máquina | `/api/skills` (lista), `/baixar/<nome>` (pacote), `/i/<nome>` (instalador) |

Duas chaves separadas por skill: **página no ar** e **código aberto**. Skill de repositório privado nasce com o código fechado. Pacote com chave ou senha dentro não abre nem fecha versão.

Não há cadastro. O site não identifica visitante: guarda só totais por dia.

## Como roda

Next.js 16 em um contêiner na VPS, banco `oficio` com usuário próprio no Postgres do Supabase. As tabelas (`sql/`) são criadas na partida.

`.env` do servidor (`/opt/oficio/.env`): `DATABASE_URL`, `APP_URL`, `CRED_KEY` (32 bytes em base64) e, se quiser importar repositório privado, `GITHUB_TOKEN` só de leitura.

```bash
npm install && npm run dev
deploy/deploy.sh                                             # publica
docker exec -i oficio node scripts/semear.mjs < semente.json  # carga de skills
docker exec -e ADMIN_EMAIL=... -e ADMIN_NAME=... -e ADMIN_PASSWORD=... oficio node scripts/criar-admin.mjs
docker exec -e ADMIN_EMAIL=... oficio node scripts/tirar-camadas.mjs   # perdeu a chave e os códigos
node testes/uso.mjs http://localhost:4501                    # uso completo, só em banco local
```

## Marca

O "O" é um soquete com encaixe de seis pontas: a ferramenta certa para a peça certa. Lima `#E3FF04`, tinta `#0A0C00`, osso `#F6F5F3`, anil `#1B00B0`, coral `#D92F36`. Unbounded nos títulos e Poppins no texto; Geist no painel.

## Dúvidas

**Trocar o endereço?** Criar o DNS, acrescentar o nome em `deploy/zz-oficio.yaml`, mudar `APP_URL` e recriar o contêiner. As chaves físicas valem só para o endereço em que foram cadastradas.

**Uma skill mudou no GitHub?** Em Importar, procurar o repositório, clicar em Atualizar e fechar uma versão nova.
