-- Ofício: skills, arquivos, versões, contagens e mensagens. Idempotente: roda a cada início.
create table if not exists skills (
  id serial primary key, slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
  titulo text not null, resumo text not null default '', usar text not null default '', categoria text not null default 'Outros',
  para text not null default 'Claude Code', autor text not null default 'Estevam Souza', autor_url text, licenca text, idioma text not null default 'pt-BR',
  origem_repo text, origem_caminho text, origem_privada boolean not null default true,
  publicada boolean not null default false,   -- a página aparece no site
  aberta boolean not null default false,      -- o código pode ser lido, baixado e instalado por qualquer pessoa
  destaque boolean not null default false, etiqueta text, ordem int not null default 100,
  versao text, nota int not null default 0, criterios jsonb not null default '[]', palavras int not null default 0,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now()
);
create table if not exists arquivos (
  id serial primary key, skill_id int not null references skills(id) on delete cascade,
  caminho text not null, conteudo bytea not null, tamanho int not null, texto boolean not null default true,
  atualizado_em timestamptz not null default now(), unique (skill_id, caminho)
);
create table if not exists versoes (
  id serial primary key, skill_id int not null references skills(id) on delete cascade,
  versao text not null, novidades text not null default '', sha256 text not null, pacote bytea not null, tamanho int not null, arquivos int not null,
  criado_em timestamptz not null default now(), unique (skill_id, versao)
);
-- Só totais: nunca quem viu ou baixou. skill_id 0 é o site inteiro.
create table if not exists contagens (dia date not null, skill_id int not null, tipo text not null, n int not null default 0, primary key (dia, skill_id, tipo));
create table if not exists horas (hora timestamptz primary key, n int not null default 0);
create table if not exists buscas (termo text primary key, n int not null default 1, vazias int not null default 0, ultima timestamptz not null default now());
create table if not exists mensagens (
  id serial primary key, nome text not null, email text not null, assunto text not null, texto text not null,
  lida boolean not null default false, em timestamptz not null default now()
);
create table if not exists ajustes (chave text primary key, valor jsonb not null, em timestamptz not null default now());
