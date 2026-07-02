"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts"
import { TrendingUp, TrendingDown, Minus, Brain, AlertCircle, Target, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"

interface ForecastData {
  predictions: Array<{
    period: string
    value: number
    confidence: number
    trend: "up" | "down" | "stable"
  }>
  insights: string[]
  recommendations: string[]
  assumptions: string[]
  confidence_interval: {
    lower: number
    upper: number
  }
  scenario_analysis: {
    optimistic: number
    base: number
    pessimistic: number
  }
}

interface ForecastPanelProps {
  isVisible: boolean
  onClose: () => void
  target?: string
  parameters?: Record<string, any>
}

export function ForecastPanel({ isVisible, onClose, target, parameters }: ForecastPanelProps) {
  const [forecastData, setForecastData] = useState<ForecastData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isVisible && target) {
      generateForecast()
    }
  }, [isVisible, target, parameters])

  const generateForecast = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/forecast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target,
          horizon: parameters?.horizon || { value: 3, unit: "meses" },
          granularity: parameters?.granularity || "mensal",
          scenario: parameters?.scenario || "base",
          explain: true,
          confidence: true,
        }),
      })

      if (!response.ok) {
        throw new Error("Falha ao gerar previsão")
      }

      const result = await response.json()

      if (result.success) {
        setForecastData(result.data)
      } else {
        setError(result.message || "Erro ao gerar previsão")
      }
    } catch (error) {
      console.error("Erro ao gerar previsão:", error)
      setError("Erro interno ao gerar previsão")
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <Minus className="h-4 w-4 text-gray-600" />
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600 bg-green-50"
    if (confidence >= 0.6) return "text-yellow-600 bg-yellow-50"
    return "text-red-600 bg-red-50"
  }

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Previsão IA - {target?.charAt(0).toUpperCase() + target?.slice(1)}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">Análise preditiva com inteligência artificial</p>
              </div>
            </div>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>

        <div className="p-6">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Gerando previsão...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="text-red-700">{error}</span>
              <Button variant="outline" size="sm" onClick={generateForecast} className="ml-auto bg-transparent">
                Tentar Novamente
              </Button>
            </div>
          )}

          {forecastData && (
            <Tabs defaultValue="predictions" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="predictions">Previsões</TabsTrigger>
                <TabsTrigger value="scenarios">Cenários</TabsTrigger>
                <TabsTrigger value="insights">Insights</TabsTrigger>
                <TabsTrigger value="assumptions">Suposições</TabsTrigger>
              </TabsList>

              <TabsContent value="predictions" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Tendência de Previsão</CardTitle>
                        <CardDescription>Valores previstos com intervalos de confiança</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <AreaChart data={forecastData.predictions}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="period" />
                            <YAxis tickFormatter={formatCurrency} />
                            <Tooltip
                              formatter={(value: number) => [formatCurrency(value), "Valor"]}
                              labelFormatter={(label) => `Período: ${label}`}
                            />
                            <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} />
                            <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Resumo da Previsão</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Intervalo de Confiança</span>
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {formatCurrency(forecastData.confidence_interval.lower)} -{" "}
                              {formatCurrency(forecastData.confidence_interval.upper)}
                            </div>
                          </div>
                        </div>

                        {forecastData.predictions.slice(0, 3).map((prediction, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              {getTrendIcon(prediction.trend)}
                              <span className="font-medium">{prediction.period}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{formatCurrency(prediction.value)}</div>
                              <Badge className={cn("text-xs", getConfidenceColor(prediction.confidence))}>
                                {Math.round(prediction.confidence * 100)}% confiança
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="scenarios" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-600">
                        <TrendingUp className="h-5 w-5" />
                        Cenário Otimista
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-green-600">
                        {formatCurrency(forecastData.scenario_analysis.optimistic)}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Melhor cenário possível baseado em condições favoráveis
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-blue-600">
                        <Target className="h-5 w-5" />
                        Cenário Base
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">
                        {formatCurrency(forecastData.scenario_analysis.base)}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">Cenário mais provável baseado em tendências atuais</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-600">
                        <TrendingDown className="h-5 w-5" />
                        Cenário Pessimista
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">
                        {formatCurrency(forecastData.scenario_analysis.pessimistic)}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">Cenário conservador considerando riscos e desafios</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="insights" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-blue-600" />
                        Insights da IA
                      </CardTitle>
                      <CardDescription>Análises e descobertas baseadas nos dados</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {forecastData.insights.map((insight, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
                          >
                            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                            <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-yellow-600" />
                        Recomendações
                      </CardTitle>
                      <CardDescription>Ações sugeridas para otimizar resultados</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {forecastData.recommendations.map((recommendation, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"
                          >
                            <div className="w-2 h-2 bg-yellow-600 rounded-full mt-2 flex-shrink-0" />
                            <p className="text-sm text-gray-700 dark:text-gray-300">{recommendation}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="assumptions" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-orange-600" />
                      Suposições da Análise
                    </CardTitle>
                    <CardDescription>Premissas utilizadas pela IA para gerar as previsões</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {forecastData.assumptions.map((assumption, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg"
                        >
                          <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm text-gray-700 dark:text-gray-300">{assumption}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  )
}
