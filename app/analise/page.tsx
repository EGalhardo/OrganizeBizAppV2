"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { AnalysisChart } from "@/components/analysis-chart"
import { TrendingUp, Users, Package, CreditCard, ArrowUpDown } from "lucide-react"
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
  const [data, setData] = useState<any>({}) // Simplified data state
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
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopHeader />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    Análise
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Tipo de Análise</label>
                      <Select value={selectedCategory} onValueChange={(value: Category) => setSelectedCategory(value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo de análise" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="caixa">Caixa</SelectItem>
                          <SelectItem value="estoque">Estoque</SelectItem>
                          <SelectItem value="clientes">Clientes</SelectItem>
                          <SelectItem value="fornecedores">Fornecedores</SelectItem>
                          <SelectItem value="transferencias">Transferências</SelectItem>
                          <SelectItem value="pagamentos">Pagamentos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Data de Referência</label>
                      <Input
                        type="date"
                        value={formatDateToInput(selectedDate)}
                        onChange={(e) => setSelectedDate(new Date(e.target.value))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{config.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      {config.tabs.map((tab) => (
                        <TabsTrigger key={tab} value={tab}>
                          {config.tabLabels[tab as keyof typeof config.tabLabels]}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {config.tabs.map((tab) => (
                      <TabsContent key={tab} value={tab} className="mt-6">
                        {loading ? (
                          <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                              <p className="text-sm text-gray-500">Carregando dados...</p>
                            </div>
                          </div>
                        ) : (
                          <div className="h-64">
                            <AnalysisChart data={getChartData()} category={selectedCategory} tab={activeTab} />
                          </div>
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    Transações Recentes - {config.tabLabels[activeTab as keyof typeof config.tabLabels]}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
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
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex-1">
                                <p className="font-medium">{item.nome || item.descricao || `Item ${index + 1}`}</p>
                                <p className="text-sm text-gray-500">
                                  {item.created_at ? formatDate(item.created_at) : "Data não disponível"}
                                </p>
                              </div>
                              <div className="text-right">
                                {selectedCategory === "estoque" ? (
                                  <p className="font-medium">{item.quantidade || 0} unidades</p>
                                ) : (
                                  <p className="font-medium">{formatCurrency(item.valor_total || 0)}</p>
                                )}
                                {item.status_pagamento && (
                                  <Badge variant={item.status_pagamento === "Pago" ? "default" : "destructive"}>
                                    {item.status_pagamento}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-gray-500">Nenhuma transação encontrada para este período.</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
          <BottomNav />
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default AnalisePage
