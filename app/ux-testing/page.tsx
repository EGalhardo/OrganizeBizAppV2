"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Users,
  Database,
  Shield,
  Smartphone,
  Zap,
  Play,
  Square,
  Download,
  BarChart3,
  Eye,
  Gauge,
} from "lucide-react"
import { executeUXSimulations, runUXTest } from "@/app/actions/ux-simulation-actions"

interface TestResult {
  id: string
  name: string
  status: "pending" | "running" | "passed" | "failed" | "warning"
  duration?: number
  issues?: string[]
  metrics?: Record<string, any>
  score?: number
}

interface TestScenario {
  id: string
  name: string
  description: string
  icon: any
  tests: TestResult[]
}

interface AutomationState {
  isRunning: boolean
  currentTest: number
  totalTests: number
  currentScenario: string
  currentTestName: string
  canCancel: boolean
  startTime?: number
  results: TestResult[]
}

interface ConsolidatedReport {
  totalTests: number
  passed: number
  failed: number
  warnings: number
  totalDuration: number
  successRate: number
  categoryBreakdown: Record<string, { passed: number; failed: number; warnings: number }>
  failedTests: TestResult[]
}

export default function UXTestingPage() {
  const [currentTest, setCurrentTest] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({})
  const [overallProgress, setOverallProgress] = useState(0)
  const [realSimulationResults, setRealSimulationResults] = useState<any>(null)
  const [isRunningRealSimulations, setIsRunningRealSimulations] = useState(false)

  const [automation, setAutomation] = useState<AutomationState>({
    isRunning: false,
    currentTest: 0,
    totalTests: 0,
    currentScenario: "",
    currentTestName: "",
    canCancel: false,
    results: [],
  })

  const [consolidatedReport, setConsolidatedReport] = useState<ConsolidatedReport | null>(null)
  const [showReport, setShowReport] = useState(false)

  const scenarios: TestScenario[] = [
    {
      id: "novos-usuarios",
      name: "Novos Usuários",
      description: "Fluxo completo de registro e primeira experiência",
      icon: Users,
      tests: [
        { id: "registration-flow", name: "Fluxo de Registro", status: "pending" },
        { id: "first-login", name: "Primeiro Login", status: "pending" },
        { id: "onboarding", name: "Onboarding", status: "pending" },
        { id: "first-transaction", name: "Primeira Transação", status: "pending" },
        { id: "form-validation", name: "Validação de Formulários", status: "pending" },
      ],
    },
    {
      id: "uso-intensivo",
      name: "Uso Intensivo",
      description: "Performance com grandes volumes de dados",
      icon: Database,
      tests: [
        { id: "bulk-data-entry", name: "Inserção em Massa (50+ itens)", status: "pending" },
        { id: "pagination-test", name: "Paginação e Filtros", status: "pending" },
        { id: "load-times", name: "Tempos de Carregamento", status: "pending" },
        { id: "memory-usage", name: "Uso de Memória", status: "pending" },
        { id: "system-limits", name: "Limites do Sistema", status: "pending" },
      ],
    },
    {
      id: "cenarios-erro",
      name: "Cenários de Erro",
      description: "Recuperação e tratamento de erros",
      icon: AlertCircle,
      tests: [
        { id: "connection-loss", name: "Perda de Conexão", status: "pending" },
        { id: "auth-failures", name: "Falhas de Autenticação", status: "pending" },
        { id: "corrupted-data", name: "Dados Corrompidos", status: "pending" },
        { id: "server-errors", name: "Erros de Servidor", status: "pending" },
        { id: "timeout-handling", name: "Tratamento de Timeouts", status: "pending" },
      ],
    },
    {
      id: "fluxos-complexos",
      name: "Fluxos Complexos",
      description: "Workflows integrados entre módulos",
      icon: Zap,
      tests: [
        { id: "transaction-to-report", name: "Transação → Relatório", status: "pending" },
        { id: "client-sale-payment", name: "Cliente → Venda → Pagamento", status: "pending" },
        { id: "inventory-flow", name: "Estoque → Venda → Reposição", status: "pending" },
        { id: "goals-tracking", name: "Metas → Acompanhamento", status: "pending" },
        { id: "automation-test", name: "Automação Entre Módulos", status: "pending" },
      ],
    },
    {
      id: "multi-dispositivo",
      name: "Multi-dispositivo",
      description: "Responsividade e acessibilidade",
      icon: Smartphone,
      tests: [
        { id: "mobile-responsive", name: "Responsividade Mobile", status: "pending" },
        { id: "tablet-usability", name: "Usabilidade Tablet", status: "pending" },
        { id: "touch-interactions", name: "Interações Touch", status: "pending" },
        { id: "keyboard-navigation", name: "Navegação por Teclado", status: "pending" },
        { id: "screen-reader", name: "Screen Reader", status: "pending" },
      ],
    },
    {
      id: "casos-extremos",
      name: "Casos Extremos",
      description: "Limites e situações incomuns",
      icon: Clock,
      tests: [
        { id: "thousands-transactions", name: "Milhares de Transações", status: "pending" },
        { id: "special-characters", name: "Caracteres Especiais", status: "pending" },
        { id: "large-uploads", name: "Uploads Grandes", status: "pending" },
        { id: "multiple-tabs", name: "Múltiplas Abas", status: "pending" },
        { id: "long-sessions", name: "Sessões Longas", status: "pending" },
      ],
    },
    {
      id: "seguranca",
      name: "Segurança",
      description: "Testes de segurança e RLS",
      icon: Shield,
      tests: [
        { id: "unauthorized-access", name: "Acesso Não Autorizado", status: "pending" },
        { id: "rls-validation", name: "Validação RLS", status: "pending" },
        { id: "token-expiry", name: "Expiração de Tokens", status: "pending" },
        { id: "data-injection", name: "Injeção de Dados", status: "pending" },
        { id: "audit-logs", name: "Logs de Auditoria", status: "pending" },
      ],
    },
    {
      id: "workflows-reais",
      name: "Workflows Reais",
      description: "Simulação de uso empresarial real",
      icon: CheckCircle,
      tests: [
        { id: "daily-business", name: "Dia Típico (10-20 transações)", status: "pending" },
        { id: "monthly-closing", name: "Fechamento Mensal", status: "pending" },
        { id: "supplier-management", name: "Gestão de Fornecedores", status: "pending" },
        { id: "kpi-tracking", name: "Acompanhamento de KPIs", status: "pending" },
        { id: "team-usage", name: "Uso por Equipe", status: "pending" },
      ],
    },
    {
      id: "acessibilidade",
      name: "Acessibilidade",
      description: "Testes de contraste, usabilidade e conformidade WCAG",
      icon: Eye,
      tests: [
        { id: "contrast-wcag", name: "Contraste WCAG AA", status: "pending" },
        { id: "button-size", name: "Tamanho Mínimo Botões", status: "pending" },
        { id: "keyboard-navigation", name: "Navegação por Teclado", status: "pending" },
        { id: "screen-reader", name: "Compatibilidade Screen Reader", status: "pending" },
        { id: "color-blindness", name: "Simulação Daltonismo", status: "pending" },
        { id: "zoom-test", name: "Teste Zoom 200%/400%", status: "pending" },
        { id: "simple-language", name: "Linguagem Simples", status: "pending" },
        { id: "icon-labels", name: "Ícones com Labels", status: "pending" },
        { id: "clear-feedback", name: "Feedback Claro", status: "pending" },
        { id: "visual-hierarchy", name: "Hierarquia Visual", status: "pending" },
      ],
    },
    {
      id: "performance-percebida",
      name: "Performance Percebida",
      description: "Métricas de velocidade aparente e experiência do usuário",
      icon: Gauge,
      tests: [
        { id: "fcp-3g", name: "First Contentful Paint (3G)", status: "pending" },
        { id: "lcp-test", name: "Largest Contentful Paint", status: "pending" },
        { id: "tti-test", name: "Time to Interactive", status: "pending" },
        { id: "cls-test", name: "Cumulative Layout Shift", status: "pending" },
        { id: "loading-states", name: "Estados de Carregamento", status: "pending" },
        { id: "progressive-loading", name: "Carregamento Progressivo", status: "pending" },
        { id: "network-simulation", name: "Simulação Rede Lenta", status: "pending" },
        { id: "cache-effectiveness", name: "Efetividade do Cache", status: "pending" },
        { id: "lazy-loading", name: "Lazy Loading", status: "pending" },
        { id: "perceived-speed", name: "Velocidade Aparente", status: "pending" },
      ],
    },
  ]

  const cancelRef = useRef(false)

  const runAllTestsAutomatically = async () => {
    console.log("[v0] Iniciando execução automática de todos os testes...")

    const totalTests = scenarios.reduce((acc, scenario) => acc + scenario.tests.length, 0)

    cancelRef.current = false

    setAutomation({
      isRunning: true,
      currentTest: 0,
      totalTests,
      currentScenario: "",
      currentTestName: "",
      canCancel: true,
      startTime: Date.now(),
      results: [],
    })

    setShowReport(false)
    setConsolidatedReport(null)

    const allResults: TestResult[] = []
    let currentTestIndex = 0

    try {
      for (const scenario of scenarios) {
        if (cancelRef.current) {
          console.log("[v0] Execução cancelada pelo usuário")
          break
        }

        console.log(`[v0] Executando cenário: ${scenario.name}`)

        for (const test of scenario.tests) {
          if (cancelRef.current) {
            console.log("[v0] Execução cancelada pelo usuário")
            break
          }

          currentTestIndex++
          console.log(`[v0] Executando teste ${currentTestIndex}/${totalTests}: ${test.name}`)

          setAutomation((prev) => ({
            ...prev,
            currentTest: currentTestIndex,
            currentScenario: scenario.name,
            currentTestName: test.name,
          }))

          // Run the actual test using the existing server action
          const testKey = `${scenario.id}-${test.id}`
          setCurrentTest(testKey)

          setTestResults((prev) => ({
            ...prev,
            [testKey]: { ...test, status: "running" },
          }))

          try {
            console.log(`[v0] Chamando runUXTest para: ${scenario.id} - ${test.name}`)
            const result = await runUXTest(scenario.id, test.name)
            console.log(`[v0] Resultado do teste: ${test.name}`, result)

            const testResult: TestResult = {
              id: test.id,
              name: test.name,
              status: result.success ? "passed" : "failed",
              duration: result.executionTime,
              score: result.score,
              issues: result.success ? [] : [result.details],
            }

            setTestResults((prev) => ({
              ...prev,
              [testKey]: testResult,
            }))

            allResults.push(testResult)
          } catch (error) {
            console.error(`[v0] Erro no teste ${test.name}:`, error)
            const errorResult: TestResult = {
              id: test.id,
              name: test.name,
              status: "failed",
              duration: 0,
              score: 0,
              issues: [error instanceof Error ? error.message : "Erro desconhecido"],
            }

            setTestResults((prev) => ({
              ...prev,
              [testKey]: errorResult,
            }))

            allResults.push(errorResult)
          }

          // Small delay between tests
          await new Promise((resolve) => setTimeout(resolve, 200))
        }

        if (cancelRef.current) break
      }

      // Generate consolidated report
      console.log("[v0] Gerando relatório consolidado...")
      const report = generateConsolidatedReport(allResults)
      setConsolidatedReport(report)
      setShowReport(true)
      console.log("[v0] Execução automática concluída!")
    } catch (error) {
      console.error("[v0] Erro na execução automática:", error)
    } finally {
      setAutomation((prev) => ({
        ...prev,
        isRunning: false,
        canCancel: false,
        results: allResults,
      }))
      setCurrentTest(null)
    }
  }

  const cancelAutomation = () => {
    console.log("[v0] Cancelando execução automática...")
    cancelRef.current = true
    setAutomation((prev) => ({
      ...prev,
      canCancel: false,
    }))
  }

  const generateConsolidatedReport = (results: TestResult[]): ConsolidatedReport => {
    const totalTests = results.length
    const passed = results.filter((r) => r.status === "passed").length
    const failed = results.filter((r) => r.status === "failed").length
    const warnings = results.filter((r) => r.status === "warning").length
    const totalDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0)
    const successRate = (passed / totalTests) * 100

    const categoryBreakdown: Record<string, { passed: number; failed: number; warnings: number }> = {}

    scenarios.forEach((scenario) => {
      const scenarioResults = results.filter((r) => scenario.tests.some((t) => t.id === r.id))

      categoryBreakdown[scenario.name] = {
        passed: scenarioResults.filter((r) => r.status === "passed").length,
        failed: scenarioResults.filter((r) => r.status === "failed").length,
        warnings: scenarioResults.filter((r) => r.status === "warning").length,
      }
    })

    const failedTests = results.filter((r) => r.status === "failed")

    return {
      totalTests,
      passed,
      failed,
      warnings,
      totalDuration,
      successRate,
      categoryBreakdown,
      failedTests,
    }
  }

  const exportResults = (format: "json" | "text") => {
    if (!consolidatedReport) return

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `ux-test-results-${timestamp}.${format}`

    let content: string

    if (format === "json") {
      content = JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          summary: consolidatedReport,
          detailedResults: automation.results,
        },
        null,
        2,
      )
    } else {
      content = `Relatório de Testes UX - ${new Date().toLocaleString("pt-BR")}
      
RESUMO GERAL
============
Total de Testes: ${consolidatedReport.totalTests}
Aprovados: ${consolidatedReport.passed}
Falharam: ${consolidatedReport.failed}
Avisos: ${consolidatedReport.warnings}
Taxa de Sucesso: ${consolidatedReport.successRate.toFixed(1)}%
Tempo Total: ${(consolidatedReport.totalDuration / 1000).toFixed(1)}s

BREAKDOWN POR CATEGORIA
======================
${Object.entries(consolidatedReport.categoryBreakdown)
  .map(
    ([category, stats]) => `${category}: ${stats.passed} aprovados, ${stats.failed} falharam, ${stats.warnings} avisos`,
  )
  .join("\n")}

TESTES QUE FALHARAM
==================
${
  consolidatedReport.failedTests.length === 0
    ? "Nenhum teste falhou!"
    : consolidatedReport.failedTests
        .map((test) => `- ${test.name}: ${test.issues?.join(", ") || "Erro desconhecido"}`)
        .join("\n")
}
`
    }

    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const runTest = async (scenarioId: string, testId: string) => {
    const testKey = `${scenarioId}-${testId}`
    setCurrentTest(testKey)

    setTestResults((prev) => ({
      ...prev,
      [testKey]: { ...prev[testKey], status: "running" },
    }))

    // Simulate test execution
    const startTime = Date.now()

    try {
      // Simulate different test scenarios
      await simulateTest(scenarioId, testId)

      const duration = Date.now() - startTime
      const result = await generateTestResult(scenarioId, testId, duration)

      setTestResults((prev) => ({
        ...prev,
        [testKey]: result,
      }))
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        [testKey]: {
          id: testId,
          name: testId,
          status: "failed",
          duration: Date.now() - startTime,
          issues: [error instanceof Error ? error.message : "Erro desconhecido"],
        },
      }))
    }

    setCurrentTest(null)
  }

  const simulateTest = async (scenarioId: string, testId: string) => {
    // Simulate test duration
    const duration = Math.random() * 3000 + 1000
    await new Promise((resolve) => setTimeout(resolve, duration))

    // Simulate occasional failures for demonstration
    if (Math.random() < 0.1) {
      throw new Error(`Falha simulada no teste ${testId}`)
    }
  }

  const generateTestResult = async (scenarioId: string, testId: string, duration: number): Promise<TestResult> => {
    const issues: string[] = []
    const metrics: Record<string, any> = {}

    // Generate realistic test results based on scenario
    switch (scenarioId) {
      case "novos-usuarios":
        if (testId === "registration-flow") {
          metrics.completionRate = 95
          metrics.averageTime = "2m 30s"
          if (Math.random() < 0.3) issues.push("Validação de senha poderia ser mais clara")
        }
        break

      case "uso-intensivo":
        if (testId === "bulk-data-entry") {
          metrics.itemsProcessed = 50
          metrics.averageTimePerItem = "1.2s"
          if (duration > 2000) issues.push("Performance degradada com muitos itens")
        }
        break

      case "seguranca":
        if (testId === "rls-validation") {
          metrics.policiesChecked = 16
          metrics.leaksFound = 0
        }
        break
    }

    const status = issues.length > 2 ? "failed" : issues.length > 0 ? "warning" : "passed"

    return {
      id: testId,
      name: testId,
      status,
      duration,
      issues,
      metrics,
    }
  }

  const runAllTests = async () => {
    for (const scenario of scenarios) {
      for (const test of scenario.tests) {
        await runTest(scenario.id, test.id)
        // Small delay between tests
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
    }
  }

  const runRealSimulations = async () => {
    setIsRunningRealSimulations(true)
    try {
      console.log("[v0] Executando simulações reais...")
      const results = await executeUXSimulations()
      setRealSimulationResults(results)
      console.log("[v0] Simulações reais concluídas:", results)
    } catch (error) {
      console.error("[v0] Erro nas simulações reais:", error)
      setRealSimulationResults({
        success: false,
        errors: [error instanceof Error ? error.message : "Erro desconhecido"],
      })
    } finally {
      setIsRunningRealSimulations(false)
    }
  }

  const getStatusIcon = (status: TestResult["status"]) => {
    switch (status) {
      case "passed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case "running":
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusBadge = (status: TestResult["status"]) => {
    const variants = {
      passed: "default",
      failed: "destructive",
      warning: "secondary",
      running: "outline",
      pending: "outline",
    } as const

    return <Badge variant={variants[status]}>{status}</Badge>
  }

  // Calculate overall progress
  useEffect(() => {
    const totalTests = scenarios.reduce((acc, scenario) => acc + scenario.tests.length, 0)
    const completedTests = Object.values(testResults).filter((result) =>
      ["passed", "failed", "warning"].includes(result.status),
    ).length

    setOverallProgress((completedTests / totalTests) * 100)
  }, [testResults])

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Simulações de UX</h1>
          <p className="text-muted-foreground">Testes abrangentes de experiência do usuário antes do lançamento</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={runAllTestsAutomatically}
            size="lg"
            disabled={automation.isRunning}
            className="flex items-center gap-2"
          >
            <Play className="h-4 w-4" />
            {automation.isRunning ? "Executando Todos..." : "Executar Todos os Testes"}
          </Button>

          {automation.isRunning && automation.canCancel && (
            <Button onClick={cancelAutomation} size="lg" variant="destructive" className="flex items-center gap-2">
              <Square className="h-4 w-4" />
              Cancelar
            </Button>
          )}

          <Button onClick={runRealSimulations} size="lg" disabled={isRunningRealSimulations} variant="default">
            {isRunningRealSimulations ? "Executando Simulações Reais..." : "Executar Simulações Reais"}
          </Button>
          <Button onClick={runAllTests} size="lg" variant="outline">
            Executar Testes Demo
          </Button>
        </div>
      </div>

      {automation.isRunning && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 animate-spin text-blue-500" />
              Execução Automática em Andamento
            </CardTitle>
            <CardDescription>
              Executando teste {automation.currentTest} de {automation.totalTests}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={(automation.currentTest / automation.totalTests) * 100} className="w-full" />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Categoria: {automation.currentScenario}</span>
                <span>Teste: {automation.currentTestName}</span>
              </div>
              {automation.startTime && (
                <div className="text-sm text-muted-foreground">
                  Tempo decorrido: {Math.round((Date.now() - automation.startTime) / 1000)}s
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {showReport && consolidatedReport && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              Relatório Consolidado
              <div className="ml-auto flex gap-2">
                <Button
                  onClick={() => exportResults("json")}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1"
                >
                  <Download className="h-3 w-3" />
                  JSON
                </Button>
                <Button
                  onClick={() => exportResults("text")}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1"
                >
                  <Download className="h-3 w-3" />
                  Texto
                </Button>
              </div>
            </CardTitle>
            <CardDescription>Resumo completo da execução de {consolidatedReport.totalTests} testes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold">{consolidatedReport.totalTests}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{consolidatedReport.passed}</div>
                <div className="text-sm text-muted-foreground">Aprovados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{consolidatedReport.failed}</div>
                <div className="text-sm text-muted-foreground">Falharam</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{consolidatedReport.warnings}</div>
                <div className="text-sm text-muted-foreground">Avisos</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{consolidatedReport.successRate.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Taxa de Sucesso</div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Breakdown por Categoria:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(consolidatedReport.categoryBreakdown).map(([category, stats]) => (
                  <div key={category} className="flex items-center justify-between p-3 border rounded">
                    <span className="font-medium">{category}</span>
                    <div className="flex gap-2">
                      <Badge variant="default" className="text-xs">
                        {stats.passed}
                      </Badge>
                      <Badge variant="destructive" className="text-xs">
                        {stats.failed}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {stats.warnings}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>

              {consolidatedReport.failedTests.length > 0 && (
                <div>
                  <h4 className="font-medium text-red-600 mb-2">Testes que Falharam:</h4>
                  <div className="space-y-2">
                    {consolidatedReport.failedTests.map((test, index) => (
                      <div key={index} className="p-3 border border-red-200 rounded bg-red-50">
                        <div className="font-medium text-red-800">{test.name}</div>
                        <div className="text-sm text-red-600">{test.issues?.join(", ") || "Erro desconhecido"}</div>
                        {test.duration && (
                          <div className="text-xs text-red-500 mt-1">
                            Duração: {test.duration}ms | Score: {test.score || 0}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {realSimulationResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {realSimulationResults.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              Resultados das Simulações Reais
            </CardTitle>
            <CardDescription>
              {realSimulationResults.success
                ? "Todas as simulações foram executadas com sucesso"
                : "Algumas simulações falharam"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{realSimulationResults.summary?.totalTests || 0}</div>
                <div className="text-sm text-muted-foreground">Testes Executados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{realSimulationResults.summary?.passed || 0}</div>
                <div className="text-sm text-muted-foreground">Aprovados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{realSimulationResults.summary?.failed || 0}</div>
                <div className="text-sm text-muted-foreground">Falharam</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {realSimulationResults.summary?.dataInserted || 0}
                </div>
                <div className="text-sm text-muted-foreground">Registros Inseridos</div>
              </div>
            </div>

            {realSimulationResults.scenarios && (
              <div className="space-y-2">
                <h4 className="font-medium">Cenários Testados:</h4>
                {realSimulationResults.scenarios.map((scenario: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <span>{scenario.name}</span>
                    <Badge variant={scenario.status === "passed" ? "default" : "destructive"}>{scenario.status}</Badge>
                  </div>
                ))}
              </div>
            )}

            {realSimulationResults.errors && realSimulationResults.errors.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-red-600">Erros Encontrados:</h4>
                <ul className="list-disc list-inside text-sm text-red-600">
                  {realSimulationResults.errors.map((error: string, index: number) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Progresso Geral</CardTitle>
          <CardDescription>{Math.round(overallProgress)}% dos testes concluídos</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={overallProgress} className="w-full" />
        </CardContent>
      </Card>

      <Tabs defaultValue={scenarios[0].id} className="w-full">
        <div className="w-full overflow-x-auto">
          <TabsList className="inline-flex h-10 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground min-w-max">
            {scenarios.map((scenario) => (
              <TabsTrigger
                key={scenario.id}
                value={scenario.id}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm gap-2"
              >
                <scenario.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{scenario.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {scenarios.map((scenario) => (
          <TabsContent key={scenario.id} value={scenario.id}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <scenario.icon className="h-5 w-5" />
                  {scenario.name}
                </CardTitle>
                <CardDescription>{scenario.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scenario.tests.map((test) => {
                    const testKey = `${scenario.id}-${test.id}`
                    const result = testResults[testKey] || test

                    return (
                      <div key={test.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(result.status)}
                          <div>
                            <h4 className="font-medium">{test.name}</h4>
                            {result.duration && (
                              <p className="text-sm text-muted-foreground">Executado em {result.duration}ms</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {getStatusBadge(result.status)}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => runTest(scenario.id, test.id)}
                            disabled={currentTest === testKey || automation.isRunning}
                          >
                            {currentTest === testKey ? "Executando..." : "Executar"}
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
