"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { AnalysisChart } from "@/components/analysis-chart"
import { TrendingUp, TrendingDown, Users, Package, CreditCard, ArrowUpDown } from "lucide-react"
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
    icon: TrendingUp,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    tabs: ["receitas", "despesas", "comparacao"],
    tabLabels: { receitas: "Receitas", despesas: "Despesas", comparacao: "Comparação" },
    tabColors: { receitas: "#10b981", despesas: "#ef4444", comparacao: "comparison" },
  },
  estoque: {
    title: "Análise de Estoque",
    icon: Package,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    tabs: ["entrada", "saida", "comparacao"],
    tabLabels: { entrada: "EntradaStock", saida: "SaidaStock", comparacao: "Comparação" },
    tabColors: { entrada: "#10b981", saida: "#ef4444", comparacao: "comparison" },
  },
  clientes: {
    title: "Análise de Clientes",
    icon: Users,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    tabs: ["pagos", "devedores", "comparacao"],
    tabLabels: { pagos: "Pagos", devedores: "Devedores", comparacao: "Comparação" },
    tabColors: { pagos: "#10b981", devedores: "#ef4444", comparacao: "comparison" },
  },
  fornecedores: {
    title: "Análise de Fornecedores",
    icon: TrendingDown,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    tabs: ["pagos", "naopagos", "comparacao"],
    tabLabels: { pagos: "Pagos", naopagos: "Não pagos", comparacao: "Comparação" },
    tabColors: { pagos: "#10b981", naopagos: "#ef4444", comparacao: "comparison" },
  },
  transferencias: {
    title: "Análise de Transferências",
    icon: ArrowUpDown,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    tabs: ["enviadas", "recebidas", "comparacao"],
    tabLabels: { enviadas: "Enviadas", recebidas: "Recebidas", comparacao: "Comparação" },
    tabColors: { enviadas: "#10b981", recebidas: "#ef4444", comparacao: "comparison" },
  },
  pagamentos: {
    title: "Análise de Pagamentos",
    icon: CreditCard,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    tabs: ["dinheiro", "cartao", "digital"],
    tabLabels: { dinheiro: "Dinheiro", cartao: "Cartão de Crédito", digital: "Pagamento Digital" },
    tabColors: { dinheiro: "comparison", cartao: "comparison", digital: "comparison" },
  },
}

const initialEmptyData = {
  caixa: { receitas: [], despesas: [], comparacao: [] },
  estoque: { entrada: [], saida: [], comparacao: [] },
  clientes: { pagos: [], devedores: [], comparacao: [] },
  fornecedores: { pagos: [], naopagos: [], comparacao: [] },
  transferencias: { enviadas: [], recebidas: [], comparacao: [] },
  pagamentos: { dinheiro: [], cartao: [], digital: [] },
}

const formatSupabaseData = (data: any, category: Category) => {
  if (!data) return null

  switch (category) {
    case "caixa":
      return {
        receitas:
          data.receitas?.map((item: any) => ({
            id: item.id,
            descricao: item.nome || item.descricao || "Transação",
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
            categoria: item.tipo || "Receita",
          })) || [],
        despesas:
          data.despesas?.map((item: any) => ({
            id: item.id,
            descricao: item.nome || item.descricao || "Transação",
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
            categoria: item.tipo || "Despesa",
          })) || [],
        comparacao:
          data.comparacao?.map((item: any) => ({
            periodo: item.mes
              ? new Date(item.mes + "-01").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
              : "Atual",
            receitas: item.receitas || 0,
            despesas: item.despesas || 0,
            saldo: (item.receitas || 0) - (item.despesas || 0),
          })) || [],
      }

    case "estoque":
      return {
        entrada:
          data.entrada?.map((item: any) => ({
            id: item.id,
            produto: item.nome || "Produto",
            quantidade: item.quantidade || 0,
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        saida:
          data.saida?.map((item: any) => ({
            id: item.id,
            produto: item.nome || "Produto",
            quantidade: item.quantidade || 0,
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        comparacao:
          data.comparacao?.map((item: any) => ({
            produto: item.produto || "Total",
            estoque: (item.entradas || 0) - (item.saidas || 0),
            valorUnitario: 50,
            valorTotal: ((item.entradas || 0) - (item.saidas || 0)) * 50,
          })) || [],
      }

    case "clientes":
      return {
        pagos:
          data.pagos?.map((item: any) => ({
            id: item.id,
            nome: item.clientes?.nome || item.nome || "Cliente",
            valor: item.valor_total || 0,
            status: "Pago",
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        devedores:
          data.devedores?.map((item: any) => ({
            id: item.id,
            nome: item.clientes?.nome || item.nome || "Cliente",
            valor: item.valor_total || 0,
            status: "Devedor",
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        comparacao:
          data.comparacao?.map((item: any) => ({
            totalPagos: item.pagos || 0,
            totalDevedores: item.devedores || 0,
            valorPagos: item.pagos * 1000,
            valorDevedores: item.devedores * 800,
          })) || [],
      }

    case "fornecedores":
      return {
        pagos:
          data.pagos?.map((item: any) => ({
            id: item.id,
            nome: item.fornecedores?.nome || item.nome || "Fornecedor",
            valor: item.valor_total || 0,
            status: "Pago",
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        naopagos:
          data.naopagos?.map((item: any) => ({
            id: item.id,
            nome: item.fornecedores?.nome || item.nome || "Fornecedor",
            valor: item.valor_total || 0,
            status: "Não Pago",
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        comparacao:
          data.comparacao?.map((item: any) => ({
            totalPagos: item.pagos || 0,
            totalNaoPagos: item.nao_pagos || 0,
            valorPagos: item.pagos * 1200,
            valorNaoPagos: item.nao_pagos * 900,
          })) || [],
      }

    case "transferencias":
      return {
        enviadas:
          data.enviadas?.map((item: any) => ({
            id: item.id,
            destino: item.entidade_destinataria || item.nome || "Destino",
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
            tipo: item.tipo || "Transferência",
          })) || [],
        recebidas:
          data.recebidas?.map((item: any) => ({
            id: item.id,
            origem: item.entidade_destinataria || item.nome || "Origem",
            valor: item.valor_total || 0,
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
            tipo: item.tipo || "Transferência",
          })) || [],
        comparacao:
          data.comparacao?.map((item: any) => ({
            periodo: item.mes
              ? new Date(item.mes + "-01").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
              : "Atual",
            enviadas: item.enviadas || 0,
            recebidas: item.recebidas || 0,
            saldo: (item.recebidas || 0) - (item.enviadas || 0),
          })) || [],
      }

    case "pagamentos":
      return {
        dinheiro:
          data.dinheiro?.map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento em Dinheiro",
            tipo: item.valor_total > 0 ? "Receita" : "Despesa",
            valor: Math.abs(item.valor_total || 0),
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        cartao:
          data.cartao?.map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento no Cartão",
            tipo: item.valor_total > 0 ? "Receita" : "Despesa",
            valor: Math.abs(item.valor_total || 0),
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
        digital:
          data.digital?.map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento Digital",
            tipo: item.valor_total > 0 ? "Receita" : "Despesa",
            valor: Math.abs(item.valor_total || 0),
            data: new Date(item.created_at).toLocaleDateString("pt-BR"),
          })) || [],
      }

    default:
      return data
  }
}

function AnalisePage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("caixa")
  const [activeTab, setActiveTab] = useState<string>("receitas")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [data, setData] = useState(initialEmptyData)
  const [loading, setLoading] = useState(false)
  const [isPageVisible, setIsPageVisible] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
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

  const loadCategoryData = async (category: Category) => {
    console.log(`[v0] [Análise] Iniciando carregamento de dados para categoria: ${category}`)
    setLoading(true)

    try {
      let categoryData

      switch (category) {
        case "caixa":
          console.log(`[v0] [Análise] Buscando dados de caixa...`)
          categoryData = await getCaixaData()
          console.log(`[v0] [Análise] Dados de caixa recebidos:`, categoryData)
          break
        case "estoque":
          console.log(`[v0] [Análise] Buscando dados de estoque...`)
          categoryData = await getEstoqueData()
          console.log(`[v0] [Análise] Dados de estoque recebidos:`, categoryData)
          break
        case "clientes":
          console.log(`[v0] [Análise] Buscando dados de clientes...`)
          categoryData = await getClientesData()
          console.log(`[v0] [Análise] Dados de clientes recebidos:`, categoryData)
          break
        case "fornecedores":
          console.log(`[v0] [Análise] Buscando dados de fornecedores...`)
          categoryData = await getFornecedoresData()
          console.log(`[v0] [Análise] Dados de fornecedores recebidos:`, categoryData)
          break
        case "transferencias":
          console.log(`[v0] [Análise] Buscando dados de transferências...`)
          categoryData = await getTransferenciasData()
          console.log(`[v0] [Análise] Dados de transferências recebidos:`, categoryData)
          break
        case "pagamentos":
          console.log(`[v0] [Análise] Buscando dados de pagamentos...`)
          categoryData = await getPagamentosData()
          console.log(`[v0] [Análise] Dados de pagamentos recebidos:`, categoryData)
          break
        default:
          categoryData = null
      }

      console.log(`[v0] [Análise] Formatando dados para categoria ${category}...`)
      const formattedData = formatSupabaseData(categoryData, category)
      console.log(`[v0] [Análise] Dados formatados:`, formattedData)

      if (formattedData) {
        setData((prev) => {
          const newData = { ...prev, [category]: formattedData }
          console.log(`[v0] [Análise] Estado atualizado para ${category}:`, newData[category])
          return newData
        })
      } else {
        console.log(`[v0] [Análise] Nenhum dado encontrado para ${category}, usando dados vazios`)
        setData((prev) => ({ ...prev, [category]: initialEmptyData[category] }))
      }
    } catch (error) {
      console.error(`[v0] [Análise] Erro ao carregar dados de ${category}:`, error)
      setData((prev) => ({ ...prev, [category]: initialEmptyData[category] }))
    } finally {
      setLoading(false)
      console.log(`[v0] [Análise] Carregamento finalizado para ${category}`)
    }
  }

  const config = categoryConfig[selectedCategory]
  const Icon = config.icon

  const formatDateToInput = (date: Date) => {
    if (!date) return ""
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const day = date.getDate().toString().padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const getChartProps = (tab: string) => {
    const tabColor = config.tabColors[tab as keyof typeof config.tabColors]
    if (tabColor === "comparison") {
      return {
        chartType: "comparison" as const,
        chartColor: "#10b981",
        chartStyle:
          selectedCategory === "estoque"
            ? ("bar" as const)
            : selectedCategory === "clientes" || selectedCategory === "fornecedores"
              ? ("pie" as const)
              : ("line" as const),
      }
    }
    return {
      chartType: "single" as const,
      chartColor: tabColor,
      chartStyle:
        selectedCategory === "estoque"
          ? ("bar" as const)
          : selectedCategory === "clientes" || selectedCategory === "fornecedores"
            ? ("pie" as const)
            : selectedCategory === "transferencias" || selectedCategory === "pagamentos"
              ? ("line" as const)
              : ("area" as const),
    }
  }

  return (
    <ProtectedRoute>
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <TopHeader title="Análise" />

        <div className="flex flex-1 overflow-hidden">
          <div className="hidden lg:block">
            <Sidebar activeTab="analise" />
          </div>

          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-3 sm:px-4 lg:px-6 py-4 pb-16 lg:pb-4 overflow-y-auto">
              <div className="max-w-7xl mx-auto space-y-6">
                <Card
                  className="shadow-lg border transition-all duration-300 bg-white"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${config.bgColor} rounded-xl flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${config.color}`} />
                        </div>
                        <CardTitle className={`text-xl ${config.color}`}>{config.title}</CardTitle>
                        {loading && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                            Carregando dados reais...
                          </div>
                        )}
                      </div>

                      <Input
                        type="date"
                        value={formatDateToInput(selectedDate)}
                        onChange={(e) => {
                          const dateString = e.target.value
                          if (dateString) {
                            setSelectedDate(new Date(dateString))
                          } else {
                            setSelectedDate(new Date())
                          }
                        }}
                        className="w-[200px] justify-start text-left font-normal hover:bg-blue-50/30 transition-colors duration-200 bg-transparent"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={(value: Category) => setSelectedCategory(value)}>
                      <SelectTrigger className="w-full hover:bg-blue-50/30 transition-colors duration-200 border border-gray-300">
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryConfig).map(([key, config]) => {
                          const CategoryIcon = config.icon
                          return (
                            <SelectItem
                              key={key}
                              value={key}
                              className="hover:bg-blue-50/50 transition-colors duration-200"
                            >
                              <div className="flex items-center gap-2">
                                <CategoryIcon className="w-4 h-4" />
                                {config.title}
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                </Card>

                <Card
                  className="shadow-lg border flex-1 transition-shadow duration-300 bg-white"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardContent className="p-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                      <TabsList className="grid w-full grid-cols-3 mb-6 bg-[#2563eb]">
                        {config.tabs.map((tab) => (
                          <TabsTrigger
                            key={tab}
                            value={tab}
                            className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white"
                          >
                            {config.tabLabels[tab as keyof typeof config.tabLabels]}
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      {isPageVisible &&
                        config.tabs.map((tab) => (
                          <TabsContent key={tab} value={tab} className="space-y-4">
                            <div className="space-y-4">
                              <AnalysisChart
                                {...getChartProps(tab)}
                                title={`Análise de ${config.tabLabels[tab as keyof typeof config.tabLabels]}`}
                                className="border bg-white"
                                style={{ borderColor: "#D1D5DB" }}
                                data={
                                  data[selectedCategory]?.[tab as keyof (typeof data)[typeof selectedCategory]] || []
                                }
                              />
                              <div className="space-y-2">
                                <h3 className="text-lg font-semibold text-gray-800">Dados Recentes</h3>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                  {loading ? (
                                    <div className="text-center py-4 text-gray-500">
                                      <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
                                      Carregando dados reais do Supabase...
                                    </div>
                                  ) : data[selectedCategory]?.[tab as keyof (typeof data)[typeof selectedCategory]]
                                      ?.length > 0 ? (
                                    <div className="space-y-2">
                                      <p className="text-sm text-green-600 font-medium">
                                        ✓{" "}
                                        {
                                          data[selectedCategory][tab as keyof (typeof data)[typeof selectedCategory]]
                                            .length
                                        }{" "}
                                        registros carregados do Supabase
                                      </p>
                                      <div className="text-xs text-gray-600">
                                        Última atualização: {new Date().toLocaleTimeString("pt-BR")}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-center py-4 text-gray-500">
                                      <p className="text-sm">Nenhum dado encontrado para esta categoria</p>
                                      <p className="text-xs text-gray-400 mt-1">
                                        Verifique se há dados na tabela correspondente no Supabase
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </TabsContent>
                        ))}
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>

          <div className="lg:hidden">
            <BottomNav activeTab="analise" />
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default AnalisePage
