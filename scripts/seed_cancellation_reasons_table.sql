INSERT INTO cancellation_reasons (reason, description)
VALUES
  ('Custo elevado', 'O preço da assinatura é muito alto.'),
  ('Falta de uso', 'Não estou usando o serviço o suficiente.'),
  ('Recursos ausentes', 'Faltam funcionalidades que eu preciso.'),
  ('Problemas técnicos', 'Encontrei muitos bugs ou problemas de desempenho.'),
  ('Mudei de ideia', 'Simplesmente decidi não continuar com o serviço.'),
  ('Outro', 'Outro motivo não listado.')
ON CONFLICT (reason) DO NOTHING;
