-- Seed data for the plans table
TRUNCATE TABLE plans RESTART IDENTITY CASCADE;

INSERT INTO plans (id, name, description, price_per_month, currency, features, is_popular) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Básico', 'Ideal para começar', 5000.00, 'Kz', ARRAY['Até 50 transações/mês', '1 usuário', 'Relatórios básicos', 'Suporte por email'], FALSE),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Profissional', 'Para pequenas empresas', 10000.00, 'Kz', ARRAY['Transações ilimitadas', 'Até 5 usuários', 'Relatórios avançados', 'Integração bancária', 'Suporte prioritário'], TRUE),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Empresarial', 'Para grandes empresas', 20000.00, 'Kz', ARRAY['Tudo do Profissional', 'Usuários ilimitados', 'IA personalizada', 'API completa', 'Suporte 24/7'], FALSE);
