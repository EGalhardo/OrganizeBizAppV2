create table public.orcamento_items (
  id bigint generated always as identity primary key,
  orcamento_id bigint references public.orcamentos(id) on delete cascade,
  nome_item text not null,
  descricao_item text,
  quantidade numeric(10, 2) not null,
  preco_unitario numeric(10, 2) not null,
  subtotal numeric(10, 2) not null
);

comment on table public.orcamento_items is 'Armazena os itens individuais que compõem cada orçamento.';
