// React hook for audit system integration
"use client"

import { useState, useEffect, useCallback } from "react"
import {
  automationAuditSystem,
  type AuditLog,
  type RollbackOperation,
  type AutomationAlert,
} from "@/lib/automation-audit-system"
import { useToast } from "@/hooks/use-toast"

export function useAuditSystem() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [rollbacks, setRollbacks] = useState<RollbackOperation[]>([])
  const [alerts, setAlerts] = useState<AutomationAlert[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Load audit data
  const loadAuditData = useCallback(
    async (filters?: any) => {
      try {
        setLoading(true)
        const [auditData, rollbackData, alertData] = await Promise.all([
          automationAuditSystem.getAuditLogs(filters),
          automationAuditSystem.getRollbackOperations(),
          automationAuditSystem.getAlerts("active"),
        ])

        setAuditLogs(auditData)
        setRollbacks(rollbackData)
        setAlerts(alertData)
      } catch (error) {
        console.error("[v0] Failed to load audit data:", error)
        toast({
          title: "Erro ao Carregar Dados",
          description: "Não foi possível carregar os dados de auditoria.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    },
    [toast],
  )

  // Execute rollback
  const executeRollback = useCallback(
    async (auditLogId: string, reason: string) => {
      try {
        setLoading(true)
        await automationAuditSystem.executeRollback(auditLogId, reason)

        toast({
          title: "Rollback Executado",
          description: "A operação foi revertida com sucesso.",
        })

        // Reload data
        await loadAuditData()
      } catch (error) {
        console.error("[v0] Rollback failed:", error)
        toast({
          title: "Erro no Rollback",
          description: "Não foi possível reverter a operação.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    },
    [toast, loadAuditData],
  )

  // Acknowledge alert
  const acknowledgeAlert = useCallback(
    async (alertId: string) => {
      try {
        await automationAuditSystem.acknowledgeAlert(alertId)

        toast({
          title: "Alerta Reconhecido",
          description: "O alerta foi marcado como reconhecido.",
        })

        // Reload alerts
        const alertData = await automationAuditSystem.getAlerts("active")
        setAlerts(alertData)
      } catch (error) {
        console.error("[v0] Failed to acknowledge alert:", error)
        toast({
          title: "Erro",
          description: "Não foi possível reconhecer o alerta.",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  // Resolve alert
  const resolveAlert = useCallback(
    async (alertId: string) => {
      try {
        await automationAuditSystem.resolveAlert(alertId)

        toast({
          title: "Alerta Resolvido",
          description: "O alerta foi marcado como resolvido.",
        })

        // Reload alerts
        const alertData = await automationAuditSystem.getAlerts("active")
        setAlerts(alertData)
      } catch (error) {
        console.error("[v0] Failed to resolve alert:", error)
        toast({
          title: "Erro",
          description: "Não foi possível resolver o alerta.",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  // Generate audit report
  const generateReport = useCallback(
    async (dateFrom: string, dateTo: string) => {
      try {
        setLoading(true)
        const report = await automationAuditSystem.generateAuditReport(dateFrom, dateTo)

        toast({
          title: "Relatório Gerado",
          description: "O relatório de auditoria foi gerado com sucesso.",
        })

        return report
      } catch (error) {
        console.error("[v0] Failed to generate report:", error)
        toast({
          title: "Erro no Relatório",
          description: "Não foi possível gerar o relatório de auditoria.",
          variant: "destructive",
        })
        return null
      } finally {
        setLoading(false)
      }
    },
    [toast],
  )

  // Load data on mount
  useEffect(() => {
    loadAuditData()
  }, [loadAuditData])

  return {
    auditLogs,
    rollbacks,
    alerts,
    loading,
    loadAuditData,
    executeRollback,
    acknowledgeAlert,
    resolveAlert,
    generateReport,
  }
}
