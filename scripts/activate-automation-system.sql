-- ========================================================
-- ATIVAÇÃO COMPLETA DO SISTEMA DE AUTOMAÇÃO
-- Executa todos os scripts necessários na ordem correta
-- ========================================================

-- 1. CRIAR TABELAS DE AUTOMAÇÃO
-- Create automation system tables
-- This script sets up the database schema for the automation system

-- Table to store automation rules configuration
CREATE TABLE IF NOT EXISTS automation_rules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rule_name VARCHAR(255) NOT NULL,
  source_module VARCHAR(50) NOT NULL, -- 'caixa', 'estoque', 'clientes', etc.
  target_module VARCHAR(50) NOT NULL,
  trigger_action VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete'
  rule_description TEXT,
  rule_config JSONB NOT NULL, -- Configuration for the specific rule
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store automation execution logs
CREATE TABLE IF NOT EXISTS automation_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rule_id UUID REFERENCES automation_rules(id) ON DELETE CASCADE,
  source_record_id UUID NOT NULL,
  target_record_id UUID,
  execution_status VARCHAR(20) NOT NULL, -- 'success', 'failed', 'pending'
  execution_data JSONB, -- Data used in the automation
  error_message TEXT,
  executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store global automation settings
CREATE TABLE IF NOT EXISTS automation_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  setting_key VARCHAR(100) NOT NULL,
  setting_value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, setting_key)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_automation_rules_user_id ON automation_rules(user_id);
CREATE INDEX IF NOT EXISTS idx_automation_rules_source_module ON automation_rules(source_module);
CREATE INDEX IF NOT EXISTS idx_automation_rules_active ON automation_rules(is_active);

CREATE INDEX IF NOT EXISTS idx_automation_logs_user_id ON automation_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_automation_logs_rule_id ON automation_logs(rule_id);
CREATE INDEX IF NOT EXISTS idx_automation_logs_status ON automation_logs(execution_status);
CREATE INDEX IF NOT EXISTS idx_automation_logs_executed_at ON automation_logs(executed_at);

CREATE INDEX IF NOT EXISTS idx_automation_settings_user_id ON automation_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_automation_settings_key ON automation_settings(setting_key);

-- Enable RLS (Row Level Security)
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage their own automation rules" ON automation_rules
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own automation logs" ON automation_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert automation logs" ON automation_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can manage their own automation settings" ON automation_settings
  FOR ALL USING (auth.uid() = user_id);

-- 2. CRIAR TABELA DE RELATÓRIOS AGENDADOS
-- Criar tabela para relatórios agendados
CREATE TABLE IF NOT EXISTS scheduled_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    filters JSONB DEFAULT '{}',
    format TEXT CHECK (format IN ('excel', 'pdf')) DEFAULT 'excel',
    frequency TEXT CHECK (frequency IN ('daily', 'weekly', 'monthly')) DEFAULT 'weekly',
    next_run TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_scheduled_reports_user_id ON scheduled_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_reports_next_run ON scheduled_reports(next_run);
CREATE INDEX IF NOT EXISTS idx_scheduled_reports_is_active ON scheduled_reports(is_active);
CREATE INDEX IF NOT EXISTS idx_scheduled_reports_frequency ON scheduled_reports(frequency);

-- Habilitar RLS
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;

-- Política RLS para scheduled_reports
CREATE POLICY "Users can manage their own scheduled reports" ON scheduled_reports
    FOR ALL USING (auth.uid() = user_id);

-- 3. VERIFICAÇÃO FINAL E CONFIRMAÇÃO
SELECT 
    'Sistema de Automação Ativado com Sucesso!' as status,
    NOW() as timestamp_ativacao,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_name IN ('automation_rules', 'automation_logs', 'automation_settings', 'scheduled_reports')) as tabelas_criadas;
