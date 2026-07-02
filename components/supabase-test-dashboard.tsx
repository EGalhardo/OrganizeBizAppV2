"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface TestResult {
  name: string
  status: "success" | "error" | "warning"
  message: string
  details?: string
}

export default function SupabaseTestDashboard() {
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<TestResult[]>([])

  const runTests = async () => {
    setIsRunning(true)
    setResults([])
    const testResults: TestResult[] = []

    try {
      const supabase = createClient()

      try {
        const { data, error } = await supabase.from("usuarios").select("count", { count: "exact", head: true })
        if (error) throw error
        testResults.push({
          name: "Conectividade com Base de Dados",
          status: "success",
          message: "Conexão estabelecida com sucesso",
        })
      } catch (error) {
        testResults.push({
          name: "Conectividade com Base de Dados",
          status: "error",
          message: `Erro de conexão: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        })
      }

      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession()
        if (error) throw error

        testResults.push({
          name: "Sistema de Autenticação",
          status: session ? "success" : "warning",
          message: session ? `Usuário autenticado: ${session.user.email}` : "Nenhum usuário autenticado",
          details: session ? `ID: ${session.user.id}` : "Execute login para testar completamente",
        })
      } catch (error) {
        testResults.push({
          name: "Sistema de Autenticação",
          status: "error",
          message: `Erro na autenticação: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        })
      }

      const tables = ["cliente_transactions", "estoque_items", "fornecedor_transactions", "usuarios"]

      for (const table of tables) {
        try {
          const { data, error } = await supabase.from(table).select("*").limit(1)
          if (error && error.code === "PGRST116") {
            // RLS está funcionando - usuário não autenticado não pode acessar
            testResults.push({
              name: `RLS - ${table}`,
              status: "success",
              message: "RLS ativo - acesso negado (correto)",
              details: "Políticas de segurança funcionando",
            })
          } else if (error) {
            throw error
          } else {
            testResults.push({
              name: `RLS - ${table}`,
              status: "warning",
              message: "Dados acessíveis",
              details: data ? `${data.length} registros encontrados` : "Tabela vazia",
            })
          }
        } catch (error) {
          testResults.push({
            name: `RLS - ${table}`,
            status: "error",
            message: `Erro ao testar: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
          })
        }
      }

      const startTime = Date.now()
      try {
        await Promise.all([
          supabase.from("usuarios").select("count", { count: "exact", head: true }),
          supabase.from("cliente_transactions").select("count", { count: "exact", head: true }),
          supabase.from("estoque_items").select("count", { count: "exact", head: true }),
        ])
        const endTime = Date.now()
        const duration = endTime - startTime

        testResults.push({
          name: "Performance das Queries",
          status: duration < 1000 ? "success" : duration < 3000 ? "warning" : "error",
          message: `Tempo de resposta: ${duration}ms`,
          details: duration < 1000 ? "Excelente" : duration < 3000 ? "Aceitável" : "Lento",
        })
      } catch (error) {
        testResults.push({
          name: "Performance das Queries",
          status: "error",
          message: `Erro no teste: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        })
      }
    } catch (error) {
      testResults.push({
        name: "Erro Geral",
        status: "error",
        message: `Erro inesperado: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      })
    }

    setResults(testResults)
    setIsRunning(false)
  }

  const getStatusIcon = (status: TestResult["status"]) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />
    }
  }

  const getStatusBadge = (status: TestResult["status"]) => {
    const variants = {
      success: "default",
      warning: "secondary",
      error: "destructive",
    } as const

    return (
      <Badge variant={variants[status]}>
        {status === "success" ? "SUCESSO" : status === "warning" ? "AVISO" : "ERRO"}
      </Badge>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold">Dashboard de Testes Supabase</h1>
        <p className="text-muted-foreground">Verificação completa das integrações entre a aplicação e o Supabase</p>

        <Button onClick={runTests} disabled={isRunning} size="lg" className="w-full max-w-md">
          {isRunning ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Executando Testes...
            </>
          ) : (
            "Executar Testes de Integração"
          )}
        </Button>
      </div>

      {results.length > 0 && (
        <div className="grid gap-4">
          <h2 className="text-2xl font-semibold">Resultados dos Testes</h2>

          {results.map((result, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    {getStatusIcon(result.status)}
                    {result.name}
                  </CardTitle>
                  {getStatusBadge(result.status)}
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{result.message}</CardDescription>
                {result.details && <p className="text-sm text-muted-foreground mt-2">{result.details}</p>}
              </CardContent>
            </Card>
          ))}

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-500">
                    {results.filter((r) => r.status === "success").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Sucessos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-500">
                    {results.filter((r) => r.status === "warning").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Avisos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-500">
                    {results.filter((r) => r.status === "error").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Erros</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
