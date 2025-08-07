create table public.orcamentos (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  titulo text not null,
  descricao text,
  data_criacao timestamp with time zone default now(),
  data_validade date,
  status text default 'Pendente', -- Ex: 'Pendente', 'Aprovado', 'Rejeitado', 'Concluído'
  total_valor numeric(10, 2),
  cliente_id uuid references public.clientes(id) -- Corrigido para UUID
);

comment on table public.orcamentos is 'Armazena os detalhes principais dos orçamentos criados pelos usuários.';
