"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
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

import { createClient } from "@/lib/supabase/client"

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

// Dados simulados para demonstração
const initialMockData = {
  caixa: {
    receitas: [
      { id: 1, descricao: "Venda de Produtos", valor: 15000, data: "2024-01-15", categoria: "Vendas" },
      { id: 2, descricao: "Prestação de Serviços", valor: 8500, data: "2024-01-14", categoria: "Serviços" },
      { id: 3, descricao: "Comissões", valor: 2300, data: "2024-01-13", categoria: "Comissões" },
    ],
    despesas: [
      { id: 1, descricao: "Aluguel", valor: 5000, data: "2024-01-15", categoria: "Fixas" },
      { id: 2, descricao: "Energia Elétrica", valor: 800, data: "2024-01-14", categoria: "Utilidades" },
      { id: 3, descricao: "Material de Escritório", valor: 450, data: "2024-01-13", categoria: "Suprimentos" },
    ],
    comparacao: [
      { periodo: "Janeiro", receitas: 25800, despesas: 6250, saldo: 19550 },
      { periodo: "Dezembro", receitas: 22400, despesas: 5800, saldo: 16600 },
      { periodo: "Novembro", receitas: 28100, despesas: 6100, saldo: 22000 },
    ],
  },
  estoque: {
    entrada: [
      { id: 1, produto: "Produto A", quantidade: 100, valor: 5000, data: "2024-01-15" },
      { id: 2, produto: "Produto B", quantidade: 50, valor: 2500, data: "2024-01-14" },
      { id: 3, produto: "Produto C", quantidade: 75, valor: 3750, data: "2024-01-13" },
    ],
    saida: [
      { id: 1, produto: "Produto A", quantidade: 30, valor: 1500, data: "2024-01-15" },
      { id: 2, produto: "Produto B", quantidade: 20, valor: 1000, data: "2024-01-14" },
      { id: 3, produto: "Produto C", quantidade: 25, valor: 1250, data: "2024-01-13" },
    ],
    comparacao: [
      { produto: "Produto A", estoque: 70, valorUnitario: 50, valorTotal: 3500 },
      { produto: "Produto B", estoque: 30, valorUnitario: 50, valorTotal: 1500 },
      { produto: "Produto C", estoque: 50, valorUnitario: 50, valorTotal: 2500 },
    ],
  },
  clientes: {
    pagos: [
      { id: 1, nome: "João Silva", valor: 15000, status: "Pago", data: "2024-01-15" },
      { id: 2, nome: "Maria Santos", valor: 8500, status: "Pago", data: "2024-01-14" },
      { id: 3, nome: "Pedro Costa", valor: 12300, status: "Pago", data: "2024-01-13" },
    ],
    devedores: [
      { id: 4, nome: "Ana Oliveira", valor: 5000, status: "Devedor", data: "2024-01-10" },
      { id: 5, nome: "Carlos Lima", valor: 3200, status: "Devedor", data: "2024-01-08" },
      { id: 6, nome: "Lucia Ferreira", valor: 7800, status: "Devedor", data: "2024-01-05" },
    ],
    comparacao: [{ totalPagos: 3, totalDevedores: 3, valorPagos: 35800, valorDevedores: 16000 }],
  },
  fornecedores: {
    pagos: [
      { id: 1, nome: "Fornecedor A", valor: 15000, status: "Pago", data: "2024-01-15" },
      { id: 2, nome: "Fornecedor B", valor: 8500, status: "Pago", data: "2024-01-14" },
      { id: 3, nome: "Fornecedor C", valor: 12300, status: "Pago", data: "2024-01-13" },
    ],
    naopagos: [
      { id: 4, nome: "Fornecedor D", valor: 5000, status: "Não Pago", data: "2024-01-10" },
      { id: 5, nome: "Fornecedor E", valor: 3200, status: "Não Pago", data: "2024-01-08" },
      { id: 6, nome: "Fornecedor F", valor: 7800, status: "Não Pago", data: "2024-01-05" },
    ],
    comparacao: [{ totalPagos: 28, totalNaoPagos: 11, valorPagos: 285400, valorNaoPagos: 112800 }],
  },
  transferencias: {
    enviadas: [
      { id: 1, destino: "Conta Poupança", valor: 5000, data: "2024-01-15", tipo: "Transferência Interna" },
      { id: 2, destino: "João Silva", valor: 2500, data: "2024-01-14", tipo: "PIX" },
      { id: 3, destino: "Fornecedor ABC", valor: 8000, data: "2024-01-13", tipo: "TED" },
    ],
    recebidas: [
      { id: 1, origem: "Cliente Premium", valor: 12000, data: "2024-01-15", tipo: "PIX" },
      { id: 2, origem: "Conta Investimento", valor: 3500, data: "2024-01-14", tipo: "Transferência Interna" },
      { id: 3, origem: "Maria Santos", valor: 1800, data: "2024-01-13", tipo: "TED" },
    ],
    comparacao: [
      { periodo: "Janeiro", enviadas: 15500, recebidas: 17300, saldo: 1800 },
      { periodo: "Dezembro", enviadas: 12400, recebidas: 15800, saldo: 3400 },
      { periodo: "Novembro", enviadas: 18100, recebidas: 16200, saldo: -1900 },
    ],
  },
  pagamentos: {
    dinheiro: [
      { id: 1, descricao: "Venda à Vista", tipo: "Receita", valor: 2500, data: "2024-01-15" },
      { id: 2, descricao: "Compra de Material", tipo: "Despesa", valor: 800, data: "2024-01-14" },
      { id: 3, descricao: "Serviço Prestado", tipo: "Receita", valor: 1200, data: "2024-01-13" },
    ],
    cartao: [
      { id: 1, descricao: "Venda Cartão", tipo: "Receita", valor: 8500, data: "2024-01-15" },
      { id: 2, descricao: "Compra Equipamento", tipo: "Despesa", valor: 3200, data: "2024-01-14" },
      { id: 3, descricao: "Assinatura Software", tipo: "Despesa", valor: 450, data: "2024-01-13" },
    ],
    digital: [
      { id: 1, descricao: "PIX Recebido", tipo: "Receita", valor: 5500, data: "2024-01-15" },
      { id: 2, descricao: "Pagamento Online", tipo: "Despesa", valor: 1200, data: "2024-01-14" },
      { id: 3, descricao: "Transferência Digital", tipo: "Receita", valor: 3800, data: "2024-01-13" },
    ],
  },
}

// Helper function to determine if value fields should be hidden
const shouldHideEstoqueValues = (category: Category) => {
  return category === "estoque"
}

export default function AnalisePage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("caixa")
  const [activeTab, setActiveTab] = useState<string>("receitas")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [data, setData] = useState(initialMockData) // Use state for mutable data
  const [supabaseTransactions, setSupabaseTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<{ category: Category; tab: string; id: number } | null>(null)

  const fetchTransactionsFromSupabase = async (category: Category) => {
    setLoading(true)
    try {
      const supabase = createClient()

      // Map categories to their respective Supabase tables
      const tableMapping = {
        caixa: "caixa_transactions",
        estoque: "estoque_movimentacoes",
        clientes: "cliente_transactions",
        fornecedores: "fornecedor_transactions",
        transferencias: "transferencia_transactions",
        pagamentos: "pagamento_transactions",
      }

      const tableName = tableMapping[category]

      const { data: transactions, error } = await supabase
        .from(tableName)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10) // Limit to recent transactions

      if (error) {
        console.error(`[v0] Erro ao buscar transações de ${category}:`, error)
        setSupabaseTransactions([])
      } else {
        console.log(`[v0] Transações de ${category} carregadas:`, transactions?.length || 0)
        setSupabaseTransactions(transactions || [])
      }
    } catch (error) {
      console.error(`[v0] Erro ao conectar com Supabase:`, error)
      setSupabaseTransactions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  // Reset active tab when category changes
  useEffect(() => {
    setActiveTab(config.tabs[0])
  }, [selectedCategory])

  useEffect(() => {
    fetchTransactionsFromSupabase(selectedCategory)
  }, [selectedCategory])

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

  const formatSupabaseTransaction = (transaction: any, category: Category) => {
    const baseFormat = {
      id: transaction.id,
      data: new Date(transaction.created_at).toLocaleDateString("pt-BR"),
    }

    switch (category) {
      case "caixa":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Transação de Caixa",
          valor: transaction.valor_total || 0,
          categoria: transaction.tipo || "Geral",
        }
      case "estoque":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Movimentação de Estoque",
          valor: transaction.valor_total || 0,
          categoria: transaction.tipo || "Movimentação",
        }
      case "clientes":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Transação de Cliente",
          valor: transaction.valor_total || 0,
          categoria: transaction.status_pagamento || "Pendente",
        }
      case "fornecedores":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Transação de Fornecedor",
          valor: transaction.valor_total || 0,
          categoria: transaction.status_pagamento || "Pendente",
        }
      case "transferencias":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Transferência",
          valor: transaction.valor_total || 0,
          categoria: transaction.tipo_transferencia || "Transferência",
        }
      case "pagamentos":
        return {
          ...baseFormat,
          descricao: transaction.nome || "Pagamento",
          valor: transaction.valor_total || 0,
          categoria: transaction.metodo_pagamento || "Pagamento",
        }
      default:
        return baseFormat
    }
  }

  const getCurrentTabTransactions = () => {
    if (loading) return []

    if (supabaseTransactions.length > 0) {
      // Use Supabase data when available
      return supabaseTransactions.map((transaction) => formatSupabaseTransaction(transaction, selectedCategory))
    }

    // Fallback to mock data
    const categoryData = data[selectedCategory] as any
    return categoryData?.[activeTab] || []
  }

  return (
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
            <div className="max-w-7xl mx-auto space-y-4">
              {/* Category Selector */}
              <Card className="shadow-lg border transition-all duration-300" style={{ borderColor: "#D1D5DB" }}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${config.bgColor} rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${config.color}`} />
                      </div>
                      <CardTitle className={`text-xl ${config.color}`}>{config.title}</CardTitle>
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
                  <Select value={selectedCategory} onValueChange={(value: Category) => setSelectedCategory(value)}>
                    <SelectTrigger className="w-full hover:bg-blue-50/30 transition-colors duration-200">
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
              <Card
                className="shadow-lg border flex-1 transition-shadow duration-300"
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

                    {config.tabs.map((tab) => (
                      <TabsContent key={tab} value={tab} className="space-y-4">
                        {selectedCategory === "caixa" && (
                          <>
                            {tab === "receitas" && (
                              <div className="space-y-4">
                                <AnalysisChart
                                  {...getChartProps(tab)}
                                  title="Análise de Receitas"
                                  className="border"
                                  style={{ borderColor: "#D1D5DB" }}
                                />
                                <div className="space-y-2">
                                  <h3 className="text-lg font-semibold text-gray-800">Transações Recentes</h3>
                                  {loading ? (
                                    <div className="flex justify-center items-center p-4">
                                      <div className="text-gray-500">Carregando transações...</div>
                                    </div>
                                  ) : (
                                    getCurrentTabTransactions().map((item) => (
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
                                                className="text-red-500 hover:text-red-600"
                                                onClick={() =>
                                                  setItemToDelete({
                                                    category: selectedCategory,
                                                    tab: activeTab,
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
                                    ))
                                  )}
                                </div>
                              </div>
                            )}
                            {tab === "despesas" && (
                              <div className="space-y-4">
                                <AnalysisChart
                                  {...getChartProps(tab)}
                                  title="Análise de Despesas"
                                  className="border"
                                  style={{ borderColor: "#D1D5DB" }}
                                />
                                <div className="space-y-2">
                                  <h3 className="text-lg font-semibold text-gray-800">Transações Recentes</h3>
                                  {loading ? (
                                    <div className="flex justify-center items-center p-4">
                                      <div className="text-gray-500">Carregando transações...</div>
                                    </div>
                                  ) : (
                                    getCurrentTabTransactions().map((item) => (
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
                                    ))
                                  )}
                                </div>
                              </div>
                            )}
                            {tab === "comparacao" && (
                              <div className="space-y-4">
                                <AnalysisChart
                                  {...getChartProps(tab)}
                                  title="Comparação Receitas vs Despesas"
                                  className="border"
                                  style={{ borderColor: "#D1D5DB" }}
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
                        {selectedCategory !== "caixa" && (
                          <div className="space-y-4">
                            <AnalysisChart
                              {...getChartProps(tab)}
                              title={`Análise de ${config.tabLabels[tab as keyof typeof config.tabLabels]}`}
                              className="border"
                              style={{ borderColor: "#D1D5DB" }}
                            />
                            <div className="space-y-2">
                              <h3 className="text-lg font-semibold text-gray-800">Transações Recentes</h3>
                              {loading ? (
                                <div className="flex justify-center items-center p-4">
                                  <div className="text-gray-500">Carregando transações...</div>
                                </div>
                              ) : (
                                getCurrentTabTransactions().map((item) => (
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
                                        <p className="font-bold text-blue-600">
                                          <AnimatedCounter value={item.valor} prefix="Kz " />
                                        </p>
                                        <Badge variant="secondary">{item.categoria}</Badge>
                                      </div>
                                      <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-red-500 hover:text-red-600"
                                            onClick={() =>
                                              setItemToDelete({
                                                category: selectedCategory,
                                                tab: activeTab,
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
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
