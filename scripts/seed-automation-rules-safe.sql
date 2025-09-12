-- ========================================================
-- POPULAR REGRAS DE AUTOMAÇÃO (VERSÃO SEGURA)
-- Popula as 22 regras de automação do sistema
-- ========================================================

-- Verificar se o usuário está autenticado antes de inserir
DO $$
BEGIN
    -- Só executa se houver um usuário autenticado
    IF auth.uid() IS NOT NULL THEN
        
        -- Insert default automation rules for each module
        INSERT INTO automation_rules (rule_name, source_module, target_module, trigger_action, rule_description, rule_config, user_id) VALUES

        -- MÓDULO CAIXA (6 rules)
        ('Caixa to Estoque Integration', 'caixa', 'estoque', 'create', 'Quando uma entrada/saída de caixa relacionada a produtos é registrada, automaticamente cria/atualiza registro no estoque', '{"type": "product_transaction", "fields": ["produto", "quantidade", "valor"]}', auth.uid()),

        ('Caixa to Clientes Integration', 'caixa', 'clientes', 'create', 'Quando uma receita de caixa é registrada, automaticamente cria/atualiza registro no módulo clientes', '{"type": "revenue_transaction", "fields": ["cliente", "valor", "descricao"]}', auth.uid()),

        ('Caixa to Fornecedores Integration', 'caixa', 'fornecedores', 'create', 'Quando uma despesa de caixa é registrada, automaticamente cria/atualiza registro no módulo fornecedores', '{"type": "expense_transaction", "fields": ["fornecedor", "valor", "descricao"]}', auth.uid()),

        ('Caixa to Pagamentos Integration', 'caixa', 'pagamentos', 'create', 'Quando uma movimentação de caixa é registrada, automaticamente cria registro no módulo pagamentos se aplicável', '{"type": "payment_transaction", "fields": ["tipo_pagamento", "valor", "referencia"]}', auth.uid()),

        ('Caixa to Transferências Integration', 'caixa', 'transferencias', 'create', 'Quando uma transferência entre contas é registrada no caixa, automaticamente cria registro no módulo transferências', '{"type": "transfer_transaction", "fields": ["conta_origem", "conta_destino", "valor"]}', auth.uid()),

        ('Caixa to Metas Integration', 'caixa', 'metas', 'create', 'Quando movimentações de caixa são registradas, automaticamente atualiza o progresso das metas financeiras', '{"type": "goal_progress", "fields": ["tipo_meta", "valor_atual", "progresso"]}', auth.uid()),

        -- MÓDULO ESTOQUE (3 rules)
        ('Estoque to Fornecedores Integration', 'estoque', 'fornecedores', 'create', 'Quando produtos são adicionados ao estoque, automaticamente registra/atualiza fornecedor', '{"type": "supplier_product", "fields": ["fornecedor", "produto", "quantidade", "preco_compra"]}', auth.uid()),

        ('Estoque to Caixa Integration', 'estoque', 'caixa', 'create', 'Quando movimentações de estoque ocorrem, automaticamente registra impacto financeiro no caixa', '{"type": "inventory_financial", "fields": ["tipo_movimentacao", "valor", "produto"]}', auth.uid()),

        ('Estoque to Clientes Integration', 'estoque', 'clientes', 'create', 'Quando produtos são vendidos (saída de estoque), automaticamente registra venda no módulo clientes', '{"type": "sale_transaction", "fields": ["cliente", "produto", "quantidade", "valor_venda"]}', auth.uid()),

        -- MÓDULO CLIENTES (3 rules)
        ('Clientes to Caixa Integration', 'clientes', 'caixa', 'create', 'Quando vendas ou recebimentos de clientes são registrados, automaticamente cria entrada no caixa', '{"type": "customer_revenue", "fields": ["cliente", "valor", "tipo_recebimento"]}', auth.uid()),

        ('Clientes to Estoque Integration', 'clientes', 'estoque', 'create', 'Quando vendas são registradas no módulo clientes, automaticamente atualiza estoque (saída de produtos)', '{"type": "sale_inventory", "fields": ["produto", "quantidade_vendida", "cliente"]}', auth.uid()),

        ('Clientes to Metas Integration', 'clientes', 'metas', 'create', 'Quando vendas são registradas, automaticamente atualiza progresso das metas de vendas', '{"type": "sales_goal", "fields": ["meta_vendas", "valor_venda", "progresso"]}', auth.uid()),

        -- MÓDULO FORNECEDORES (4 rules)
        ('Fornecedores to Estoque Integration', 'fornecedores', 'estoque', 'create', 'Quando compras de fornecedores são registradas, automaticamente adiciona produtos ao estoque', '{"type": "purchase_inventory", "fields": ["fornecedor", "produto", "quantidade", "preco_compra"]}', auth.uid()),

        ('Fornecedores to Caixa Integration', 'fornecedores', 'caixa', 'create', 'Quando pagamentos a fornecedores são registrados, automaticamente cria saída no caixa', '{"type": "supplier_payment", "fields": ["fornecedor", "valor", "tipo_pagamento"]}', auth.uid()),

        ('Fornecedores to Pagamentos Integration', 'fornecedores', 'pagamentos', 'create', 'Quando transações com fornecedores ocorrem, automaticamente registra no módulo pagamentos', '{"type": "supplier_payment_record", "fields": ["fornecedor", "valor", "metodo_pagamento", "vencimento"]}', auth.uid()),

        ('Fornecedores to Transferências Integration', 'fornecedores', 'transferencias', 'create', 'Quando pagamentos a fornecedores envolvem transferências bancárias, automaticamente registra no módulo transferências', '{"type": "supplier_transfer", "fields": ["fornecedor", "conta_origem", "conta_destino", "valor"]}', auth.uid()),

        -- MÓDULO PAGAMENTOS (3 rules)
        ('Pagamentos to Caixa Integration', 'pagamentos', 'caixa', 'create', 'Quando pagamentos são processados, automaticamente registra movimentação no caixa', '{"type": "payment_cash", "fields": ["tipo_pagamento", "valor", "categoria"]}', auth.uid()),

        ('Pagamentos to Fornecedores Integration', 'pagamentos', 'fornecedores', 'create', 'Quando pagamentos a fornecedores são processados, automaticamente atualiza registro do fornecedor', '{"type": "payment_supplier", "fields": ["fornecedor", "valor_pago", "saldo_devedor"]}', auth.uid()),

        ('Pagamentos to Transferências Integration', 'pagamentos', 'transferencias', 'create', 'Quando pagamentos envolvem transferências entre contas, automaticamente registra no módulo transferências', '{"type": "payment_transfer", "fields": ["conta_origem", "conta_destino", "valor", "referencia_pagamento"]}', auth.uid()),

        -- MÓDULO TRANSFERÊNCIAS (3 rules)
        ('Transferências to Caixa Integration', 'transferencias', 'caixa', 'create', 'Quando transferências são realizadas, automaticamente registra saída e entrada no caixa', '{"type": "transfer_cash", "fields": ["conta_origem", "conta_destino", "valor", "taxa"]}', auth.uid()),

        ('Transferências to Pagamentos Integration', 'transferencias', 'pagamentos', 'create', 'Quando transferências são relacionadas a pagamentos, automaticamente registra no módulo pagamentos', '{"type": "transfer_payment", "fields": ["tipo_pagamento", "valor", "referencia_transferencia"]}', auth.uid()),

        ('Transferências to Metas Integration', 'transferencias', 'metas', 'create', 'Quando transferências impactam metas financeiras, automaticamente atualiza progresso das metas', '{"type": "transfer_goal", "fields": ["meta_financeira", "impacto_valor", "progresso"]}', auth.uid())

        ON CONFLICT (user_id, rule_name) DO NOTHING;

        -- Confirmar inserção
        RAISE NOTICE 'Regras de automação inseridas com sucesso para o usuário: %', auth.uid();
        
    ELSE
        RAISE NOTICE 'Usuário não autenticado. Execute este script após fazer login.';
    END IF;
END $$;

-- Verificação final
SELECT 
    'Regras de Automação Configuradas!' as status,
    COUNT(*) as total_regras_ativas
FROM automation_rules 
WHERE is_active = true;
