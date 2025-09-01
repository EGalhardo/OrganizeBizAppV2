"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { AnalysisChart } from "@/components/analysis-chart"
import { TrendingUp, Users, Package, CreditCard, ArrowUpDown, Calendar, ChevronDown, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  getCaixaData,
  getEstoqueData,
  getClientesData,
  getFornecedoresData,
  getTransferenciasData,
  getPagamentosData,
} from "@/lib/supabase-data"
import { ProtectedRoute } from "@/components/auth-guard"

type Category = "caixa" | "estoque" | "clientes" | "fornecedores" | "transferencias" | "pagamentos"

const categoryConfig = {
  caixa: {
    title: "Análise de Caixa",
    icon: CreditCard,
    tabs: ["receitas", "despesas", "comparacao"],
    tabLabels: { receitas: "Receitas", despesas: "Despesas", comparacao: "Comparativo" },
  },
  estoque: {
    title: "Análise de Estoque",
    icon: Package,
    tabs: ["entrada", "saida", "comparacao"],
    tabLabels: { entrada: "Entradas", saida: "Saídas", comparacao: "Comparativo" },
  },
  clientes: {
    title: "Análise de Clientes",
    icon: Users,
    tabs: ["pagos", "devedores", "comparacao"],
    tabLabels: { pagos: "Pagos", devedores: "Devedores", comparacao: "Comparativo" },
  },
  fornecedores: {
    title: "Análise de Fornecedores",
    icon: TrendingUp,
    tabs: ["pagos", "naopagos", "comparacao"],
    tabLabels: { pagos: "Pagos", naopagos: "Não Pagos", comparacao: "Comparativo" },
  },
  transferencias: {
    title: "Análise de Transferências",
    icon: ArrowUpDown,
    tabs: ["enviadas", "recebidas", "comparacao"],
    tabLabels: { enviadas: "Enviadas", recebidas: "Recebidas", comparacao: "Comparativo" },
  },
  pagamentos: {
    title: "Análise de Pagamentos",
    icon: CreditCard,
    tabs: ["dinheiro", "cartao", "digital"],
    tabLabels: { dinheiro: "Dinheiro", cartao: "Cartão", digital: "Digital" },
  },
}

function AnalisePage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("caixa")
  const [activeTab, setActiveTab] = useState<string>("receitas")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [data, setData] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const [isPageVisible, setIsPageVisible] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      console.log("[v0] Analysis page ready for chart rendering")
      setIsPageVisible(true)
    }, 200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    loadCategoryData(selectedCategory)
  }, [selectedCategory])

  useEffect(() => {
    const config = categoryConfig[selectedCategory]
    setActiveTab(config.tabs[0])
  }, [selectedCategory])

  useEffect(() => {
    if (selectedDate) {
      loadCategoryData(selectedCategory)
    }
  }, [selectedDate])

  const loadCategoryData = async (category: Category) => {
    console.log(`[v0] Loading data for category: ${category}`)
    setLoading(true)

    try {
      let categoryData

      switch (category) {
        case "caixa":
          categoryData = await getCaixaData()
          break
        case "estoque":
          categoryData = await getEstoqueData()
          break
        case "clientes":
          categoryData = await getClientesData()
          break
        case "fornecedores":
          categoryData = await getFornecedoresData()
          break
        case "transferencias":
          categoryData = await getTransferenciasData()
          break
        case "pagamentos":
          categoryData = await getPagamentosData()
          break
        default:
          console.log("[v0] Unknown category:", category)
          categoryData = null
      }

      console.log(`[v0] Data loaded for ${category}:`, categoryData)

      if (categoryData) {
        setData((prev: any) => ({ ...prev, [category]: categoryData }))
      } else {
        setData((prev: any) => ({
          ...prev,
          [category]: {
            [categoryConfig[category].tabs[0]]: [],
            [categoryConfig[category].tabs[1]]: [],
            comparacao: [],
          },
        }))
      }
    } catch (error) {
      console.error(`[v0] Error loading ${category} data:`, error)
      setData((prev: any) => ({
        ...prev,
        [category]: { [categoryConfig[category].tabs[0]]: [], [categoryConfig[category].tabs[1]]: [], comparacao: [] },
      }))
    } finally {
      setLoading(false)
    }
  }

  const config = categoryConfig[selectedCategory]
  const Icon = config.icon

  const formatDateToInput = (date: Date) => {
    return date.toISOString().split("T")[0]
  }

  const formatDateToDisplay = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const getCurrentData = () => {
    const categoryData = data[selectedCategory]
    if (!categoryData) return []

    return categoryData[activeTab] || []
  }

  const getChartData = () => {
    const categoryData = data[selectedCategory]
    if (!categoryData) return []

    if (activeTab === "comparacao") {
      return categoryData.comparacao || []
    }

    const currentData = categoryData[activeTab] || []

    switch (selectedCategory) {
      case "caixa":
        return currentData.map((item: any, index: number) => ({
          name: item.nome || `Item ${index + 1}`,
          value: item.valor_total || 0,
          date: item.created_at,
        }))
      case "estoque":
        return currentData.map((item: any, index: number) => ({
          name: item.nome || `Produto ${index + 1}`,
          value: item.quantidade || 0,
          date: item.created_at,
        }))
      case "transferencias":
        return currentData.map((item: any, index: number) => ({
          name: item.nome || `Transferência ${index + 1}`,
          value: item.valor_total || 0,
          date: item.created_at,
        }))
      case "pagamentos":
        return currentData.map((item: any, index: number) => ({
          name: item.nome || `Pagamento ${index + 1}`,
          value: item.valor_total || 0,
          date: item.created_at,
        }))
      default:
        return currentData.map((item: any, index: number) => ({
          name: item.nome || `Item ${index + 1}`,
          value: item.valor_total || 0,
          date: item.created_at,
        }))
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  return (
    <ProtectedRoute>
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <TopHeader title="Análise" />

        <div className="flex flex-1 overflow-hidden">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="analise" />
          </div>

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-3 sm:px-4 lg:px-6 py-4 pb-16 lg:pb-4 overflow-y-auto bg-gray-50">
              <div className="max-w-7xl mx-auto">
                <Card className="bg-white shadow-sm border-0 rounded-xl">
                  <CardContent className="p-8 space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Icon className="h-6 w-6 text-green-600" />
                        </div>
                        <h1 className="text-2xl font-semibold text-gray-900">{config.title}</h1>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">{formatDateToDisplay(selectedDate)}</span>
                        <Input
                          type="date"
                          value={formatDateToInput(selectedDate)}
                          onChange={(e) => setSelectedDate(new Date(e.target.value))}
                          className="absolute opacity-0 w-full h-full cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Select value={selectedCategory} onValueChange={(value: Category) => setSelectedCategory(value)}>
                        <SelectTrigger className="w-full h-12 bg-gray-50 border-0 rounded-lg text-left font-medium">
                          <SelectValue placeholder="Selecione o tipo de análise" />
                          <ChevronDown className="h-4 w-4 text-gray-500" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="caixa">Análise de Caixa</SelectItem>
                          <SelectItem value="estoque">Análise de Estoque</SelectItem>
                          <SelectItem value="clientes">Análise de Clientes</SelectItem>
                          <SelectItem value="fornecedores">Análise de Fornecedores</SelectItem>
                          <SelectItem value="transferencias">Análise de Transferências</SelectItem>
                          <SelectItem value="pagamentos">Análise de Pagamentos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                      <TabsList className="grid w-full grid-cols-3 bg-transparent p-0 h-auto gap-0">
                        {config.tabs.map((tab, index) => (
                          <TabsTrigger
                            key={tab}
                            value={tab}
                            className={`
                              h-12 font-medium text-sm transition-all duration-200
                              data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-sm
                              data-[state=inactive]:bg-gray-100 data-[state=inactive]:text-gray-600
                              ${index === 0 ? "rounded-l-lg" : index === config.tabs.length - 1 ? "rounded-r-lg" : ""}
                            `}
                          >
                            {config.tabLabels[tab as keyof typeof config.tabLabels]}
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      {config.tabs.map((tab) => (
                        <TabsContent key={tab} value={tab} className="mt-8 space-y-6">
                          <div className="space-y-4">
                            <h2 className="text-lg font-medium text-gray-900">
                              Análise de {config.tabLabels[activeTab as keyof typeof config.tabLabels]}
                            </h2>
                            {loading ? (
                              <div className="flex items-center justify-center h-80 bg-gray-50 rounded-lg">
                                <div className="text-center">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                                  <p className="text-sm text-gray-500">Carregando dados...</p>
                                </div>
                              </div>
                            ) : (
                              <div className="h-80 bg-gray-50 rounded-lg p-4">
                                <AnalysisChart data={getChartData()} category={selectedCategory} tab={activeTab} />
                              </div>
                            )}
                          </div>
                        </TabsContent>
                      ))}
                    </Tabs>

                    <div className="space-y-6">
                      <h2 className="text-lg font-medium text-gray-900">Transações Recentes</h2>
                      {loading ? (
                        <div className="flex items-center justify-center py-12">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-500">Carregando transações...</p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {getCurrentData().length > 0 ? (
                            getCurrentData()
                              .slice(0, 10)
                              .map((item: any, index: number) => (
                                <div
                                  key={item.id || index}
                                  className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-lg hover:shadow-sm transition-shadow"
                                >
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900">
                                      {item.nome || item.descricao || `Item ${index + 1}`}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                      {item.created_at ? formatDate(item.created_at) : "Data não disponível"}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      {selectedCategory === "estoque" ? (
                                        <p className="font-semibold text-gray-900">Kz {item.quantidade || 0}</p>
                                      ) : (
                                        <p className="font-semibold text-gray-900">
                                          Kz {(item.valor_total || 0).toLocaleString()}
                                        </p>
                                      )}
                                      {item.status_pagamento && (
                                        <Badge
                                          variant={item.status_pagamento === "Pago" ? "default" : "destructive"}
                                          className="mt-1"
                                        >
                                          {item.status_pagamento}
                                        </Badge>
                                      )}
                                      <div className="flex items-center gap-1 mt-1">
                                        <div
                                          className={`w-2 h-2 rounded-full ${
                                            activeTab === "receitas"
                                              ? "bg-green-500"
                                              : activeTab === "despesas"
                                                ? "bg-red-500"
                                                : "bg-blue-500"
                                          }`}
                                        ></div>
                                        <span className="text-xs text-gray-500 capitalize">
                                          {config.tabLabels[activeTab as keyof typeof config.tabLabels]}
                                        </span>
                                      </div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-500">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))
                          ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-lg">
                              <p className="text-gray-500">Nenhuma transação encontrada para este período.</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
          <BottomNav />
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default AnalisePage
