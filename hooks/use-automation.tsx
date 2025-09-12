// React hook for automation integration
"use client"

import { useCallback } from "react"
import { automationEngine } from "@/lib/automation-engine"
import { useToast } from "@/hooks/use-toast"

export function useAutomation() {
  const { toast } = useToast()

  const triggerAutomation = useCallback(
    async (sourceModule: string, triggerAction: string, sourceRecordId: string, sourceData: any) => {
      try {
        console.log("[v0] Triggering automation:", { sourceModule, triggerAction })

        await automationEngine.executeAutomation(sourceModule, triggerAction, sourceRecordId, sourceData)

        console.log("[v0] Automation triggered successfully")
      } catch (error) {
        console.error("[v0] Automation trigger failed:", error)

        toast({
          title: "Erro na Automação",
          description:
            "Falha ao executar regras de automação. Os dados foram salvos, mas algumas integrações podem não ter funcionado.",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  const getAutomationLogs = useCallback(async (limit = 50) => {
    try {
      return await automationEngine.getAutomationLogs(limit)
    } catch (error) {
      console.error("[v0] Error fetching automation logs:", error)
      return []
    }
  }, [])

  return {
    triggerAutomation,
    getAutomationLogs,
  }
}
