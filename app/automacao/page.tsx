"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/auth-guard"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"
import { useAutomation } from "@/hooks/use-automation"
import {
  Settings,
  Zap,
  Activity,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Package,
  Users,
  Building2,
  CreditCard,
  ArrowUpDown,
  Target,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { format } from "date-fns"

interface AutomationRule {
  id: string
  rule_name: string
  source_module: string
  target_module: string
  trigger_action: string
  rule_description: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface AutomationLog {
  id: string
  rule_id: string
  source_record_id: string
  target_record_id?: string
  execution_status: "success" | "failed" | "pending" | "retrying"
  execution_data?: any
  error_message?: string
  retry_count: number
  executed_at: string
  automation_rules?: {
    rule_name: string
    source_module: string
    target_module: string
  }
}

export default function AutomacaoPage() {
  const [rules, setRules] = useState<AutomationRule[]>([])
  const [logs, setLogs] = useState<AutomationLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterModule, setFilterModule] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const { toast } = useToast()
  const { getAutomationLogs } = useAutomation()
  const supabase = createClient()

  // Module configuration
  const moduleConfig = {
    caixa: { icon: TrendingUp, name: "Caixa", color: "from-emerald-500 to-teal-600" },
    estoque: { icon: Package, name: "Estoque", color: "from-blue-500 to-indigo-600" },
    clientes: { icon: Users, name: "Clientes", color: "from-purple-500 to-pink-600" },
    fornecedores: { icon: Building2, name: "Fornecedores", color: "from-orange-500 to-red-600" },
    pagamentos: { icon: CreditCard, name: "Pagamentos", color: "from-teal-500 to-cyan-600" },
    transferencias: { icon: ArrowUpDown, name: "Transferências", color: "from-indigo-500 to-purple-600" },
    metas: { icon: Target, name: "Metas", color: "from-green-500 to-emerald-600" },
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)

      // Load automation rules
      const { data: rulesData, error: rulesError } = await supabase
        .from("automation_rules")
        .select("*")
        .order("created_at", { ascending: false })

      if (rulesError) throw rulesError

      // Load automation logs
      const logsData = await getAutomationLogs(100)

      setRules(rulesData || [])
      setLogs(logsData)
    } catch (error) {
      console.error("[v0] Error loading automation data:", error)
      toast({
        title: "Erro ao Carregar",
        description: "Não foi possível carregar os dados de automação.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const toggleRule = async (ruleId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from("automation_rules")
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq("id", ruleId)

      if (error) throw error

      setRules((prev) => prev.map((rule) => (rule.id === ruleId ? { ...rule, is_active: isActive } : rule)))

      toast({
        title: isActive ? "Regra Ativada" : "Regra Desativada",
        description: `A regra de automação foi ${isActive ? "ativada" : "desativada"} com sucesso.`,
      })
    } catch (error) {
      console.error("[v0] Error toggling rule:", error)
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status da regra.",
        variant: "destructive",
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "failed":
        return <XCircle className="w-4 h-4 text-red-600" />
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-600" />
      case "retrying":
        return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800 border-green-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "retrying":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getModuleIcon = (module: string) => {
    const config = moduleConfig[module as keyof typeof moduleConfig]
    if (!config) return <Settings className="w-4 h-4" />
    const Icon = config.icon
    return <Icon className="w-4 h-4" />
  }

  const getModuleName = (module: string) => {
    return moduleConfig[module as keyof typeof moduleConfig]?.name || module
  }

  const filteredRules = rules.filter((rule) => {
    const matchesSearch =
      rule.rule_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.source_module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.target_module.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesModule =
      filterModule === "all" || rule.source_module === filterModule || rule.target_module === filterModule

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && rule.is_active) ||
      (filterStatus === "inactive" && !rule.is_active)

    return matchesSearch && matchesModule && matchesStatus
  })

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.automation_rules?.rule_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.automation_rules?.source_module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.automation_rules?.target_module.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || log.execution_status === filterStatus

    return matchesSearch && matchesStatus
  })

  // Statistics
  const stats = {
    totalRules: rules.length,
    activeRules: rules.filter((r) => r.is_active).length,
    totalExecutions: logs.length,
    successRate:
      logs.length > 0 ? (logs.filter((l) => l.execution_status === "success").length / logs.length) * 100 : 0,
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Sistema de Automação" />
        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar />
          </div>
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Sistema de Automação</h1>
                  <p className="text-gray-600">Gerencie regras de automação e monitore execuções</p>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total de Regras</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalRules}</p>
                      </div>
                      <Settings className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Regras Ativas</p>
                        <p className="text-2xl font-bold text-green-600">{stats.activeRules}</p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Execuções</p>
                        <p className="text-2xl font-bold text-blue-600">{stats.totalExecutions}</p>
                      </div>
                      <Activity className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Taxa de Sucesso</p>
                        <p className="text-2xl font-bold text-emerald-600">{stats.successRate.toFixed(1)}%</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-emerald-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Main Content */}
            <Tabs defaultValue="rules" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                <TabsTrigger value="rules" className="flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Regras de Automação
                </TabsTrigger>
                <TabsTrigger value="logs" className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Logs de Execução
                </TabsTrigger>
              </TabsList>

              {/* Search and Filters */}
              <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                          placeholder="Buscar regras ou logs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={filterModule}
                        onChange={(e) => setFilterModule(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value="all">Todos os Módulos</option>
                        {Object.entries(moduleConfig).map(([key, config]) => (
                          <option key={key} value={key}>
                            {config.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value="all">Todos os Status</option>
                        <option value="active">Ativo</option>
                        <option value="inactive">Inativo</option>
                        <option value="success">Sucesso</option>
                        <option value="failed">Falha</option>
                        <option value="pending">Pendente</option>
                      </select>
                      <Button onClick={loadData} variant="outline" size="sm">
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Rules Tab */}
              <TabsContent value="rules" className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredRules.map((rule) => (
                      <Card
                        key={rule.id}
                        className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300"
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">{rule.rule_name}</h3>
                                <Badge
                                  className={
                                    rule.is_active
                                      ? "bg-green-100 text-green-800 border-green-200"
                                      : "bg-gray-100 text-gray-800 border-gray-200"
                                  }
                                >
                                  {rule.is_active ? "Ativo" : "Inativo"}
                                </Badge>
                              </div>
                              <p className="text-gray-600 mb-3">{rule.rule_description}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  {getModuleIcon(rule.source_module)}
                                  <span>{getModuleName(rule.source_module)}</span>
                                </div>
                                <span>→</span>
                                <div className="flex items-center gap-1">
                                  {getModuleIcon(rule.target_module)}
                                  <span>{getModuleName(rule.target_module)}</span>
                                </div>
                                <span>•</span>
                                <span>{rule.trigger_action}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Switch
                                checked={rule.is_active}
                                onCheckedChange={(checked) => toggleRule(rule.id, checked)}
                                className="data-[state=checked]:bg-blue-500"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Logs Tab */}
              <TabsContent value="logs" className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
                ) : (
                  <Card className="shadow-lg border border-gray-200 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        Histórico de Execuções
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[600px]">
                        <div className="space-y-3">
                          {filteredLogs.map((log) => (
                            <div
                              key={log.id}
                              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                  <Badge
                                    className={`${getStatusColor(log.execution_status)} flex items-center gap-1 text-xs font-medium border`}
                                  >
                                    {getStatusIcon(log.execution_status)}
                                    {log.execution_status.charAt(0).toUpperCase() + log.execution_status.slice(1)}
                                  </Badge>
                                  <span className="font-medium text-gray-900">{log.automation_rules?.rule_name}</span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  <div className="flex items-center gap-1">
                                    {getModuleIcon(log.automation_rules?.source_module || "")}
                                    <span>{getModuleName(log.automation_rules?.source_module || "")}</span>
                                  </div>
                                  <span>→</span>
                                  <div className="flex items-center gap-1">
                                    {getModuleIcon(log.automation_rules?.target_module || "")}
                                    <span>{getModuleName(log.automation_rules?.target_module || "")}</span>
                                  </div>
                                  {log.retry_count > 0 && (
                                    <>
                                      <span>•</span>
                                      <span>{log.retry_count} tentativas</span>
                                    </>
                                  )}
                                </div>
                                {log.error_message && <p className="text-sm text-red-600 mt-1">{log.error_message}</p>}
                              </div>
                              <div className="text-sm text-gray-500">
                                {format(new Date(log.executed_at), "dd/MM/yyyy HH:mm")}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </main>
        </div>
        <div className="lg:hidden">
          <BottomNav />
        </div>
      </div>
    </ProtectedRoute>
  )
}
