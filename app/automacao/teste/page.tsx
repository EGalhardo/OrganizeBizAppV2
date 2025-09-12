"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AutomationTestSuite } from "@/lib/automation-test-suite"
import { ProtectedRoute } from "@/components/auth-guard"
import { TopHeader } from "@/components/top-header"
import { Play, RefreshCw, Trash2, CheckCircle, XCircle, Clock } from "lucide-react"

interface TestResult {
  name: string
  success: boolean
  message: string
  data: any
}

interface TestSuiteResults {
  totalTests: number
  passedTests: number
  failedTests: number
  testResults: TestResult[]
}

export default function AutomationTestPage() {
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<TestSuiteResults | null>(null)
  const [performanceResult, setPerformanceResult] = useState<any>(null)
  const testSuite = new AutomationTestSuite()

  const runTests = async () => {
    setIsRunning(true)
    setResults(null)

    try {
      const testResults = await testSuite.runAllTests()
      setResults(testResults)
    } catch (error) {
      console.error("[v0] Test suite error:", error)
    } finally {
      setIsRunning(false)
    }
  }

  const runPerformanceTest = async () => {
    setIsRunning(true)
    try {
      const perfResult = await testSuite.testPerformance()
      setPerformanceResult(perfResult)
    } catch (error) {
      console.error("[v0] Performance test error:", error)
    } finally {
      setIsRunning(false)
    }
  }

  const cleanupData = async () => {
    setIsRunning(true)
    try {
      await testSuite.cleanupTestData()
      alert("Test data cleaned up successfully!")
    } catch (error) {
      console.error("[v0] Cleanup error:", error)
      alert("Error cleaning up test data")
    } finally {
      setIsRunning(false)
    }
  }

  const getSuccessRate = () => {
    if (!results) return 0
    return Math.round((results.passedTests / results.totalTests) * 100)
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <TopHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Teste de Automação</h1>
            <p className="text-gray-600">Valide o funcionamento de todas as regras de automação do sistema</p>
          </div>

          <Tabs defaultValue="integration" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="integration">Testes de Integração</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="cleanup">Limpeza</TabsTrigger>
            </TabsList>

            <TabsContent value="integration" className="space-y-6">
              {/* Test Controls */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    Controles de Teste
                  </CardTitle>
                  <CardDescription>Execute testes para validar todas as regras de automação</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={runTests} disabled={isRunning} className="w-full sm:w-auto">
                    {isRunning ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Executando Testes...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Executar Todos os Testes
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Test Results */}
              {results && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Resultados dos Testes</span>
                      <Badge variant={getSuccessRate() === 100 ? "default" : "destructive"}>
                        {getSuccessRate()}% Sucesso
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      {results.passedTests} de {results.totalTests} testes passaram
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Progress value={getSuccessRate()} className="w-full" />

                    <div className="grid gap-4">
                      {results.testResults.map((result, index) => (
                        <Alert
                          key={index}
                          className={result.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}
                        >
                          <div className="flex items-center gap-2">
                            {result.success ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                            <div className="flex-1">
                              <div className="font-medium">{result.name}</div>
                              <AlertDescription className="mt-1">{result.message}</AlertDescription>
                            </div>
                          </div>
                        </Alert>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Teste de Performance
                  </CardTitle>
                  <CardDescription>Meça o tempo de execução das automações</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={runPerformanceTest}
                    disabled={isRunning}
                    variant="outline"
                    className="w-full sm:w-auto bg-transparent"
                  >
                    {isRunning ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Testando Performance...
                      </>
                    ) : (
                      <>
                        <Clock className="mr-2 h-4 w-4" />
                        Executar Teste de Performance
                      </>
                    )}
                  </Button>

                  {performanceResult && (
                    <Alert
                      className={
                        performanceResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                      }
                    >
                      <Clock className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-2">
                          <div>
                            <strong>Tempo de Execução:</strong> {performanceResult.executionTime}ms
                          </div>
                          <div>
                            <strong>Avaliação:</strong> {performanceResult.performanceGrade}
                          </div>
                          <div>
                            <strong>Status:</strong> {performanceResult.message}
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cleanup" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="h-5 w-5" />
                    Limpeza de Dados de Teste
                  </CardTitle>
                  <CardDescription>Remove todos os dados de teste criados durante os testes</CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <AlertDescription>
                      Esta ação irá remover todos os registros de teste das tabelas do sistema. Use apenas após
                      completar os testes.
                    </AlertDescription>
                  </Alert>

                  <Button onClick={cleanupData} disabled={isRunning} variant="destructive" className="w-full sm:w-auto">
                    {isRunning ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Limpando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Limpar Dados de Teste
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
