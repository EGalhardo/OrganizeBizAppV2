"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AutomationStatus {
  isHealthy: boolean
  activeRules: number
  totalRules: number
  lastExecution: string | null
  errorCount: number
}

export function AutomationStatusIndicator() {
  const [status, setStatus] = useState<AutomationStatus>({
    isHealthy: true,
    activeRules: 0,
    totalRules: 22,
    lastExecution: null,
    errorCount: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    checkAutomationStatus()
    const interval = setInterval(checkAutomationStatus, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const checkAutomationStatus = async () => {
    try {
      // Check active rules
      const { data: rules } = await supabase.from("automation_rules").select("*").eq("is_active", true)

      // Check recent errors
      const { data: recentErrors } = await supabase
        .from("automation_logs")
        .select("*")
        .eq("execution_status", "error")
        .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())

      // Check last execution
      const { data: lastExecution } = await supabase
        .from("automation_logs")
        .select("created_at")
        .order("created_at", { ascending: false })
        .limit(1)

      setStatus({
        isHealthy: (recentErrors?.length || 0) < 5, // Healthy if less than 5 errors in 24h
        activeRules: rules?.length || 0,
        totalRules: 22,
        lastExecution: lastExecution?.[0]?.created_at || null,
        errorCount: recentErrors?.length || 0,
      })
    } catch (error) {
      console.error("[v0] Error checking automation status:", error)
      setStatus((prev) => ({ ...prev, isHealthy: false }))
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = () => {
    if (isLoading) return <RefreshCw className="h-3 w-3 animate-spin" />
    if (status.isHealthy) return <CheckCircle className="h-3 w-3" />
    if (status.errorCount > 0) return <AlertCircle className="h-3 w-3" />
    return <XCircle className="h-3 w-3" />
  }

  const getStatusColor = () => {
    if (isLoading) return "secondary"
    if (status.isHealthy) return "default"
    if (status.errorCount > 0) return "destructive"
    return "destructive"
  }

  const getStatusText = () => {
    if (isLoading) return "Verificando..."
    if (status.isHealthy) return "Saudável"
    if (status.errorCount > 0) return `${status.errorCount} Erros`
    return "Inativo"
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={getStatusColor()} className="flex items-center gap-1 cursor-help">
            {getStatusIcon()}
            <span className="text-xs">Automação: {getStatusText()}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1 text-xs">
            <div>
              Regras Ativas: {status.activeRules}/{status.totalRules}
            </div>
            <div>Erros (24h): {status.errorCount}</div>
            {status.lastExecution && <div>Última Execução: {new Date(status.lastExecution).toLocaleString()}</div>}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
