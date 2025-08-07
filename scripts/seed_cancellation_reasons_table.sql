-- Seed data for the cancellation_reasons table
TRUNCATE TABLE cancellation_reasons RESTART IDENTITY CASCADE;

INSERT INTO cancellation_reasons (reason_text) VALUES
('Preço muito alto'),
('Faltam recursos importantes'),
('Muito complexo de usar'),
('Não preciso mais do serviço'),
('Outro');
