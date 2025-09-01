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
import { TrendingUp, TrendingDown, Users, Package, CreditCard, ArrowUpDown, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { AnimatedCounter } from "@/components/animated-counter"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  getCaixaData,
  getEstoqueData,
  getClientesData,
  getFornecedoresData,
  getTransferenciasData,
  getPagamentosData,
  getKPIs,
  getFilteredData,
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

const fallbackMockData = {
  caixa: {
    receitas: [
      {
        id: 1,
        descricao: "Dados não disponíveis",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
        categoria: "Sistema",
      },
    ],
    despesas: [
      {
        id: 1,
        descricao: "Dados não disponíveis",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
        categoria: "Sistema",
      },
    ],
    comparacao: [{ periodo: "Atual", receitas: 0, despesas: 0, saldo: 0 }],
  },
  estoque: {
    entrada: [
      {
        id: 1,
        produto: "Dados não disponíveis",
        quantidade: 0,
        valor: 0,
        data: new Date().toISOString().split("T")[0],
      },
    ],
    saida: [
      {
        id: 1,
        produto: "Dados não disponíveis",
        quantidade: 0,
        valor: 0,
        data: new Date().toISOString().split("T")[0],
      },
    ],
    comparacao: [{ produto: "Sistema", estoque: 0, valorUnitario: 0, valorTotal: 0 }],
  },
  clientes: {
    pagos: [
      {
        id: 1,
        nome: "Dados não disponíveis",
        valor: 0,
        status: "Sistema",
        data: new Date().toISOString().split("T")[0],
      },
    ],
    devedores: [
      {
        id: 1,
        nome: "Dados não disponíveis",
        valor: 0,
        status: "Sistema",
        data: new Date().toISOString().split("T")[0],
      },
    ],
    comparacao: [{ totalPagos: 0, totalDevedores: 0, valorPagos: 0, valorDevedores: 0 }],
  },
  fornecedores: {
    pagos: [
      {
        id: 1,
        nome: "Dados não disponíveis",
        valor: 0,
        status: "Sistema",
        data: new Date().toISOString().split("T")[0],
      },
    ],
    naopagos: [
      {
        id: 1,
        nome: "Dados não disponíveis",
        valor: 0,
        status: "Sistema",
        data: new Date().toISOString().split("T")[0],
      },
    ],
    comparacao: [{ totalPagos: 0, totalNaoPagos: 0, valorPagos: 0, valorNaoPagos: 0 }],
  },
  transferencias: {
    enviadas: [
      {
        id: 1,
        destino: "Dados não disponíveis",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
        tipo: "Sistema",
      },
    ],
    recebidas: [
      {
        id: 1,
        origem: "Dados não disponíveis",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
        tipo: "Sistema",
      },
    ],
    comparacao: [{ periodo: "Atual", enviadas: 0, recebidas: 0, saldo: 0 }],
  },
  pagamentos: {
    dinheiro: [
      {
        id: 1,
        descricao: "Dados não disponíveis",
        tipo: "Sistema",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
      },
    ],
    cartao: [
      {
        id: 1,
        descricao: "Dados não disponíveis",
        tipo: "Sistema",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
      },
    ],
    digital: [
      {
        id: 1,
        descricao: "Dados não disponíveis",
        tipo: "Sistema",
        valor: 0,
        data: new Date().toISOString().split("T")[0],
      },
    ],
  },
}

// Helper function to determine if value fields should be hidden
const shouldHideEstoqueValues = (category: Category) => {
  return category === "estoque"
}

function AnalisePage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("caixa")
  const [activeTab, setActiveTab] = useState<string>("receitas")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [data, setData] = useState<any>({
    caixa: { receitas: [], despesas: [], comparacao: [] },
    estoque: { entrada: [], saida: [], comparacao: [] },
    clientes: { pagos: [], devedores: [], comparacao: [] },
    fornecedores: { pagos: [], naopagos: [], comparacao: [] },
    transferencias: { enviadas: [], recebidas: [], comparacao: [] },
    pagamentos: { dinheiro: [], cartao: [], digital: [] },
  })
  const [itemToDelete, setItemToDelete] = useState<{ category: Category; tab: string; id: number } | null>(null)
  const [realTimeData, setRealTimeData] = useState<any>(null)
  const [kpis, setKPIs] = useState<any>(null)
  const [loading, setLoading] = useState<Record<Category, boolean>>({
    caixa: false,
    estoque: false,
    clientes: false,
    fornecedores: false,
    transferencias: false,
    pagamentos: false,
  })
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    module: "",
    transactionType: "",
  })

  const [isPageVisible, setIsPageVisible] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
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
    loadKPIs()
  }, [])

  useEffect(() => {
    if (filters.startDate || filters.endDate || filters.module || filters.transactionType) {
      applyFilters()
    }
  }, [filters])

  // Reset active tab when category changes
  useEffect(() => {
    setActiveTab(config.tabs[0])
  }, [selectedCategory])

  const transformSupabaseData = (supabaseData: any, category: Category) => {
    if (!supabaseData) return null

    console.log(`[v0] Transforming data for ${category}:`, supabaseData)

    switch (category) {
      case "caixa":
        return {
          receitas: (supabaseData.receitas || []).map((item: any) => ({
            id: item.id,
            descricao: item.nome || item.descricao || "Transação",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            categoria: item.categoria || "Receita",
          })),
          despesas: (supabaseData.despesas || []).map((item: any) => ({
            id: item.id,
            descricao: item.nome || item.descricao || "Transação",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            categoria: item.categoria || "Despesa",
          })),
          comparacao: (supabaseData.comparacao || []).map((item: any) => ({
            periodo: item.mes || "Atual",
            receitas: item.receitas || 0,
            despesas: item.despesas || 0,
            saldo: (item.receitas || 0) - (item.despesas || 0),
          })),
        }

      case "estoque":
        return {
          entrada: (supabaseData.entrada || []).map((item: any) => ({
            id: item.id,
            produto: item.nome || "Produto",
            quantidade: item.quantidade || 0,
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          saida: (supabaseData.saida || []).map((item: any) => ({
            id: item.id,
            produto: item.nome || "Produto",
            quantidade: item.quantidade || 0,
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          comparacao: (supabaseData.comparacao || []).map((item: any) => ({
            produto: item.produto || "Total",
            estoque: (item.entradas || 0) - (item.saidas || 0),
            valorUnitario: 50, // Default value
            valorTotal: ((item.entradas || 0) - (item.saidas || 0)) * 50,
          })),
        }

      case "clientes":
        return {
          pagos: (supabaseData.pagos || []).map((item: any) => ({
            id: item.id,
            nome: item.clientes?.nome || item.nome || "Cliente",
            valor: item.valor_total || 0,
            status: "Pago",
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          devedores: (supabaseData.devedores || []).map((item: any) => ({
            id: item.id,
            nome: item.clientes?.nome || item.nome || "Cliente",
            valor: item.valor_total || 0,
            status: "Devedor",
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          comparacao: (supabaseData.comparacao || []).map((item: any) => ({
            totalPagos: item.pagos || 0,
            totalDevedores: item.devedores || 0,
            valorPagos: item.total_valor || 0,
            valorDevedores: item.total_valor || 0,
          })),
        }

      case "fornecedores":
        return {
          pagos: (supabaseData.pagos || []).map((item: any) => ({
            id: item.id,
            nome: item.fornecedores?.nome || item.nome || "Fornecedor",
            valor: item.valor_total || 0,
            status: "Pago",
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          naopagos: (supabaseData.naopagos || []).map((item: any) => ({
            id: item.id,
            nome: item.fornecedores?.nome || item.nome || "Fornecedor",
            valor: item.valor_total || 0,
            status: "Não Pago",
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          comparacao: (supabaseData.comparacao || []).map((item: any) => ({
            totalPagos: item.pagos || 0,
            totalNaoPagos: item.nao_pagos || 0,
            valorPagos: item.total_devido || 0,
            valorNaoPagos: item.total_devido || 0,
          })),
        }

      case "transferencias":
        return {
          enviadas: (supabaseData.enviadas || []).map((item: any) => ({
            id: item.id,
            destino: item.entidade_destinataria || item.nome || "Destino",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            tipo: item.tipo || "Transferência",
          })),
          recebidas: (supabaseData.recebidas || []).map((item: any) => ({
            id: item.id,
            origem: item.entidade_destinataria || item.nome || "Origem",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            tipo: item.tipo || "Transferência",
          })),
          comparacao: (supabaseData.comparacao || []).map((item: any) => ({
            periodo: item.mes || "Atual",
            enviadas: item.enviadas || 0,
            recebidas: item.recebidas || 0,
            saldo: (item.recebidas || 0) - (item.enviadas || 0),
          })),
        }

      case "pagamentos":
        return {
          dinheiro: (supabaseData.dinheiro || []).map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento",
            tipo: item.tipo || "Receita",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          cartao: (supabaseData.cartao || []).map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento",
            tipo: item.tipo || "Receita",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
          digital: (supabaseData.digital || []).map((item: any) => ({
            id: item.id,
            descricao: item.nome || "Pagamento",
            tipo: item.tipo || "Receita",
            valor: item.valor_total || 0,
            data: item.created_at
              ? new Date(item.created_at).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
          })),
        }

      default:
        return null
    }
  }

  const loadCategoryData = async (category: Category) => {
    console.log(`[v0] Loading data for category: ${category}`)
    setLoading((prev) => ({ ...prev, [category]: true }))

    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Data loading timeout")), 10000),
      )

      let supabaseData

      console.log("[v0] Fetching data for category:", category)
      switch (category) {
        case "caixa":
          console.log("[v0] Calling getCaixaData()")
          supabaseData = await Promise.race([getCaixaData(), timeoutPromise])
          break
        case "estoque":
          console.log("[v0] Calling getEstoqueData()")
          supabaseData = await Promise.race([getEstoqueData(), timeoutPromise])
          break
        case "clientes":
          console.log("[v0] Calling getClientesData()")
          supabaseData = await Promise.race([getClientesData(), timeoutPromise])
          break
        case "fornecedores":
          console.log("[v0] Calling getFornecedoresData()")
          supabaseData = await Promise.race([getFornecedoresData(), timeoutPromise])
          break
        case "transferencias":
          console.log("[v0] Calling getTransferenciasData()")
          supabaseData = await Promise.race([getTransferenciasData(), timeoutPromise])
          break
        case "pagamentos":
          console.log("[v0] Calling getPagamentosData()")
          supabaseData = await Promise.race([getPagamentosData(), timeoutPromise])
          break
        default:
          console.log("[v0] Unknown category:", category)
      }

      console.log(`[v0] Raw Supabase data for ${category}:`, supabaseData)

      const transformedData = transformSupabaseData(supabaseData, category)

      if (transformedData && Object.values(transformedData).some((arr: any) => Array.isArray(arr) && arr.length > 0)) {
        console.log(`[v0] Using real Supabase data for ${category}`)
        setData((prev) => ({ ...prev, [category]: transformedData }))
      } else {
        console.log(`[v0] No valid data from Supabase for ${category}, using fallback`)
        setData((prev) => ({ ...prev, [category]: fallbackMockData[category] }))
      }
    } catch (error) {
      console.error(`[v0] Error loading ${category} data:`, error)
      console.log(`[v0] Using fallback data for ${category} due to error`)
      setData((prev) => ({ ...prev, [category]: fallbackMockData[category] }))
    } finally {
      setLoading((prev) => ({ ...prev, [category]: false }))
    }
  }

  const loadKPIs = async () => {
    console.log("[v0] Loading KPIs data")
    try {
      const kpisData = await getKPIs()
      console.log("[v0] KPIs data received:", kpisData)
      if (kpisData) {
        setKPIs(kpisData)
        console.log("[v0] KPIs updated successfully")
      } else {
        console.log("[v0] No KPIs data received")
      }
    } catch (error) {
      console.error("[v0] Error loading KPIs:", error)
    }
  }

  const applyFilters = async () => {
    console.log("[v0] Applying filters:", filters)
    setLoading((prev) => ({ ...prev, [selectedCategory]: true }))
    try {
      const filteredData = await getFilteredData(filters)
      console.log("[v0] Filtered data received:", filteredData)
      if (filteredData && filteredData.length > 0) {
        const transformedFilteredData = transformSupabaseData(
          {
            receitas: filteredData.filter((item: any) => item.tipo === "Receita"),
            despesas: filteredData.filter((item: any) => item.tipo === "Despesa"),
            comparacao: [],
          },
          "caixa",
        )

        if (transformedFilteredData) {
          setData((prev) => ({ ...prev, [selectedCategory]: transformedFilteredData }))
        }
        console.log("[v0] Filtered data applied successfully")
      } else {
        console.log("[v0] No filtered data received")
      }
    } catch (error) {
      console.error("[v0] Error applying filters:", error)
    } finally {
      setLoading((prev) => ({ ...prev, [selectedCategory]: false }))
    }
  }

  const config = categoryConfig[selectedCategory]
  const Icon = config.icon

  // Helper function to format Date to YYYY-MM-DD string for input value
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
        chartColor: "#10b981", // Default color for comparison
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

  // Function to handle item deletion
  const handleDeleteItem = () => {
    if (itemToDelete) {
      const { category, tab, id } = itemToDelete
      setData((prevData) => {
        const newData = { ...prevData }
        // Ensure we're working with a mutable copy of the nested array
        const currentList = (newData[category] as any)[tab].filter((item: any) => item.id !== id)
        ;(newData[category] as any)[tab] = currentList
        return newData
      })
      setItemToDelete(null) // Reset the item to delete
    }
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

          {/* Main Content - Fixed Height, No Scroll */}
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-3 sm:px-4 lg:px-6 py-4 pb-16 lg:pb-4 overflow-y-auto">
              <div className="max-w-7xl mx-auto space-y-6">
                {/* Category Selector */}
                {/* Adicionando fundo branco ao container Análise de Caixa */}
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
                        {loading[selectedCategory] && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                            Carregando dados do Supabase...
                          </div>
                        )}
                      </div>

                      {/* Date Picker - Replaced with Input type="date" */}
                      <Input
                        type="date"
                        value={formatDateToInput(selectedDate)}
                        onChange={(e) => {
                          const dateString = e.target.value
                          if (dateString) {
                            setSelectedDate(new Date(dateString))
                          } else {
                            setSelectedDate(new Date()) // Or handle as null if empty input is allowed
                          }
                        }}
                        className="w-[200px] justify-start text-left font-normal hover:bg-blue-50/30 transition-colors duration-200 bg-transparent"
                      />
                    </div>
                    <Select
                      value={selectedCategory}
                      onValueChange={(value: Category) => {
                        console.log("[v0] Category changed from", selectedCategory, "to", value)
                        setSelectedCategory(value)
                      }}
                    >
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

                {/* Analysis Content */}
                {/* Adicionando fundo branco ao container Análise de Receitas */}
                <Card
                  className="shadow-lg border flex-1 transition-shadow duration-300 bg-white"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardContent className="p-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                      <TabsList
                        className="grid w-full grid-cols-3 mb-6 bg-[#2563eb]" // Applied background color
                      >
                        {config.tabs.map((tab) => (
                          <TabsTrigger
                            key={tab}
                            value={tab}
                            className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white" // Applied text and active state colors
                          >
                            {config.tabLabels[tab as keyof typeof config.tabLabels]}
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      {loading[selectedCategory] ? (
                        <div className="flex items-center justify-center py-12">
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                            <p className="text-gray-500">Carregando dados do Supabase...</p>
                          </div>
                        </div>
                      ) : (
                        isPageVisible &&
                        config.tabs.map((tab) => (
                          <TabsContent key={tab} value={tab} className="space-y-4">
                            {selectedCategory === "caixa" && (
                              <>
                                {tab === "receitas" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Receitas"
                                      className="border bg-white"
                                      style={{ borderColor: "#D1D5DB" }}
                                      data={data.caixa.receitas}
                                      dataKeys={["valor"]}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Transações Recentes</h3>
                                      {data.caixa.receitas.map((item) => (
                                        <div
                                          key={item.id}
                                          className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <div>
                                            <p className="font-medium text-gray-800">{item.descricao}</p>
                                            <p className="text-sm text-gray-500">{item.data}</p>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <div className="text-right">
                                              <p className="font-bold text-emerald-600">
                                                <AnimatedCounter value={item.valor} prefix="Kz " />
                                              </p>
                                              <Badge
                                                variant="secondary"
                                                className={`transition-colors duration-200 ${
                                                  activeTab === "receitas" ? "bg-green-100 text-green-800" : ""
                                                }`}
                                              >
                                                {item.categoria}
                                              </Badge>
                                            </div>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                  onClick={() =>
                                                    setItemToDelete({ category: "caixa", tab: "receitas", id: item.id })
                                                  }
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    Tem certeza de que deseja eliminar este dado? Esta ação não pode ser
                                                    desfeita.
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                  <AlertDialogAction
                                                    onClick={handleDeleteItem}
                                                    className="bg-red-500 hover:bg-red-600"
                                                  >
                                                    Eliminar
                                                  </AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {tab === "despesas" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Despesas"
                                      className="border bg-white"
                                      style={{ borderColor: "#D1D5DB" }}
                                      data={data.caixa.despesas}
                                      dataKeys={["valor"]}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Transações Recentes</h3>
                                      {data.caixa.despesas.map((item) => (
                                        <div
                                          key={item.id}
                                          className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <div>
                                            <p className="font-medium text-gray-800">{item.descricao}</p>
                                            <p className="text-sm text-gray-500">{item.data}</p>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <div className="text-right">
                                              <p className="font-bold text-red-600">
                                                <AnimatedCounter value={item.valor} prefix="Kz " />
                                              </p>
                                              <Badge
                                                variant="destructive"
                                                className={activeTab === "despesas" ? "bg-red-100 text-red-800" : ""}
                                              >
                                                {item.categoria}
                                              </Badge>
                                            </div>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                  onClick={() =>
                                                    setItemToDelete({ category: "caixa", tab: "despesas", id: item.id })
                                                  }
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    Tem certeza de que deseja eliminar este dado? Esta ação não pode ser
                                                    desfeita.
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                  <AlertDialogAction
                                                    onClick={handleDeleteItem}
                                                    className="bg-red-500 hover:bg-red-600"
                                                  >
                                                    Eliminar
                                                  </AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {tab === "comparacao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Comparação Receitas vs Despesas"
                                      className="border bg-white"
                                      style={{ borderColor: "#D1D5DB" }}
                                      data={data.caixa.comparacao}
                                      dataKeys={["receitas", "despesas"]}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {data.caixa.comparacao.map((item, index) => (
                                        <Card
                                          key={index}
                                          className="border shadow-md transition-all duration-300"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <CardContent className="p-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">{item.periodo}</h4>
                                            <div className="space-y-2">
                                              <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Receitas:</span>
                                                <span className="font-medium text-emerald-600">
                                                  <AnimatedCounter value={item.receitas} prefix="Kz " />
                                                </span>
                                              </div>
                                              <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Despesas:</span>
                                                <span className="font-medium text-red-600">
                                                  <AnimatedCounter value={item.despesas} prefix="Kz " />
                                                </span>
                                              </div>
                                              <div className="flex justify-between border-t pt-2">
                                                <span className="font-medium text-gray-800">Saldo:</span>
                                                <span className="font-bold text-blue-600">
                                                  <AnimatedCounter value={item.saldo} prefix="Kz " />
                                                </span>
                                              </div>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {selectedCategory === "estoque" && (
                              <>
                                {tab === "entrada" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de EntradaStock"
                                      className="border bg-white"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Entradas Recentes</h3>
                                      {data.estoque.entrada.map((item) => (
                                        <div
                                          key={item.id}
                                          className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <div>
                                            <p className="font-medium text-gray-800">{item.produto}</p>
                                            <p className="text-sm text-gray-500">{item.data}</p>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <div className="text-right">
                                              <p className="font-bold text-emerald-600">
                                                <AnimatedCounter
                                                  value={item.quantidade}
                                                  suffix=" unidades"
                                                  formatAsUnits
                                                />
                                              </p>
                                              {!shouldHideEstoqueValues(selectedCategory) && (
                                                <p className="text-sm text-gray-600">
                                                  <AnimatedCounter value={item.valor} prefix="Kz " />
                                                </p>
                                              )}
                                            </div>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                  onClick={() =>
                                                    setItemToDelete({
                                                      category: "estoque",
                                                      tab: "entrada",
                                                      id: item.id,
                                                    })
                                                  }
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    Tem certeza de que deseja eliminar este dado? Esta ação não pode ser
                                                    desfeita.
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                  <AlertDialogAction
                                                    onClick={handleDeleteItem}
                                                    className="bg-red-500 hover:bg-red-600"
                                                  >
                                                    Eliminar
                                                  </AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {tab === "saida" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de SaidaStock"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Saídas Recentes</h3>
                                      {data.estoque.saida.map((item) => (
                                        <div
                                          key={item.id}
                                          className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <div>
                                            <p className="font-medium text-gray-800">{item.produto}</p>
                                            <p className="text-sm text-gray-500">{item.data}</p>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <div className="text-right">
                                              <p className="font-bold text-red-600">
                                                <AnimatedCounter
                                                  value={item.quantidade}
                                                  suffix=" unidades"
                                                  formatAsUnits
                                                />
                                              </p>
                                              {!shouldHideEstoqueValues(selectedCategory) && (
                                                <p className="text-sm text-gray-600">
                                                  <AnimatedCounter value={item.valor} prefix="Kz " />
                                                </p>
                                              )}
                                            </div>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                  onClick={() =>
                                                    setItemToDelete({ category: "estoque", tab: "saida", id: item.id })
                                                  }
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    Tem certeza de que deseja eliminar este dado? Esta ação não pode ser
                                                    desfeita.
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                  <AlertDialogAction
                                                    onClick={handleDeleteItem}
                                                    className="bg-red-500 hover:bg-red-600"
                                                  >
                                                    Eliminar
                                                  </AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {tab === "comparacao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Comparação EntradaStock vs SaidaStock"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {data.estoque.comparacao.map((item, index) => (
                                        <Card
                                          key={index}
                                          className="border shadow-md transition-all duration-300"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <CardContent className="p-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">{item.produto}</h4>
                                            <div className="space-y-2">
                                              <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Estoque:</span>
                                                <span className="font-medium text-blue-600">
                                                  <AnimatedCounter value={item.estoque} suffix=" un" formatAsUnits />
                                                </span>
                                              </div>
                                              {!shouldHideEstoqueValues(selectedCategory) && (
                                                <>
                                                  <div className="flex justify-between">
                                                    <span className="text-sm text-gray-600">Valor Unit.:</span>
                                                    <span className="font-medium text-gray-700">
                                                      <AnimatedCounter value={item.valorUnitario} prefix="Kz " />
                                                    </span>
                                                  </div>
                                                  <div className="flex justify-between border-t pt-2">
                                                    <span className="font-medium text-gray-800">Total:</span>
                                                    <span className="font-bold text-emerald-600">
                                                      <AnimatedCounter value={item.valorTotal} prefix="Kz " />
                                                    </span>
                                                  </div>
                                                </>
                                              )}
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {selectedCategory === "clientes" && (
                              <>
                                {tab === "pagos" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Clientes Pagos"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Clientes Pagos Recentes</h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.clientes.pagos.map((cliente) => (
                                          <div
                                            key={cliente.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{cliente.nome}</p>
                                              <p className="text-sm text-gray-500">{cliente.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-emerald-600">
                                                  <AnimatedCounter value={cliente.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="secondary"
                                                  className={
                                                    activeTab === "pagos"
                                                      ? "bg-green-100 text-green-800"
                                                      : "transition-colors duration-200"
                                                  }
                                                >
                                                  {cliente.status}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "clientes",
                                                        tab: "pagos",
                                                        id: cliente.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "devedores" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Clientes Devedores"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Clientes Devedores</h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.clientes.devedores.map((cliente) => (
                                          <div
                                            key={cliente.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{cliente.nome}</p>
                                              <p className="text-sm text-gray-500">{cliente.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-red-600">
                                                  <AnimatedCounter value={cliente.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="destructive"
                                                  className={activeTab === "devedores" ? "bg-red-100 text-red-800" : ""}
                                                >
                                                  {cliente.status}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "clientes",
                                                        tab: "devedores",
                                                        id: cliente.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "comparacao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Comparação Pagos vs Devedores"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <Card
                                        className="border shadow-md transition-all duration-300"
                                        style={{ borderColor: "#D1D5DB" }}
                                      >
                                        <CardContent className="p-4">
                                          <h4 className="font-semibold text-emerald-600 mb-3">Clientes Pagos</h4>
                                          <div className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Total:</span>
                                              <span className="font-medium text-emerald-600">
                                                <AnimatedCounter
                                                  value={data.clientes.comparacao?.[0]?.totalPagos || 0}
                                                  suffix=" clientes"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Valor:</span>
                                              <span className="font-medium text-emerald-600">
                                                <AnimatedCounter
                                                  value={data.clientes.comparacao?.[0]?.valorPagos || 0}
                                                  prefix="Kz "
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                              <span className="font-medium text-gray-800">Percentual:</span>
                                              <span className="font-bold text-emerald-600">
                                                <AnimatedCounter
                                                  value={
                                                    ((data.clientes.comparacao?.[0]?.totalPagos || 0) /
                                                      ((data.clientes.comparacao?.[0]?.totalPagos || 0) +
                                                        (data.clientes.comparacao?.[0]?.totalDevedores || 0))) *
                                                      100 || 0
                                                  }
                                                  suffix="%"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                      <Card
                                        className="border shadow-md transition-all duration-300"
                                        style={{ borderColor: "#D1D5DB" }}
                                      >
                                        <CardContent className="p-4">
                                          <h4 className="font-semibold text-red-600 mb-3">Clientes Devedores</h4>
                                          <div className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Total:</span>
                                              <span className="font-medium text-red-600">
                                                <AnimatedCounter
                                                  value={data.clientes.comparacao[0].totalDevedores}
                                                  suffix=" clientes"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Valor:</span>
                                              <span className="font-medium text-red-600">
                                                <AnimatedCounter
                                                  value={data.clientes.comparacao[0].valorDevedores}
                                                  prefix="Kz "
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                              <span className="font-medium text-gray-800">Percentual:</span>
                                              <span className="font-bold text-red-600">
                                                <AnimatedCounter
                                                  value={
                                                    ((data.clientes.comparacao?.[0]?.totalDevedores || 0) /
                                                      ((data.clientes.comparacao?.[0]?.totalPagos || 0) +
                                                        (data.clientes.comparacao?.[0]?.totalDevedores || 0))) *
                                                      100 || 0
                                                  }
                                                  suffix="%"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {selectedCategory === "fornecedores" && (
                              <>
                                {tab === "pagos" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Fornecedores Pagos"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Fornecedores Pagos Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.fornecedores.pagos.map((fornecedor) => (
                                          <div
                                            key={fornecedor.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{fornecedor.nome}</p>
                                              <p className="text-sm text-gray-500">{fornecedor.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-emerald-600">
                                                  <AnimatedCounter value={fornecedor.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="secondary"
                                                  className={
                                                    activeTab === "pagos"
                                                      ? "bg-green-100 text-green-800"
                                                      : "transition-colors duration-200"
                                                  }
                                                >
                                                  {fornecedor.status}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "fornecedores",
                                                        tab: "pagos",
                                                        id: fornecedor.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "naopagos" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Fornecedores Não Pagos"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">Fornecedores Não Pagos</h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.fornecedores.naopagos.map((fornecedor) => (
                                          <div
                                            key={fornecedor.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{fornecedor.nome}</p>
                                              <p className="text-sm text-gray-500">{fornecedor.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-red-600">
                                                  <AnimatedCounter value={fornecedor.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="destructive"
                                                  className={activeTab === "naopagos" ? "bg-red-100 text-red-800" : ""}
                                                >
                                                  {fornecedor.status}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "fornecedores",
                                                        tab: "naopagos",
                                                        id: fornecedor.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "comparacao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Comparação Pagos vs Não Pagos"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <Card
                                        className="border shadow-md transition-all duration-300"
                                        style={{ borderColor: "#D1D5DB" }}
                                      >
                                        <CardContent className="p-4">
                                          <h4 className="font-semibold text-emerald-600 mb-3">Fornecedores Pagos</h4>
                                          <div className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Total:</span>
                                              <span className="font-medium text-emerald-600">
                                                <AnimatedCounter
                                                  value={data.fornecedores.comparacao?.[0]?.totalPagos || 0}
                                                  suffix=" fornecedores"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Valor:</span>
                                              <span className="font-medium text-emerald-600">
                                                <AnimatedCounter
                                                  value={data.fornecedores.comparacao?.[0]?.valorPagos || 0}
                                                  prefix="Kz "
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                              <span className="font-medium text-gray-800">Percentual:</span>
                                              <span className="font-bold text-emerald-600">
                                                <AnimatedCounter
                                                  value={
                                                    ((data.fornecedores.comparacao?.[0]?.totalPagos || 0) /
                                                      ((data.fornecedores.comparacao?.[0]?.totalPagos || 0) +
                                                        (data.fornecedores.comparacao?.[0]?.totalNaoPagos || 0))) *
                                                      100 || 0
                                                  }
                                                  suffix="%"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                      <Card
                                        className="border shadow-md transition-all duration-300"
                                        style={{ borderColor: "#D1D5DB" }}
                                      >
                                        <CardContent className="p-4">
                                          <h4 className="font-semibold text-red-600 mb-3">Fornecedores Não Pagos</h4>
                                          <div className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Total:</span>
                                              <span className="font-medium text-red-600">
                                                <AnimatedCounter
                                                  value={data.fornecedores.comparacao[0].totalNaoPagos}
                                                  suffix=" fornecedores"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-gray-600">Valor:</span>
                                              <span className="font-medium text-red-600">
                                                <AnimatedCounter
                                                  value={data.fornecedores.comparacao?.[0]?.valorNaoPagos || 0}
                                                  prefix="Kz "
                                                />
                                              </span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                              <span className="font-medium text-gray-800">Percentual:</span>
                                              <span className="font-bold text-red-600">
                                                <AnimatedCounter
                                                  value={
                                                    ((data.fornecedores.comparacao?.[0]?.totalNaoPagos || 0) /
                                                      ((data.fornecedores.comparacao?.[0]?.totalPagos || 0) +
                                                        (data.fornecedores.comparacao?.[0]?.totalNaoPagos || 0))) *
                                                      100 || 0
                                                  }
                                                  suffix="%"
                                                  formatAsUnits
                                                />
                                              </span>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {selectedCategory === "transferencias" && (
                              <>
                                {tab === "enviadas" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Transferências Enviadas"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Transferências Enviadas Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.transferencias.enviadas.map((transferencia) => (
                                          <div
                                            key={transferencia.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{transferencia.destino}</p>
                                              <p className="text-sm text-gray-500">{transferencia.data}</p>
                                            </div>
                                            <div classNameName="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-emerald-600">
                                                  <AnimatedCounter value={transferencia.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="secondary"
                                                  className={
                                                    activeTab === "enviadas"
                                                      ? "bg-green-100 text-green-800"
                                                      : "transition-colors duration-200"
                                                  }
                                                >
                                                  {transferencia.tipo}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "transferencias",
                                                        tab: "enviadas",
                                                        id: transferencia.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "recebidas" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Transferências Recebidas"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Transferências Recebidas Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.transferencias.recebidas.map((transferencia) => (
                                          <div
                                            key={transferencia.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{transferencia.origem}</p>
                                              <p className="text-sm text-gray-500">{transferencia.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p className="font-bold text-red-600">
                                                  <AnimatedCounter value={transferencia.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant="destructive"
                                                  className={activeTab === "recebidas" ? "bg-red-100 text-red-800" : ""}
                                                >
                                                  {transferencia.tipo}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "transferencias",
                                                        tab: "recebidas",
                                                        id: transferencia.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "comparacao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Comparação Enviadas vs Recebidas"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {data.transferencias.comparacao.map((item, index) => (
                                        <Card
                                          key={index}
                                          className="border shadow-md transition-all duration-300"
                                          style={{ borderColor: "#D1D5DB" }}
                                        >
                                          <CardContent className="p-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">{item.periodo}</h4>
                                            <div className="space-y-2">
                                              <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Enviadas:</span>
                                                <span className="font-medium text-emerald-600">
                                                  <AnimatedCounter value={item.enviadas} prefix="Kz " />
                                                </span>
                                              </div>
                                              <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Recebidas:</span>
                                                <span className="font-medium text-red-600">
                                                  <AnimatedCounter value={item.recebidas} prefix="Kz " />
                                                </span>
                                              </div>
                                              <div className="flex justify-between border-t pt-2">
                                                <span className="font-medium text-gray-800">Saldo:</span>
                                                <span
                                                  className={`font-bold ${item.saldo >= 0 ? "text-blue-600" : "text-red-600"}`}
                                                >
                                                  <AnimatedCounter value={item.saldo} prefix="Kz " />
                                                </span>
                                              </div>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {selectedCategory === "pagamentos" && (
                              <>
                                {tab === "dinheiro" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Pagamentos em Dinheiro"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Transações em Dinheiro Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.pagamentos.dinheiro.map((pagamento) => (
                                          <div
                                            key={pagamento.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{pagamento.descricao}</p>
                                              <p className="text-sm text-gray-500">{pagamento.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p
                                                  className={`font-bold ${pagamento.tipo === "Receita" ? "text-emerald-600" : "text-red-600"}`}
                                                >
                                                  <AnimatedCounter value={pagamento.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant={pagamento.tipo === "Receita" ? "secondary" : "destructive"}
                                                  className={
                                                    activeTab === "dinheiro"
                                                      ? "bg-green-100 text-green-800"
                                                      : pagamento.tipo === "Receita"
                                                        ? "transition-colors duration-200"
                                                        : ""
                                                  }
                                                >
                                                  {pagamento.tipo}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "pagamentos",
                                                        tab: "dinheiro",
                                                        id: pagamento.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "cartao" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Pagamentos no Cartão de Crédito"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Transações no Cartão Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.pagamentos.cartao.map((pagamento) => (
                                          <div
                                            key={pagamento.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{pagamento.descricao}</p>
                                              <p className="text-sm text-gray-500">{pagamento.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p
                                                  className={`font-bold ${pagamento.tipo === "Receita" ? "text-emerald-600" : "text-red-600"}`}
                                                >
                                                  <AnimatedCounter value={pagamento.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant={pagamento.tipo === "Receita" ? "secondary" : "destructive"}
                                                  className={
                                                    activeTab === "cartao"
                                                      ? "bg-red-100 text-red-800"
                                                      : pagamento.tipo === "Receita"
                                                        ? "transition-colors duration-200"
                                                        : ""
                                                  }
                                                >
                                                  {pagamento.tipo}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "pagamentos",
                                                        tab: "cartao",
                                                        id: pagamento.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {tab === "digital" && (
                                  <div className="space-y-4">
                                    <AnalysisChart
                                      {...getChartProps(tab)}
                                      title="Análise de Pagamentos Digitais"
                                      className="border"
                                      style={{ borderColor: "#D1D5DB" }}
                                    />
                                    <div className="space-y-2">
                                      <h3 className="text-lg font-semibold text-gray-800">
                                        Transações Digitais Recentes
                                      </h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {data.pagamentos.digital.map((pagamento) => (
                                          <div
                                            key={pagamento.id}
                                            className="flex justify-between items-center p-3 bg-white rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                                            style={{ borderColor: "#D1D5DB" }}
                                          >
                                            <div>
                                              <p className="font-medium text-gray-800">{pagamento.descricao}</p>
                                              <p className="text-sm text-gray-500">{pagamento.data}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <div className="text-right">
                                                <p
                                                  className={`font-bold ${pagamento.tipo === "Receita" ? "text-emerald-600" : "text-red-600"}`}
                                                >
                                                  <AnimatedCounter value={pagamento.valor} prefix="Kz " />
                                                </p>
                                                <Badge
                                                  variant={pagamento.tipo === "Receita" ? "secondary" : "destructive"}
                                                  className={
                                                    pagamento.tipo === "Receita" ? "transition-colors duration-200" : ""
                                                  }
                                                >
                                                  {pagamento.tipo}
                                                </Badge>
                                              </div>
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600" // Changed from text-gray-400
                                                    onClick={() =>
                                                      setItemToDelete({
                                                        category: "pagamentos",
                                                        tab: "digital",
                                                        id: pagamento.id,
                                                      })
                                                    }
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Tem certeza de que deseja eliminar este dado? Esta ação não pode
                                                      ser desfeita.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction
                                                      onClick={handleDeleteItem}
                                                      className="bg-red-500 hover:bg-red-600"
                                                    >
                                                      Eliminar
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </TabsContent>
                        ))
                      )}
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="analise" />
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default AnalisePage
