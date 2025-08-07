INSERT INTO plans (name, description, price, duration_days, features)
VALUES
  ('Plano Básico', 'Acesso a funcionalidades essenciais.', 1000.00, 30, '{"users": 1, "storage": "1GB", "support": "email"}'),
  ('Plano Padrão', 'Funcionalidades completas para pequenas empresas.', 2500.00, 30, '{"users": 5, "storage": "10GB", "support": "chat"}'),
  ('Plano Premium', 'Todas as funcionalidades e suporte prioritário.', 5000.00, 30, '{"users": 20, "storage": "100GB", "support": "phone"}')
ON CONFLICT (name) DO NOTHING;
