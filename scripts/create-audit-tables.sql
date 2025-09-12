-- Create comprehensive audit system tables
-- This script sets up the audit infrastructure for the automation system

-- Table to store detailed audit logs for all automation operations
CREATE TABLE IF NOT EXISTS automation_audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  automation_log_id UUID REFERENCES automation_logs(id) ON DELETE CASCADE,
  operation_type VARCHAR(50) NOT NULL, -- 'create', 'update', 'delete', 'rollback'
  source_table VARCHAR(100) NOT NULL,
  source_record_id UUID NOT NULL,
  target_table VARCHAR(100),
  target_record_id UUID,
  old_values JSONB, -- Previous state before automation
  new_values JSONB, -- New state after automation
  rollback_data JSONB, -- Data needed for rollback
  execution_context JSONB, -- Additional context (IP, user agent, etc.)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store rollback operations and their status
CREATE TABLE IF NOT EXISTS automation_rollbacks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  audit_log_id UUID REFERENCES automation_audit_logs(id) ON DELETE CASCADE,
  rollback_reason TEXT NOT NULL,
  rollback_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'partial'
  rollback_steps JSONB, -- Steps taken during rollback
  rollback_errors JSONB, -- Any errors encountered during rollback
  initiated_by UUID REFERENCES auth.users(id),
  initiated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Table to store system health metrics and monitoring data
CREATE TABLE IF NOT EXISTS automation_monitoring (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_name VARCHAR(100) NOT NULL,
  metric_value NUMERIC NOT NULL,
  metric_unit VARCHAR(20), -- 'count', 'percentage', 'milliseconds', etc.
  metric_tags JSONB, -- Additional metadata for the metric
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store automation alerts and notifications
CREATE TABLE IF NOT EXISTS automation_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  alert_type VARCHAR(50) NOT NULL, -- 'error_rate_high', 'rule_failing', 'performance_degraded'
  severity VARCHAR(20) NOT NULL, -- 'low', 'medium', 'high', 'critical'
  title VARCHAR(255) NOT NULL,
  description TEXT,
  alert_data JSONB, -- Specific data related to the alert
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'acknowledged', 'resolved'
  acknowledged_by UUID REFERENCES auth.users(id),
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store automation performance metrics
CREATE TABLE IF NOT EXISTS automation_performance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  rule_id UUID REFERENCES automation_rules(id) ON DELETE CASCADE,
  execution_time_ms INTEGER NOT NULL,
  memory_usage_mb NUMERIC,
  cpu_usage_percent NUMERIC,
  success_rate NUMERIC, -- Percentage of successful executions
  error_count INTEGER DEFAULT 0,
  execution_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON automation_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_operation_type ON automation_audit_logs(operation_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_source_table ON automation_audit_logs(source_table);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON automation_audit_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_rollbacks_user_id ON automation_rollbacks(user_id);
CREATE INDEX IF NOT EXISTS idx_rollbacks_status ON automation_rollbacks(rollback_status);
CREATE INDEX IF NOT EXISTS idx_rollbacks_initiated_at ON automation_rollbacks(initiated_at);

CREATE INDEX IF NOT EXISTS idx_monitoring_metric_name ON automation_monitoring(metric_name);
CREATE INDEX IF NOT EXISTS idx_monitoring_recorded_at ON automation_monitoring(recorded_at);

CREATE INDEX IF NOT EXISTS idx_alerts_alert_type ON automation_alerts(alert_type);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON automation_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON automation_alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON automation_alerts(created_at);

CREATE INDEX IF NOT EXISTS idx_performance_rule_id ON automation_performance(rule_id);
CREATE INDEX IF NOT EXISTS idx_performance_execution_date ON automation_performance(execution_date);

-- Enable RLS (Row Level Security)
ALTER TABLE automation_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rollbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_performance ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own audit logs" ON automation_audit_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert audit logs" ON automation_audit_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can manage their own rollbacks" ON automation_rollbacks
  FOR ALL USING (auth.uid() = user_id OR auth.uid() = initiated_by);

CREATE POLICY "Users can view monitoring data" ON automation_monitoring
  FOR SELECT USING (true);

CREATE POLICY "System can insert monitoring data" ON automation_monitoring
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view alerts" ON automation_alerts
  FOR SELECT USING (true);

CREATE POLICY "System can manage alerts" ON automation_alerts
  FOR ALL WITH CHECK (true);

CREATE POLICY "Users can view performance data" ON automation_performance
  FOR SELECT USING (true);

CREATE POLICY "System can insert performance data" ON automation_performance
  FOR INSERT WITH CHECK (true);
