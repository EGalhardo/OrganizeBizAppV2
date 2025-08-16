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
import { AnimatedCounter } from "@/components/animated-counter"
import { Button } from "@/components/ui/button"
import { analiseService, type AnalysisData, type ChartDataPoint, type DateRange } from "@/lib/analise-service"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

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
  const [itemToDelete, setItemToDelete] = useState<{ category: Category; tab: string; id: number } | null>(null)
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [chartData, setChartData] = useState<{ [key: string]: ChartDataPoint[] }>({})
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  })

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    loadAnalysisData()
  }, [dateRange])

  const loadAnalysisData = async () => {
    try {
      setLoading(true)
      console.log("[v0] Loading analysis data with date range:", dateRange)

      const [
        analysisResult,
        caixaChart,
        estoqueChart,
        clientesChart,
        fornecedoresChart,
        transferenciasChart,
        pagamentosChart,
      ] = await Promise.all([
        analiseService.getAnalysisData(dateRange),
        analiseService.getCaixaChartData(dateRange),
        analiseService.getEstoqueChartData(),
        analiseService.getClientesChartData(),
        analiseService.getFornecedoresChartData(),
        analiseService.getTransferenciasChartData(dateRange),
        analiseService.getPagamentosChartData(dateRange),
      ])

      setAnalysisData(analysisResult)
      setChartData({
        caixa: caixaChart,
        estoque: estoqueChart,
        clientes: clientesChart,
        fornecedores: fornecedoresChart,
        transferencias: transferenciasChart,
        pagamentos: pagamentosChart,
      })

      console.log("[v0] Analysis data loaded successfully:", analysisResult)
    } catch (error) {
      console.error("[v0] Error loading analysis data:", error)
    } finally {
      setLoading(false)
    }
  }

  // Reset active tab when category changes
  useEffect(() => {
    setActiveTab(config.tabs[0])
  }, [selectedCategory])

  const config = categoryConfig[selectedCategory]
  const Icon = config.icon

  // Helper function to format Date to YYYY-MM-DD string for input value
  const formatDateToInput = (date: Date) => {
    return date.toISOString().split("T")[0]
  }

  const getChartProps = (tab: string) => {
    const tabColor = config.tabColors[tab as keyof typeof config.tabColors]
    const realChartData = chartData[selectedCategory] || []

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
        data: realChartData,
        dataKeys: getDataKeys(selectedCategory, tab),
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
      data: realChartData,
      dataKeys: getDataKeys(selectedCategory, tab),
    }
  }

  const getDataKeys = (category: string, tab: string) => {
    const keyMappings = {
      caixa: { primary: "receitas", secondary: "despesas", name: "name" },
      estoque: { primary: "value", name: "name" },
      clientes: { primary: "value", name: "name" },
      fornecedores: { primary: "value", name: "name" },
      transferencias: { primary: "enviadas", secondary: "recebidas", name: "name" },
      pagamentos: { primary: "value", name: "name" },
    }
    return keyMappings[category] || { primary: "value", name: "name" }
  }

  const getKPIData = () => {
    if (!analysisData) return null

    switch (selectedCategory) {
      case "caixa":
        return [
          { label: "Total Receitas", value: analysisData.totalReceitas, trend: "up", color: "text-emerald-600" },
          { label: "Total Despesas", value: analysisData.totalDespesas, trend: "down", color: "text-red-600" },
          {
            label: "Saldo Atual",
            value: analysisData.saldoAtual,
            trend: analysisData.saldoAtual > 0 ? "up" : "down",
            color: analysisData.saldoAtual > 0 ? "text-emerald-600" : "text-red-600",
          },
        ]
      case "estoque":
        return [
          { label: "Total Produtos", value: analysisData.totalEstoque, trend: "up", color: "text-blue-600" },
          { label: "Valor Total", value: analysisData.valorTotalEstoque, trend: "up", color: "text-emerald-600" },
          { label: "Baixo Estoque", value: analysisData.produtosBaixoEstoque, trend: "down", color: "text-red-600" },
        ]
      case "clientes":
        return [
          { label: "Total Clientes", value: analysisData.totalClientes, trend: "up", color: "text-blue-600" },
          { label: "Clientes Pagos", value: analysisData.clientesPagos, trend: "up", color: "text-emerald-600" },
          { label: "Clientes Devedores", value: analysisData.clientesDevedores, trend: "down", color: "text-red-600" },
        ]
      case "fornecedores":
        return [
          { label: "Total Fornecedores", value: analysisData.totalFornecedores, trend: "up", color: "text-blue-600" },
          {
            label: "Fornecedores Pagos",
            value: analysisData.fornecedoresPagos,
            trend: "up",
            color: "text-emerald-600",
          },
          { label: "Não Pagos", value: analysisData.fornecedoresNaoPagos, trend: "down", color: "text-red-600" },
        ]
      case "transferencias":
        return [
          {
            label: "Total Transferências",
            value: analysisData.totalTransferencias,
            trend: "up",
            color: "text-blue-600",
          },
          { label: "Enviadas", value: analysisData.transferenciasEnviadas, trend: "up", color: "text-orange-600" },
          { label: "Recebidas", value: analysisData.transferenciasRecebidas, trend: "up", color: "text-emerald-600" },
        ]
      case "pagamentos":
        return [
          { label: "Total Pagamentos", value: analysisData.totalPagamentos, trend: "up", color: "text-blue-600" },
          { label: "Processados", value: analysisData.pagamentosProcessados, trend: "up", color: "text-emerald-600" },
          { label: "Pendentes", value: analysisData.pagamentosPendentes, trend: "down", color: "text-orange-600" },
        ]
      default:
        return []
    }
  }

  const handleDeleteItem = (category: Category, tab: string, id: number) => {
    setItemToDelete({ category, tab, id })
  }

  const confirmDelete = () => {
    if (!itemToDelete) return

    const { category, tab, id } = itemToDelete
    setData((prevData) => ({
      ...prevData,
      [category]: {
        ...prevData[category],
        [tab]: prevData[category][tab].filter((item: any) => item.id !== id),
      },
    }))
    setItemToDelete(null)
  }

  const shouldHideValueColumn = (category: Category, tab: string) => {
    return (
      (category === "estoque" && tab === "comparacao") ||
      (category === "clientes" && tab === "comparacao") ||
      (category === "fornecedores" && tab === "comparacao") ||
      (category === "transferencias" && tab === "comparacao")
    )
  }

  const handleStartDateChange = (date: string) => {
    setDateRange((prev) => ({ ...prev, startDate: date }))
  }

  const handleEndDateChange = (date: string) => {
    setDateRange((prev) => ({ ...prev, endDate: date }))
  }

  const kpiData = getKPIData()

  return (
    <div className="min-h-screen bg-gray-50">
      <TopHeader />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 pb-20 lg:pb-8">
          <div className="p-4 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Header */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Análise de Dados</h1>
                  <p className="text-gray-600 mt-1">Visualize e analise os dados do seu negócio</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500 mb-1">Data Início</label>
                    <Input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="w-full sm:w-auto"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500 mb-1">Data Fim</label>
                    <Input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="w-full sm:w-auto"
                    />
                  </div>
                  <Button onClick={loadAnalysisData} className="mt-4 sm:mt-5" disabled={loading}>
                    {loading ? "Carregando..." : "Atualizar"}
                  </Button>
                </div>
              </div>

              {/* Category Selection */}
              <Card>
                <CardContent className="p-4">
                  <Select value={selectedCategory} onValueChange={(value: Category) => setSelectedCategory(value)}>
                    <SelectTrigger className="w-full lg:w-64">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryConfig).map(([key, config]) => {
                        const Icon = config.icon
                        return (
                          <SelectItem key={key} value={key}>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              {config.title}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {kpiData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {kpiData.map((kpi, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-600">{kpi.label}</p>
                            <p className={`text-2xl font-bold ${kpi.color}`}>
                              <AnimatedCounter
                                value={kpi.value}
                                prefix={kpi.label.includes("Total") && !kpi.label.includes("Valor") ? "" : "Kz "}
                              />
                            </p>
                          </div>
                          <div className={`p-2 rounded-full ${kpi.trend === "up" ? "bg-emerald-100" : "bg-red-100"}`}>
                            {kpi.trend === "up" ? (
                              <TrendingUp
                                className={`h-4 w-4 ${kpi.trend === "up" ? "text-emerald-600" : "text-red-600"}`}
                              />
                            ) : (
                              <TrendingDown
                                className={`h-4 w-4 ${kpi.trend === "up" ? "text-emerald-600" : "text-red-600"}`}
                              />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Analysis Content */}
              <Card className={`${config.bgColor} border-0`}>
                <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Icon className="h-6 w-6" />
                    {config.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsList className="grid w-full bg-white/50 backdrop-blur-sm border border-white/20 rounded-lg p-1">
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

                    {config.tabs.map((tab) => (
                      <TabsContent key={tab} value={tab} className="space-y-4">
                        {loading ? (
                          <div className="flex justify-center items-center h-64">
                            <div className="text-gray-600">Carregando dados...</div>
                          </div>
                        ) : (
                          <>
                            <AnalysisChart
                              {...getChartProps(tab)}
                              title={`Análise de ${config.tabLabels[tab as keyof typeof config.tabLabels]}`}
                              className="border"
                              style={{ borderColor: "#D1D5DB" }}
                            />

                            <div className="space-y-2">
                              <h3 className="text-lg font-semibold text-gray-800">Dados Recentes</h3>
                              {!chartData[selectedCategory] || chartData[selectedCategory].length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                  <p>Nenhum dado encontrado para o período selecionado.</p>
                                  <p className="text-sm mt-2">Registre transações para ver as análises aqui.</p>
                                </div>
                              ) : (
                                <div className="text-center py-4 text-gray-600">
                                  <p>Dados carregados com sucesso!</p>
                                  <p className="text-sm">Visualize os gráficos acima para análises detalhadas.</p>
                                </div>
                              )}
                            </div>
                          </>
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
      <BottomNav />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza de que deseja excluir este item? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
