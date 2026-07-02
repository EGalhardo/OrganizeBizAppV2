-- Fix the metas table to use user_id instead of usuario_id for consistency
ALTER TABLE public.metas DROP CONSTRAINT IF EXISTS metas_usuario_id_fkey;
ALTER TABLE public.metas RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.metas ADD CONSTRAINT metas_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Also fix other tables to use consistent user_id column names
ALTER TABLE public.caixa_transactions DROP CONSTRAINT IF EXISTS caixa_transactions_usuario_id_fkey;
ALTER TABLE public.caixa_transactions RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.caixa_transactions ADD CONSTRAINT caixa_transactions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.estoque_transactions DROP CONSTRAINT IF EXISTS estoque_transactions_usuario_id_fkey;
ALTER TABLE public.estoque_transactions RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.estoque_transactions ADD CONSTRAINT estoque_transactions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.cliente_transactions DROP CONSTRAINT IF EXISTS cliente_transactions_usuario_id_fkey;
ALTER TABLE public.cliente_transactions RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.cliente_transactions ADD CONSTRAINT cliente_transactions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.fornecedor_transactions DROP CONSTRAINT IF EXISTS fornecedor_transactions_usuario_id_fkey;
ALTER TABLE public.fornecedor_transactions RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.fornecedor_transactions ADD CONSTRAINT fornecedor_transactions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.transferencias DROP CONSTRAINT IF EXISTS transferencias_usuario_id_fkey;
ALTER TABLE public.transferencias RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.transferencias ADD CONSTRAINT transferencias_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.pagamentos DROP CONSTRAINT IF EXISTS pagamentos_usuario_id_fkey;
ALTER TABLE public.pagamentos RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.pagamentos ADD CONSTRAINT pagamentos_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Fix other tables that reference usuarios
ALTER TABLE public.caixa_items DROP CONSTRAINT IF EXISTS caixa_items_usuario_id_fkey;
ALTER TABLE public.caixa_items RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.caixa_items ADD CONSTRAINT caixa_items_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.estoque_items DROP CONSTRAINT IF EXISTS estoque_items_usuario_id_fkey;
ALTER TABLE public.estoque_items RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.estoque_items ADD CONSTRAINT estoque_items_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.clientes DROP CONSTRAINT IF EXISTS clientes_usuario_id_fkey;
ALTER TABLE public.clientes RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.clientes ADD CONSTRAINT clientes_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.fornecedores DROP CONSTRAINT IF EXISTS fornecedores_usuario_id_fkey;
ALTER TABLE public.fornecedores RENAME COLUMN usuario_id TO user_id;
ALTER TABLE public.fornecedores ADD CONSTRAINT fornecedores_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
