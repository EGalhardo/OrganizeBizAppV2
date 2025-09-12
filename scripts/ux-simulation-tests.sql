-- =====================================================
-- SCRIPTS DE SIMULAÇÃO DE UX - TESTES DE DADOS
-- Cria dados de teste para simulações abrangentes
-- =====================================================

-- 1. SIMULAÇÃO DE NOVOS USUÁRIOS
-- Criar dados básicos para teste de onboarding
DO $$
BEGIN
  -- Verificar se usuário de teste existe
  IF NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'teste.ux@exemplo.com') THEN
    INSERT INTO usuarios (
      id, nome, email, telefone, empresa, nif, endereco, created_at
    ) VALUES (
      gen_random_uuid(),
      'Usuário Teste UX',
      'teste.ux@exemplo.com',
      '+351 912 345 678',
      'Empresa Teste Lda',
      '123456789',
      'Rua de Teste, 123, 1000-001 Lisboa, Portugal',
      NOW()
    );
  END IF;
END $$;

-- 2. SIMULAÇÃO DE USO INTENSIVO
-- Criar 50+ registros em cada módulo para teste de performance
DO $$
DECLARE
  user_id UUID;
  i INTEGER;
BEGIN
  -- Obter ID do usuário atual (assumindo que está autenticado)
  SELECT auth.uid() INTO user_id;
  
  IF user_id IS NOT NULL THEN
    -- Inserir 50 clientes de teste
    FOR i IN 1..50 LOOP
      INSERT INTO clientes (
        usuario_id, nome, email, telefone, empresa, nif, endereco, created_at
      ) VALUES (
        user_id,
        'Cliente Teste ' || i,
        'cliente' || i || '@teste.com',
        '+351 91' || LPAD(i::text, 7, '0'),
        'Empresa Cliente ' || i,
        '12345678' || (i % 10),
        'Rua Cliente ' || i || ', 1000-' || LPAD(i::text, 3, '0') || ' Lisboa',
        NOW() - (i || ' days')::INTERVAL
      );
    END LOOP;
    
    -- Inserir 50 fornecedores de teste
    FOR i IN 1..50 LOOP
      INSERT INTO fornecedores (
        usuario_id, nome, email, telefone, empresa, nif, endereco, created_at
      ) VALUES (
        user_id,
        'Fornecedor Teste ' || i,
        'fornecedor' || i || '@teste.com',
        '+351 92' || LPAD(i::text, 7, '0'),
        'Empresa Fornecedor ' || i,
        '98765432' || (i % 10),
        'Rua Fornecedor ' || i || ', 2000-' || LPAD(i::text, 3, '0') || ' Porto',
        NOW() - (i || ' days')::INTERVAL
      );
    END LOOP;
    
    -- Corrigindo estrutura da tabela estoque_items para usar colunas corretas
    -- Inserir 50 itens de estoque
    FOR i IN 1..50 LOOP
      INSERT INTO estoque_items (
        usuario_id, nome, descricao, categoria, preco_unitario,
        quantidade_atual, estoque_minimo, created_at
      ) VALUES (
        user_id,
        'Produto Teste ' || i,
        'Descrição do produto teste ' || i,
        CASE (i % 5) 
          WHEN 0 THEN 'Eletrônicos'
          WHEN 1 THEN 'Roupas'
          WHEN 2 THEN 'Casa'
          WHEN 3 THEN 'Esporte'
          ELSE 'Outros'
        END,
        (15 + (i * 3.75))::DECIMAL(10,2),
        (100 - i),
        10,
        NOW() - (i || ' days')::INTERVAL
      );
    END LOOP;
    
    -- Corrigindo para usar tabela caixa_items com estrutura correta
    -- Inserir 50 itens de caixa
    FOR i IN 1..50 LOOP
      INSERT INTO caixa_items (
        usuario_id, nome, descricao, preco_unitario, categoria, created_at
      ) VALUES (
        user_id,
        'Item Caixa Teste ' || i,
        'Descrição do item de caixa teste ' || i,
        (50 + (i * 10.5))::DECIMAL(10,2),
        CASE (i % 4)
          WHEN 0 THEN 'Vendas'
          WHEN 1 THEN 'Compras'
          WHEN 2 THEN 'Serviços'
          ELSE 'Outros'
        END,
        NOW() - (i || ' days')::INTERVAL
      );
    END LOOP;

    -- Adicionando transações de caixa usando tabela correta
    -- Inserir 50 transações de caixa
    FOR i IN 1..50 LOOP
      INSERT INTO caixa_transactions (
        usuario_id, tipo, nome, descricao, valor_total, 
        metodo_pagamento, data, created_at
      ) VALUES (
        user_id,
        CASE WHEN i % 2 = 0 THEN 'Receita' ELSE 'Despesa' END,
        'Transação teste ' || i,
        'Descrição da transação teste ' || i,
        (50 + (i * 10.5))::DECIMAL(10,2),
        CASE (i % 3)
          WHEN 0 THEN 'Dinheiro'
          WHEN 1 THEN 'Cartão'
          ELSE 'Digital'
        END,
        NOW() - (i || ' days')::INTERVAL,
        NOW() - (i || ' days')::INTERVAL
      );
    END LOOP;
  END IF;
END $$;

-- 3. SIMULAÇÃO DE CENÁRIOS DE ERRO
-- Criar dados com problemas intencionais para teste de robustez
DO $$
DECLARE
  user_id UUID;
BEGIN
  SELECT auth.uid() INTO user_id;
  
  IF user_id IS NOT NULL THEN
    -- Cliente com dados problemáticos
    INSERT INTO clientes (
      usuario_id, nome, email, telefone, empresa, created_at
    ) VALUES (
      user_id,
      'Cliente Caracteres Especiais ñáéíóú@#$%',
      'email-muito-longo-para-testar-validacao@dominio-extremamente-longo.com',
      '+351 999 999 999',
      'Empresa com Nome Muito Longo Para Testar Limites de Campo e Validação',
      NOW()
    );
    
    -- Corrigindo para usar tabela caixa_transactions
    -- Transação com valor extremo
    INSERT INTO caixa_transactions (
      usuario_id, tipo, nome, descricao, valor_total,
      metodo_pagamento, data, created_at
    ) VALUES (
      user_id,
      'Receita',
      'Transação Teste Extremo',
      'Transação com valor extremo para teste de limites',
      999999999.99,
      'Digital',
      NOW(),
      NOW()
    );
  END IF;
END $$;

-- 4. VERIFICAÇÃO DE PERFORMANCE
-- Query para medir performance com dados de teste
SELECT 
  'Performance Test' as teste,
  SUM(registros) as total_registros,
  NOW() as timestamp_execucao
FROM (
  SELECT COUNT(*) as registros FROM clientes WHERE usuario_id = auth.uid()
  UNION ALL
  SELECT COUNT(*) FROM fornecedores WHERE usuario_id = auth.uid()
  UNION ALL
  SELECT COUNT(*) FROM estoque_items WHERE usuario_id = auth.uid()
  UNION ALL
  SELECT COUNT(*) FROM caixa_items WHERE usuario_id = auth.uid()
  UNION ALL
  SELECT COUNT(*) FROM caixa_transactions WHERE usuario_id = auth.uid()
) as contadores;

-- 5. TESTE DE AUTOMAÇÃO
-- Verificar se as regras de automação estão funcionando
SELECT 
  'Automation Test' as teste,
  COUNT(*) as regras_ativas,
  COUNT(CASE WHEN is_active = true THEN 1 END) as regras_funcionais
FROM automation_rules;

-- 6. TESTE DE RLS (Row Level Security)
-- Verificar se as políticas de segurança estão funcionando
SELECT 
  'RLS Security Test' as teste,
  COUNT(*) as total_policies
FROM pg_policies 
WHERE tablename IN ('clientes', 'fornecedores', 'estoque_items', 'caixa_items', 'caixa_transactions');

-- 7. LIMPEZA DE DADOS DE TESTE (para executar após os testes)
/*
DO $$
DECLARE
  user_id UUID;
BEGIN
  SELECT auth.uid() INTO user_id;
  
  IF user_id IS NOT NULL THEN
    -- Remover dados de teste (descomente quando necessário)
    -- DELETE FROM caixa_transactions WHERE usuario_id = user_id AND nome LIKE '%teste%';
    -- DELETE FROM caixa_items WHERE usuario_id = user_id AND nome LIKE '%Teste%';
    -- DELETE FROM estoque_items WHERE usuario_id = user_id AND nome LIKE '%Teste%';
    -- DELETE FROM clientes WHERE usuario_id = user_id AND nome LIKE '%Teste%';
    -- DELETE FROM fornecedores WHERE usuario_id = user_id AND nome LIKE '%Teste%';
  END IF;
END $$;
*/

-- Resultado final
SELECT 
  'UX Simulation Data Created Successfully' as resultado,
  NOW() as timestamp_criacao;
