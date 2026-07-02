// Comprehensive audit system for automation operations
import { createClient } from "@/lib/supabase/client"

export interface AuditLog {
  id?: string
  user_id?: string
  automation_log_id?: string
  operation_type: "create" | "update" | "delete" | "rollback"
  source_table: string
  source_record_id: string
  target_table?: string
  target_record_id?: string
  old_values?: any
  new_values?: any
  rollback_data?: any
  execution_context?: any
  created_at?: string
}

export interface RollbackOperation {
  id?: string
  user_id?: string
  audit_log_id: string
  rollback_reason: string
  rollback_status: "pending" | "completed" | "failed" | "partial"
  rollback_steps?: any[]
  rollback_errors?: any[]
  initiated_by?: string
  initiated_at?: string
  completed_at?: string
}

export interface MonitoringMetric {
  id?: string
  metric_name: string
  metric_value: number
  metric_unit?: string
  metric_tags?: any
  recorded_at?: string
}

export interface AutomationAlert {
  id?: string
  alert_type: string
  severity: "low" | "medium" | "high" | "critical"
  title: string
  description?: string
  alert_data?: any
  status: "active" | "acknowledged" | "resolved"
  acknowledged_by?: string
  acknowledged_at?: string
  resolved_at?: string
  created_at?: string
}

export class AutomationAuditSystem {
  private supabase = createClient()

  // Create comprehensive audit log entry
  async createAuditLog(auditData: AuditLog): Promise<string> {
    console.log("[v0] Creating audit log:", auditData.operation_type, auditData.source_table)

    const { data, error } = await this.supabase
      .from("automation_audit_logs")
      .insert({
        ...auditData,
        execution_context: {
          ...auditData.execution_context,
          timestamp: new Date().toISOString(),
          user_agent: typeof window !== "undefined" ? window.navigator.userAgent : "server",
        },
      })
      .select("id")
      .single()

    if (error) {
      console.error("[v0] Failed to create audit log:", error)
      throw error
    }

    return data.id
  }

  // Create audit log for automation operation with before/after state
  async auditAutomationOperation(
    operationType: AuditLog["operation_type"],
    sourceTable: string,
    sourceRecordId: string,
    targetTable?: string,
    targetRecordId?: string,
    oldValues?: any,
    newValues?: any,
    automationLogId?: string,
  ): Promise<string> {
    // Prepare rollback data
    const rollbackData = this.prepareRollbackData(operationType, sourceTable, targetTable, oldValues, newValues)

    const auditLog: AuditLog = {
      automation_log_id: automationLogId,
      operation_type: operationType,
      source_table: sourceTable,
      source_record_id: sourceRecordId,
      target_table: targetTable,
      target_record_id: targetRecordId,
      old_values: oldValues,
      new_values: newValues,
      rollback_data: rollbackData,
      execution_context: {
        operation_timestamp: new Date().toISOString(),
        source_module: this.extractModuleFromTable(sourceTable),
        target_module: targetTable ? this.extractModuleFromTable(targetTable) : undefined,
      },
    }

    return await this.createAuditLog(auditLog)
  }

  // Prepare rollback data based on operation type
  private prepareRollbackData(
    operationType: string,
    sourceTable: string,
    targetTable?: string,
    oldValues?: any,
    newValues?: any,
  ): any {
    switch (operationType) {
      case "create":
        return {
          action: "delete",
          table: targetTable || sourceTable,
          record_id: newValues?.id,
          conditions: { id: newValues?.id },
        }

      case "update":
        return {
          action: "update",
          table: targetTable || sourceTable,
          record_id: newValues?.id || oldValues?.id,
          restore_values: oldValues,
          conditions: { id: newValues?.id || oldValues?.id },
        }

      case "delete":
        return {
          action: "create",
          table: sourceTable,
          restore_values: oldValues,
        }

      default:
        return null
    }
  }

  // Extract module name from table name
  private extractModuleFromTable(tableName: string): string {
    if (tableName.includes("caixa")) return "caixa"
    if (tableName.includes("estoque")) return "estoque"
    if (tableName.includes("cliente")) return "clientes"
    if (tableName.includes("fornecedor")) return "fornecedores"
    if (tableName.includes("pagamento")) return "pagamentos"
    if (tableName.includes("transferencia")) return "transferencias"
    if (tableName.includes("meta")) return "metas"
    return "unknown"
  }

  // Execute rollback operation
  async executeRollback(auditLogId: string, reason: string, initiatedBy?: string): Promise<RollbackOperation> {
    console.log("[v0] Executing rollback for audit log:", auditLogId)

    // Get audit log details
    const { data: auditLog, error: auditError } = await this.supabase
      .from("automation_audit_logs")
      .select("*")
      .eq("id", auditLogId)
      .single()

    if (auditError || !auditLog) {
      throw new Error(`Audit log not found: ${auditLogId}`)
    }

    // Create rollback record
    const rollbackOperation: RollbackOperation = {
      audit_log_id: auditLogId,
      rollback_reason: reason,
      rollback_status: "pending",
      initiated_by: initiatedBy,
      rollback_steps: [],
      rollback_errors: [],
    }

    const { data: rollback, error: rollbackError } = await this.supabase
      .from("automation_rollbacks")
      .insert(rollbackOperation)
      .select("*")
      .single()

    if (rollbackError) {
      throw new Error(`Failed to create rollback record: ${rollbackError.message}`)
    }

    try {
      // Execute the actual rollback based on rollback_data
      const rollbackData = auditLog.rollback_data
      if (!rollbackData) {
        throw new Error("No rollback data available for this operation")
      }

      const rollbackSteps = []
      let rollbackSuccess = true

      switch (rollbackData.action) {
        case "delete":
          try {
            const { error: deleteError } = await this.supabase
              .from(rollbackData.table)
              .delete()
              .match(rollbackData.conditions)

            if (deleteError) throw deleteError
            rollbackSteps.push({
              action: "delete",
              table: rollbackData.table,
              conditions: rollbackData.conditions,
              status: "success",
            })
          } catch (error) {
            rollbackSuccess = false
            rollbackSteps.push({
              action: "delete",
              table: rollbackData.table,
              conditions: rollbackData.conditions,
              status: "failed",
              error: error.message,
            })
          }
          break

        case "update":
          try {
            const { error: updateError } = await this.supabase
              .from(rollbackData.table)
              .update(rollbackData.restore_values)
              .match(rollbackData.conditions)

            if (updateError) throw updateError
            rollbackSteps.push({
              action: "update",
              table: rollbackData.table,
              values: rollbackData.restore_values,
              conditions: rollbackData.conditions,
              status: "success",
            })
          } catch (error) {
            rollbackSuccess = false
            rollbackSteps.push({
              action: "update",
              table: rollbackData.table,
              values: rollbackData.restore_values,
              conditions: rollbackData.conditions,
              status: "failed",
              error: error.message,
            })
          }
          break

        case "create":
          try {
            const { error: createError } = await this.supabase
              .from(rollbackData.table)
              .insert(rollbackData.restore_values)

            if (createError) throw createError
            rollbackSteps.push({
              action: "create",
              table: rollbackData.table,
              values: rollbackData.restore_values,
              status: "success",
            })
          } catch (error) {
            rollbackSuccess = false
            rollbackSteps.push({
              action: "create",
              table: rollbackData.table,
              values: rollbackData.restore_values,
              status: "failed",
              error: error.message,
            })
          }
          break

        default:
          throw new Error(`Unknown rollback action: ${rollbackData.action}`)
      }

      // Update rollback record with results
      const finalStatus = rollbackSuccess ? "completed" : rollbackSteps.length > 0 ? "partial" : "failed"

      const { error: updateError } = await this.supabase
        .from("automation_rollbacks")
        .update({
          rollback_status: finalStatus,
          rollback_steps: rollbackSteps,
          rollback_errors: rollbackSteps.filter((step) => step.status === "failed"),
          completed_at: new Date().toISOString(),
        })
        .eq("id", rollback.id)

      if (updateError) {
        console.error("[v0] Failed to update rollback record:", updateError)
      }

      // Create audit log for the rollback operation itself
      await this.auditAutomationOperation(
        "rollback",
        "automation_rollbacks",
        rollback.id,
        auditLog.target_table,
        auditLog.target_record_id,
        auditLog.new_values,
        auditLog.old_values,
      )

      return { ...rollback, rollback_status: finalStatus, rollback_steps: rollbackSteps }
    } catch (error) {
      // Update rollback record with failure
      await this.supabase
        .from("automation_rollbacks")
        .update({
          rollback_status: "failed",
          rollback_errors: [{ error: error.message, timestamp: new Date().toISOString() }],
          completed_at: new Date().toISOString(),
        })
        .eq("id", rollback.id)

      throw error
    }
  }

  // Record monitoring metric
  async recordMetric(metricName: string, value: number, unit?: string, tags?: any): Promise<void> {
    const metric: MonitoringMetric = {
      metric_name: metricName,
      metric_value: value,
      metric_unit: unit,
      metric_tags: tags,
    }

    const { error } = await this.supabase.from("automation_monitoring").insert(metric)

    if (error) {
      console.error("[v0] Failed to record metric:", error)
    }
  }

  // Create alert
  async createAlert(
    alertType: string,
    severity: AutomationAlert["severity"],
    title: string,
    description?: string,
    alertData?: any,
  ): Promise<string> {
    const alert: AutomationAlert = {
      alert_type: alertType,
      severity,
      title,
      description,
      alert_data: alertData,
      status: "active",
    }

    const { data, error } = await this.supabase.from("automation_alerts").insert(alert).select("id").single()

    if (error) {
      console.error("[v0] Failed to create alert:", error)
      throw error
    }

    return data.id
  }

  // Get audit logs with filtering
  async getAuditLogs(filters?: {
    operationType?: string
    sourceTable?: string
    dateFrom?: string
    dateTo?: string
    limit?: number
  }): Promise<AuditLog[]> {
    let query = this.supabase
      .from("automation_audit_logs")
      .select(`
        *,
        automation_logs (
          rule_id,
          execution_status,
          automation_rules (rule_name, source_module, target_module)
        )
      `)
      .order("created_at", { ascending: false })

    if (filters?.operationType) {
      query = query.eq("operation_type", filters.operationType)
    }

    if (filters?.sourceTable) {
      query = query.eq("source_table", filters.sourceTable)
    }

    if (filters?.dateFrom) {
      query = query.gte("created_at", filters.dateFrom)
    }

    if (filters?.dateTo) {
      query = query.lte("created_at", filters.dateTo)
    }

    if (filters?.limit) {
      query = query.limit(filters.limit)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Failed to fetch audit logs:", error)
      return []
    }

    return data || []
  }

  // Get rollback operations
  async getRollbackOperations(status?: string): Promise<RollbackOperation[]> {
    let query = this.supabase
      .from("automation_rollbacks")
      .select(`
        *,
        automation_audit_logs (
          operation_type,
          source_table,
          target_table,
          automation_logs (
            automation_rules (rule_name, source_module, target_module)
          )
        )
      `)
      .order("initiated_at", { ascending: false })

    if (status) {
      query = query.eq("rollback_status", status)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Failed to fetch rollback operations:", error)
      return []
    }

    return data || []
  }

  // Get monitoring metrics
  async getMetrics(metricName?: string, timeframe = "24h"): Promise<MonitoringMetric[]> {
    const timeframeSql =
      timeframe === "1h"
        ? new Date(Date.now() - 60 * 60 * 1000).toISOString()
        : timeframe === "24h"
          ? new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
          : timeframe === "7d"
            ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

    let query = this.supabase
      .from("automation_monitoring")
      .select("*")
      .gte("recorded_at", timeframeSql)
      .order("recorded_at", { ascending: false })

    if (metricName) {
      query = query.eq("metric_name", metricName)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Failed to fetch metrics:", error)
      return []
    }

    return data || []
  }

  // Get active alerts
  async getAlerts(status?: string): Promise<AutomationAlert[]> {
    let query = this.supabase.from("automation_alerts").select("*").order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Failed to fetch alerts:", error)
      return []
    }

    return data || []
  }

  // Acknowledge alert
  async acknowledgeAlert(alertId: string, acknowledgedBy?: string): Promise<void> {
    const { error } = await this.supabase
      .from("automation_alerts")
      .update({
        status: "acknowledged",
        acknowledged_by: acknowledgedBy,
        acknowledged_at: new Date().toISOString(),
      })
      .eq("id", alertId)

    if (error) {
      console.error("[v0] Failed to acknowledge alert:", error)
      throw error
    }
  }

  // Resolve alert
  async resolveAlert(alertId: string): Promise<void> {
    const { error } = await this.supabase
      .from("automation_alerts")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
      })
      .eq("id", alertId)

    if (error) {
      console.error("[v0] Failed to resolve alert:", error)
      throw error
    }
  }

  // Generate audit report
  async generateAuditReport(
    dateFrom: string,
    dateTo: string,
  ): Promise<{
    summary: any
    auditLogs: AuditLog[]
    rollbacks: RollbackOperation[]
    alerts: AutomationAlert[]
    metrics: any
  }> {
    const [auditLogs, rollbacks, alerts, metrics] = await Promise.all([
      this.getAuditLogs({ dateFrom, dateTo }),
      this.getRollbackOperations(),
      this.getAlerts(),
      this.getMetrics(undefined, "30d"),
    ])

    const summary = {
      totalOperations: auditLogs.length,
      operationsByType: auditLogs.reduce(
        (acc, log) => {
          acc[log.operation_type] = (acc[log.operation_type] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      ),
      totalRollbacks: rollbacks.length,
      rollbacksByStatus: rollbacks.reduce(
        (acc, rollback) => {
          acc[rollback.rollback_status] = (acc[rollback.rollback_status] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      ),
      totalAlerts: alerts.length,
      alertsBySeverity: alerts.reduce(
        (acc, alert) => {
          acc[alert.severity] = (acc[alert.severity] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      ),
      period: { from: dateFrom, to: dateTo },
      generatedAt: new Date().toISOString(),
    }

    return {
      summary,
      auditLogs,
      rollbacks,
      alerts,
      metrics,
    }
  }
}

export const automationAuditSystem = new AutomationAuditSystem()
