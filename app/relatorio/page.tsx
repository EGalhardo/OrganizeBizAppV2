"use client"
import { useState, useEffect, useCallback } from "react"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { AnalysisChart } from "@/components/analysis-chart"
import { ExportDialog } from "@/components/dialogs/export-dialog"
import { EnhancedExportDialog } from "@/components/dialogs/enhanced-export-dialog"
import { ReportPreviewDialog } from "@/components/dialogs/report-preview-dialog"
import { ScheduleReportDialog } from "@/components/dialogs/schedule-report-dialog"
import { AdvancedFilters } from "@/components/advanced-filters"
import { AnimatedCounter } from "@/components/animated-counter"
import {
  getConsolidatedReportData,
  getCustomKPIs,
  getChartData,
  getScheduledReports,
  type ReportFilters,
} from "@/lib/supabase-reports"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Download,
  FileText,
  Package,
  Users,
  Truck,
  ArrowUpDown,
  Calendar,
  Clock,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ProtectedRoute } from "@/components/auth-guard"

type Category = "caixa" | "estoque" | "clientes" | "fornecedores" | "transferencias" | "pagamentos"

const categoryConfig = {
  caixa: {
    title: "Relatório de Caixa",
    icon: DollarSign,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  estoque: {
    title: "Relatório de Estoque",
    icon: Package,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  clientes: {
    title: "Relatório de Clientes",
    icon: Users,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  fornecedores: {
    title: "Relatório de Fornecedores",
    icon: Truck,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  transferencias: {
    title: "Relatório de Transferências",
    icon: ArrowUpDown,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
  pagamentos: {
    title: "Relatório de Pagamentos",
    icon: CreditCard,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
  },
}

// Dados simulados para demonstração
const mockReportData = {
  hoje: {
    caixa: {
      resumo: {
        receitas: 12500,
        despesas: 3200,
        saldo: 9300,
        transacoes: 15,
      },
      entradas: [
        { id: 1, descricao: "Venda de Produtos", valor: 8500, hora: "14:30", categoria: "Vendas" },
        { id: 2, descricao: "Prestação de Serviços", valor: 4000, hora: "10:15", categoria: "Serviços" },
      ],
      saidas: [
        { id: 1, descricao: "Compra de Material", valor: 2200, hora: "16:45", categoria: "Suprimentos" },
        { id: 2, descricao: "Pagamento de Conta", valor: 1000, hora: "09:30", categoria: "Contas" },
      ],
      pagamentos: {
        dinheiro: 6500,
        cartao: 4200,
        transferencia: 1800,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Venda - Cliente João", valor: 1500, tipo: "receita", hora: "16:20" },
        { id: 2, descricao: "Compra - Fornecedor ABC", valor: -800, tipo: "despesa", hora: "15:45" },
        { id: 3, descricao: "Venda - Cliente Maria", valor: 2200, tipo: "receita", hora: "14:30" },
        { id: 4, descricao: "Pagamento - Energia", valor: -450, tipo: "despesa", hora: "13:15" },
        { id: 5, descricao: "Venda - Cliente Pedro", valor: 3200, tipo: "receita", hora: "11:20" },
      ],
      chartData: [
        { name: "Jan", receitas: 15000, despesas: 8000 },
        { name: "Fev", receitas: 18000, despesas: 9500 },
        { name: "Mar", receitas: 22000, despesas: 11000 },
        { name: "Abr", receitas: 19000, despesas: 8500 },
        { name: "Mai", receitas: 25000, despesas: 12000 },
        { name: "Jun", receitas: 28000, despesas: 13500 },
      ],
    },
    estoque: {
      resumo: {
        entradas: 150,
        saidas: 89,
        saldo: 61,
        transacoes: 12,
      },
      entradas: [
        { id: 1, descricao: "Compra de Produtos", valor: 150, hora: "09:30", categoria: "Entrada" },
        { id: 2, descricao: "Devolução Cliente", valor: 25, hora: "14:15", categoria: "Devolução" },
      ],
      saidas: [
        { id: 1, descricao: "Venda Produtos", valor: 89, hora: "16:20", categoria: "Venda" },
        { id: 2, descricao: "Perda/Avaria", valor: 5, hora: "11:45", categoria: "Perda" },
      ],
      pagamentos: {
        dinheiro: 85,
        cartao: 42,
        transferencia: 23,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Entrada - Produto A", valor: 50, tipo: "entrada", hora: "16:20" },
        { id: 2, descricao: "Saída - Produto B", valor: -30, tipo: "saida", hora: "15:45" },
        { id: 3, descricao: "Entrada - Produto C", valor: 25, tipo: "entrada", hora: "14:30" },
        { id: 4, descricao: "Saída - Produto D", valor: -15, tipo: "saida", hora: "13:15" },
        { id: 5, descricao: "Entrada - Produto E", valor: 40, tipo: "entrada", hora: "11:20" },
      ],
      chartData: [
        { name: "Produto A", entradas: 120, saidas: 85 },
        { name: "Produto B", entradas: 95, saidas: 70 },
        { name: "Produto C", entradas: 150, saidas: 110 },
        { name: "Produto D", entradas: 80, saidas: 45 },
        { name: "Produto E", entradas: 200, saidas: 160 },
        { name: "Produto F", entradas: 75, saidas: 50 },
      ],
    },
    clientes: {
      resumo: {
        vendas: 18500,
        recebimentos: 15200,
        pendente: 3300,
        transacoes: 22,
      },
      entradas: [
        { id: 1, descricao: "Venda - João Silva", valor: 8500, hora: "14:30", categoria: "Venda" },
        { id: 2, descricao: "Pagamento - Maria Santos", valor: 4000, hora: "10:15", categoria: "Pagamento" },
      ],
      saidas: [
        { id: 1, descricao: "Devolução - Pedro Costa", valor: 1200, hora: "16:45", categoria: "Devolução" },
        { id: 2, descricao: "Desconto - Ana Lima", valor: 300, hora: "09:30", categoria: "Desconto" },
      ],
      pagamentos: {
        dinheiro: 8500,
        cartao: 6200,
        transferencia: 3800,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Venda - Cliente João", valor: 1500, tipo: "venda", hora: "16:20" },
        { id: 2, descricao: "Pagamento - Cliente Maria", valor: 800, tipo: "pagamento", hora: "15:45" },
        { id: 3, descricao: "Venda - Cliente Pedro", valor: 2200, tipo: "venda", hora: "14:30" },
        { id: 4, descricao: "Devolução - Cliente Ana", valor: -450, tipo: "devolucao", hora: "13:15" },
        { id: 5, descricao: "Venda - Cliente Carlos", valor: 3200, tipo: "venda", hora: "11:20" },
      ],
      chartData: [
        { name: "João Silva", vendas: 25000, devolucoes: 2000 },
        { name: "Maria Santos", vendas: 18000, devolucoes: 1500 },
        { name: "Pedro Costa", vendas: 32000, devolucoes: 3200 },
        { name: "Ana Lima", vendas: 15000, devolucoes: 800 },
        { name: "Carlos Souza", vendas: 28000, devolucoes: 2500 },
        { name: "Outros", vendas: 45000, devolucoes: 4000 },
      ],
    },
    fornecedores: {
      resumo: {
        compras: 8500,
        pagamentos: 7200,
        pendente: 1300,
        transacoes: 18,
      },
      entradas: [
        { id: 1, descricao: "Compra - Fornecedor ABC", valor: 5500, hora: "09:30", categoria: "Compra" },
        { id: 2, descricao: "Compra - Fornecedor XYZ", valor: 3000, hora: "14:15", categoria: "Compra" },
      ],
      saidas: [
        { id: 1, descricao: "Pagamento - Fornecedor ABC", valor: 4200, hora: "16:20", categoria: "Pagamento" },
        { id: 2, descricao: "Pagamento - Fornecedor XYZ", valor: 3000, hora: "11:45", categoria: "Pagamento" },
      ],
      pagamentos: {
        dinheiro: 3200,
        cartao: 2500,
        transferencia: 2800,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Compra - Fornecedor A", valor: -1500, tipo: "compra", hora: "16:20" },
        { id: 2, descricao: "Pagamento - Fornecedor B", valor: -800, tipo: "pagamento", hora: "15:45" },
        { id: 3, descricao: "Compra - Fornecedor C", valor: -2200, tipo: "compra", hora: "14:30" },
        { id: 4, descricao: "Pagamento - Fornecedor D", valor: -450, tipo: "pagamento", hora: "13:15" },
        { id: 5, descricao: "Compra - Fornecedor E", valor: -3200, tipo: "compra", hora: "11:20" },
      ],
      chartData: [
        { name: "Fornecedor ABC", compras: 35000, pagamentos: 32000 },
        { name: "Fornecedor XYZ", compras: 28000, pagamentos: 25000 },
        { name: "Fornecedor 123", compras: 22000, pagamentos: 20000 },
        { name: "Fornecedor DEF", compras: 18000, pagamentos: 15000 },
        { name: "Fornecedor GHI", compras: 15000, pagamentos: 14000 },
        { name: "Outros", compras: 25000, pagamentos: 22000 },
      ],
    },
    pagamentos: {
      resumo: {
        recebidos: 15200,
        enviados: 7200,
        saldo: 8000,
        transacoes: 28,
      },
      entradas: [
        { id: 1, descricao: "Recebimento - Cliente João", valor: 8500, hora: "14:30", categoria: "Recebimento" },
        { id: 2, descricao: "Recebimento - Cliente Maria", valor: 4000, hora: "10:15", categoria: "Recebimento" },
      ],
      saidas: [
        { id: 1, descricao: "Pagamento - Fornecedor ABC", valor: 4200, hora: "16:45", categoria: "Pagamento" },
        { id: 2, descricao: "Pagamento - Conta Energia", valor: 1000, hora: "09:30", categoria: "Conta" },
      ],
      pagamentos: {
        dinheiro: 8500,
        cartao: 6200,
        transferencia: 7500,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Recebimento - Cliente João", valor: 1500, tipo: "recebimento", hora: "16:20" },
        { id: 2, descricao: "Pagamento - Fornecedor ABC", valor: -800, tipo: "pagamento", hora: "15:45" },
        { id: 3, descricao: "Recebimento - Cliente Maria", valor: 2200, tipo: "recebimento", hora: "14:30" },
        { id: 4, descricao: "Pagamento - Conta Água", valor: -450, tipo: "pagamento", hora: "13:15" },
        { id: 5, descricao: "Recebimento - Cliente Pedro", valor: 3200, tipo: "recebimento", hora: "11:20" },
      ],
      chartData: [
        { name: "Jan", recebimentos: 45000, pagamentos: 32000 },
        { name: "Fev", recebimentos: 52000, pagamentos: 38000 },
        { name: "Mar", recebimentos: 48000, pagamentos: 35000 },
        { name: "Abr", recebimentos: 55000, pagamentos: 42000 },
        { name: "Mai", recebimentos: 60000, pagamentos: 45000 },
        { name: "Jun", recebimentos: 58000, pagamentos: 40000 },
      ],
    },
    transferencias: {
      resumo: {
        enviadas: 12500,
        recebidas: 8200,
        saldo: -4300,
        transacoes: 15,
      },
      entradas: [
        { id: 1, descricao: "Transferência Recebida - Banco A", valor: 5500, hora: "09:30", categoria: "Recebida" },
        { id: 2, descricao: "Depósito - Conta Corrente", valor: 2700, hora: "14:15", categoria: "Depósito" },
      ],
      saidas: [
        { id: 1, descricao: "Transferência Enviada - Banco B", valor: 8200, hora: "16:20", categoria: "Enviada" },
        { id: 2, descricao: "Saque - Conta Poupança", valor: 4300, hora: "11:45", categoria: "Saque" },
      ],
      pagamentos: {
        dinheiro: 2500,
        cartao: 1800,
        transferencia: 8200,
      },
      ultimasTransacoes: [
        { id: 1, descricao: "Transferência - Banco A", valor: 1500, tipo: "recebida", hora: "16:20" },
        { id: 2, descricao: "Transferência - Banco B", valor: -800, tipo: "enviada", hora: "15:45" },
        { id: 3, descricao: "Depósito - Conta", valor: 2200, tipo: "deposito", hora: "14:30" },
        { id: 4, descricao: "Saque - Conta", valor: -450, tipo: "saque", hora: "13:15" },
        { id: 5, descricao: "Transferência - Banco C", valor: 3200, tipo: "recebida", hora: "11:20" },
      ],
      chartData: [
        { name: "Banco A", recebidas: 25000, enviadas: 18000 },
        { name: "Banco B", recebidas: 32000, enviadas: 28000 },
        { name: "Banco C", recebidas: 18000, enviadas: 22000 },
        { name: "Banco D", recebidas: 15000, enviadas: 12000 },
        { name: "Conta Poupança", recebidas: 8000, enviadas: 15000 },
        { name: "Outros", recebidas: 12000, enviadas: 8000 },
      ],
    },
  },
}

function RelatorioPage() {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [selectedCategory, setSelectedCategory] = useState<Category>("caixa")
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [enhancedExportDialogOpen, setEnhancedExportDialogOpen] = useState(false)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState<"excel" | "pdf">("excel")

  const [reportData, setReportData] = useState<any>(null)
  const [kpiData, setKpiData] = useState<any>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [scheduledReports, setScheduledReports] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState<ReportFilters>({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 dias atrás
    endDate: new Date().toISOString().split("T")[0],
    category: selectedCategory,
  })

  const loadReportData = useCallback(async () => {
    setIsLoading(true)
    try {
      console.log("[v0] Carregando dados do relatório com filtros:", filters)

      const [consolidatedData, kpis, chart] = await Promise.all([
        getConsolidatedReportData(filters),
        getCustomKPIs(filters),
        getChartData(filters),
      ])

      console.log("[v0] Dados consolidados recebidos:", consolidatedData)
      console.log("[v0] KPIs calculados:", kpis)

      const transformedData = transformSupabaseDataToReportFormat(consolidatedData, selectedCategory)

      setReportData(transformedData)
      setKpiData(kpis)
      setChartData(chart)
    } catch (error) {
      console.error("Erro ao carregar dados do relatório:", error)
      // Fallback para dados mock em caso de erro
      setReportData(mockReportData.hoje[selectedCategory])
      setKpiData(mockReportData.hoje[selectedCategory].resumo)
    } finally {
      setIsLoading(false)
    }
  }, [filters, selectedCategory])

  const loadScheduledReports = async () => {
    try {
      const reports = await getScheduledReports()
      setScheduledReports(reports)
    } catch (error) {
      console.error("Erro ao carregar relatórios agendados:", error)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadReportData()
    loadScheduledReports()
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      console.log("[v0] Carregando dados do relatório com filtros:", {
        startDate: filters.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        endDate: filters.endDate || selectedDate,
        category: selectedCategory,
      })

      const newFilters = {
        ...filters,
        category: selectedCategory,
        startDate: filters.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        endDate: filters.endDate || selectedDate,
      }

      // Evita loops comparando apenas valores relevantes
      const filtersChanged =
        newFilters.category !== filters.category ||
        newFilters.startDate !== filters.startDate ||
        newFilters.endDate !== filters.endDate

      if (filtersChanged) {
        setFilters(newFilters)
        loadReportData()
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [filters])

  useEffect(() => {
    // Intercepta e suprime o erro ResizeObserver
    const handleResizeObserverError = (e: ErrorEvent) => {
      if (e.message && e.message.includes("ResizeObserver loop")) {
        e.preventDefault()
        e.stopImmediatePropagation()
        return false
      }
    }

    // Intercepta erros não capturados
    const handleUnhandledRejection = (e: PromiseRejectionEvent) => {
      if (e.reason && e.reason.message && e.reason.message.includes("ResizeObserver loop")) {
        e.preventDefault()
        return false
      }
    }

    // Sobrescreve o ResizeObserver global para prevenir loops
    const OriginalResizeObserver = window.ResizeObserver
    window.ResizeObserver = class extends OriginalResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        const wrappedCallback: ResizeObserverCallback = (entries, observer) => {
          window.requestAnimationFrame(() => {
            try {
              callback(entries, observer)
            } catch (error) {
              // Suprime erros de ResizeObserver loop
              if (error instanceof Error && error.message.includes("ResizeObserver loop")) {
                return
              }
              throw error
            }
          })
        }
        super(wrappedCallback)
      }
    }

    window.addEventListener("error", handleResizeObserverError, true)
    window.addEventListener("unhandledrejection", handleUnhandledRejection, true)

    return () => {
      window.removeEventListener("error", handleResizeObserverError, true)
      window.removeEventListener("unhandledrejection", handleUnhandledRejection, true)
      window.ResizeObserver = OriginalResizeObserver
    }
  }, [])

  const handleExportReport = () => {
    setEnhancedExportDialogOpen(true)
  }

  const handleScheduleReport = () => {
    setScheduleDialogOpen(true)
  }

  const handleExport = (format: "excel" | "pdf") => {
    setSelectedFormat(format)
    setExportDialogOpen(false)
    setPreviewDialogOpen(true)
  }

  const handleConfirmExport = () => {
    console.log("Exportando relatório para:", selectedDate, selectedCategory, "em formato:", selectedFormat)
    console.log("Dados do relatório:", reportData)
    console.log("Filtros aplicados:", filters)

    if (selectedFormat === "excel") {
      console.log("Exportando para Excel...")
    } else if (selectedFormat === "pdf") {
      console.log("Exportando para PDF...")
    }
  }

  const handleFiltersChange = (newFilters: ReportFilters) => {
    setFilters(newFilters)
  }

  const handleApplyFilters = () => {
    loadReportData()
  }

  const handleClearFilters = () => {
    const clearedFilters: ReportFilters = {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T")[0],
      category: selectedCategory,
    }
    setFilters(clearedFilters)
  }

  const handleReportScheduled = () => {
    loadScheduledReports()
  }

  const transformSupabaseDataToReportFormat = (supabaseData: any, category: Category) => {
    console.log("[v0] Transforming data for category:", category, "Data:", supabaseData)
    const mockTemplate = mockReportData.hoje[category]

    if (!supabaseData || !supabaseData[category] || supabaseData[category].length === 0) {
      console.log("[v0] No data found for category:", category, "Using empty template")
      return {
        ...mockTemplate,
        entradas: [],
        saidas: [],
        ultimasTransacoes: [],
        pagamentos: {
          dinheiro: 0,
          cartao: 0,
          transferencia: 0,
        },
        resumo: {
          ...mockTemplate.resumo,
          receitas: 0,
          despesas: 0,
          saldo: 0,
          transacoes: 0,
        },
      }
    }

    const categoryData = supabaseData[category]
    console.log("[v0] Processing category data:", categoryData.length, "items")

    const getEntradas = (data: any[], cat: Category) => {
      switch (cat) {
        case "caixa":
          return data.filter((item) => item.tipo === "Receita")
        case "estoque":
          return data.filter((item) => item.tipo === "EntradaStock")
        case "clientes":
          return data.filter((item) => item.tipo_transacao === "venda" || item.tipo === "Venda")
        case "fornecedores":
          return data.filter((item) => item.tipo_transacao === "compra" || item.tipo === "Compra")
        case "transferencias":
          return data.filter((item) => item.entidade_destinataria === "Empresa")
        case "pagamentos":
          return data.filter((item) => item.metodo_pagamento === "dinheiro" || item.metodo_pagamento === "Dinheiro")
        default:
          return data
      }
    }

    const getSaidas = (data: any[], cat: Category) => {
      switch (cat) {
        case "caixa":
          return data.filter((item) => item.tipo === "Despesa")
        case "estoque":
          return data.filter((item) => item.tipo === "SaidaStock")
        case "clientes":
          return data.filter((item) => item.tipo_transacao === "devolucao" || item.tipo === "Devolução")
        case "fornecedores":
          return data.filter((item) => item.tipo_transacao === "pagamento" || item.tipo === "Pagamento")
        case "transferencias":
          return data.filter((item) => item.entidade_destinataria !== "Empresa")
        case "pagamentos":
          return data.filter((item) => item.metodo_pagamento === "cartao" || item.metodo_pagamento === "Cartão")
        default:
          return []
      }
    }

    const entradas = getEntradas(categoryData, category)
    const saidas = getSaidas(categoryData, category)

    console.log("[v0] Filtered data - Entradas:", entradas.length, "Saidas:", saidas.length)

    return {
      ...mockTemplate,
      entradas: entradas.map((item: any, index: number) => ({
        id: item.id || index,
        descricao: item.descricao || item.nome || `${category} ${index + 1}`,
        valor: item.valor_total || item.valor || 0,
        hora: item.created_at
          ? new Date(item.created_at).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "00:00",
        categoria: item.tipo || item.categoria || "Geral",
      })),
      saidas: saidas.map((item: any, index: number) => ({
        id: item.id || index,
        descricao: item.descricao || item.nome || `${category} ${index + 1}`,
        valor: item.valor_total || item.valor || 0,
        hora: item.created_at
          ? new Date(item.created_at).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "00:00",
        categoria: item.tipo || item.categoria || "Geral",
      })),
      ultimasTransacoes: categoryData.slice(0, 10).map((item: any, index: number) => ({
        id: item.id || index,
        descricao: item.descricao || item.nome || `Transação ${index + 1}`,
        valor: item.valor_total || item.valor || 0,
        tipo: item.tipo || "Receita",
        hora: item.created_at
          ? new Date(item.created_at).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "00:00",
      })),
      pagamentos: {
        dinheiro: categoryData
          .filter((item: any) => item.metodo_pagamento === "Dinheiro")
          .reduce((sum: number, item: any) => sum + (item.valor_total || 0), 0),
        cartao: categoryData
          .filter((item: any) => item.metodo_pagamento === "Cartão")
          .reduce((sum: number, item: any) => sum + (item.valor_total || 0), 0),
        transferencia: categoryData
          .filter((item: any) => item.metodo_pagamento === "Digital" || item.metodo_pagamento === "Transferência")
          .reduce((sum: number, item: any) => sum + (item.valor_total || 0), 0),
      },
    }
  }

  const data = reportData || mockReportData.hoje[selectedCategory] || mockReportData.hoje.caixa
  const resumoData = kpiData?.[selectedCategory] || data.resumo
  const currentChartData = chartData.length > 0 ? chartData : data.chartData

  const safeData = {
    ...data,
    entradas: data.entradas || [],
    saidas: data.saidas || [],
    ultimasTransacoes: data.ultimasTransacoes || [],
    isRealData: data.entradas?.length > 0 || data.saidas?.length > 0 || data.ultimasTransacoes?.length > 0,
  }

  const getResumoLabels = (category: Category) => {
    switch (category) {
      case "caixa":
        return { label1: "Receitas", label2: "Despesas", label3: "Saldo", label4: "Transações" }
      case "estoque":
        return { label1: "Entradas", label2: "Saídas", label3: "Saldo", label4: "Transações" }
      case "clientes":
        return { label1: "Vendas", label2: "Recebimentos", label3: "Pendente", label4: "Transações" }
      case "fornecedores":
        return { label1: "Compras", label2: "Pagamentos", label3: "Pendente", label4: "Transações" }
      case "pagamentos":
        return { label1: "Recebidos", label2: "Enviados", label3: "Saldo", label4: "Transações" }
      case "transferencias":
        return { label1: "Enviadas", label2: "Recebidas", label3: "Saldo", label4: "Transações" }
      default:
        return { label1: "Receitas", label2: "Despesas", label3: "Saldo", label4: "Transações" }
    }
  }

  const getCategoryIcon = (category: Category) => {
    switch (category) {
      case "caixa":
        return DollarSign
      case "estoque":
        return Package
      case "clientes":
        return Users
      case "fornecedores":
        return Truck
      case "pagamentos":
        return CreditCard
      case "transferencias":
        return ArrowUpDown
      default:
        return FileText
    }
  }

  const getEntradaSaidaLabels = (category: Category) => {
    switch (category) {
      case "caixa":
        return { entrada: "Entradas", saida: "Saídas" }
      case "estoque":
        return { entrada: "Entradas", saida: "Saídas" }
      case "clientes":
        return { entrada: "Vendas", saida: "Devoluções" }
      case "fornecedores":
        return { entrada: "Compras", saida: "Pagamentos" }
      case "pagamentos":
        return { entrada: "Recebimentos", saida: "Pagamentos" }
      case "transferencias":
        return { entrada: "Recebidas", saida: "Enviadas" }
      default:
        return { entrada: "Entradas", saida: "Saídas" }
    }
  }

  const getChartDataKeys = (category: Category) => {
    switch (category) {
      case "caixa":
        return {
          name: "name",
          primary: "receitas",
          secondary: "despesas",
          primaryLabel: "Receitas",
          secondaryLabel: "Despesas",
        }
      case "estoque":
        return {
          name: "name",
          primary: "entradas",
          secondary: "saidas",
          primaryLabel: "Entradas",
          secondaryLabel: "Saídas",
        }
      case "clientes":
        return {
          name: "name",
          primary: "vendas",
          secondary: "devolucoes",
          primaryLabel: "Vendas",
          secondaryLabel: "Devoluções",
        }
      case "fornecedores":
        return {
          name: "name",
          primary: "compras",
          secondary: "pagamentos",
          primaryLabel: "Compras",
          secondaryLabel: "Pagamentos",
        }
      case "pagamentos":
        return {
          name: "name",
          primary: "recebimentos",
          secondary: "pagamentos",
          primaryLabel: "Recebimentos",
          secondaryLabel: "Pagamentos",
        }
      case "transferencias":
        return {
          name: "name",
          primary: "recebidas",
          secondary: "enviadas",
          primaryLabel: "Recebidas",
          secondaryLabel: "Enviadas",
        }
      default:
        return {
          name: "name",
          primary: "receitas",
          secondary: "despesas",
          primaryLabel: "Receitas",
          secondaryLabel: "Despesas",
        }
    }
  }

  const getTransactionTypeColor = (tipo: string, category: Category) => {
    const positiveTypes = ["receita", "entrada", "venda", "pagamento", "recebimento", "recebida", "deposito"]
    const negativeTypes = ["despesa", "saida", "compra", "devolucao", "enviada", "saque"]

    if (positiveTypes.includes(tipo)) {
      return "text-emerald-600"
    } else if (negativeTypes.includes(tipo)) {
      return "text-red-600"
    }
    return "text-gray-600"
  }

  const getTransactionBadgeVariant = (tipo: string) => {
    const positiveTypes = ["receita", "entrada", "venda", "pagamento", "recebimento", "recebida", "deposito"]
    return positiveTypes.includes(tipo) ? "default" : "destructive"
  }

  const formatTransactionType = (tipo: string) => {
    const typeLabels = {
      receita: "Receita",
      despesa: "Despesa",
      entrada: "Entrada",
      saida: "Saída",
      venda: "Venda",
      pagamento: "Pagamento",
      devolucao: "Devolução",
      compra: "Compra",
      recebimento: "Recebimento",
      recebida: "Recebida",
      enviada: "Enviada",
      deposito: "Depósito",
      saque: "Saque",
    }
    return typeLabels[tipo] || tipo
  }

  return (
    <ProtectedRoute>
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <TopHeader title="Relatórios" />

        <div className="flex flex-1 overflow-hidden">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="relatorio" />
          </div>

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-3 sm:px-4 lg:px-6 py-4 pb-16 lg:pb-4 overflow-y-auto">
              <div className="max-w-7xl mx-auto space-y-6">
                {/* Header com Filtros - Mobile Responsive */}
                <Card
                  className="bg-white shadow-lg border hover:shadow-xl hover:scale-105 transition-all duration-300"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardHeader className="pb-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <CardTitle className="text-lg sm:text-xl text-blue-600 truncate">
                          Relatórios Personalizados
                        </CardTitle>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                        <Input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full sm:w-48 border hover:bg-blue-50/30 transition-colors duration-200"
                          style={{ borderColor: "#D1D5DB" }}
                        />

                        <Button
                          onClick={handleScheduleReport}
                          variant="outline"
                          className="w-full sm:w-auto border-blue-600 text-blue-600 hover:bg-blue-50 bg-transparent"
                        >
                          <Calendar className="w-4 h-4 mr-2" />
                          Agendar
                        </Button>

                        <Button
                          onClick={handleExportReport}
                          className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Exportar
                        </Button>
                      </div>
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
                                <span className="truncate">{config.title}</span>
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                </Card>

                <div className="bg-white rounded-lg shadow-sm border p-4">
                  <AdvancedFilters
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                    onApplyFilters={handleApplyFilters}
                    onClearFilters={handleClearFilters}
                  />
                </div>

                {isLoading && (
                  <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
                    <CardContent className="p-6 text-center">
                      <Clock className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                      <p className="text-gray-600">Carregando dados do relatório...</p>
                    </CardContent>
                  </Card>
                )}

                {/* Resumo do Período - Mobile Responsive Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(resumoData).map(([key, value], index) => {
                    const labels = getResumoLabels(selectedCategory)
                    const label = labels[`label${index + 1}`]
                    const icons = [TrendingUp, TrendingDown, DollarSign, FileText]
                    const colors = ["emerald-600", "red-600", "blue-600", "gray-600"]
                    const bgColors = ["emerald-50", "red-50", "blue-50", "gray-50"]

                    const IconComponent = icons[index]
                    const color = colors[index]
                    const bgColor = bgColors[index]

                    return (
                      <Card
                        key={key}
                        className="bg-white shadow-md border hover:shadow-lg hover:scale-105 transition-all duration-300"
                        style={{ borderColor: "#D1D5DB" }}
                      >
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-gray-600 truncate">{label}</p>
                              <p className={`text-xl sm:text-2xl font-bold text-${color} truncate`}>
                                {typeof value === "number" && selectedCategory !== "estoque" ? (
                                  <AnimatedCounter value={value} prefix="Kz " duration={1500} />
                                ) : (
                                  <AnimatedCounter
                                    value={value}
                                    suffix={selectedCategory === "estoque" ? " unidades" : ""}
                                    formatAsUnits
                                    duration={1500}
                                  />
                                )}
                              </p>
                            </div>
                            <div
                              className={`w-10 h-10 sm:w-12 sm:h-12 bg-${bgColor} rounded-xl flex items-center justify-center flex-shrink-0 ${
                                index === 3 ? "border" : ""
                              }`}
                              style={index === 3 ? { borderColor: "#D1D5DB" } : {}}
                            >
                              {index === 2 ? (
                                <span className={`text-${color} font-bold text-sm sm:text-base`}>Kz</span>
                              ) : (
                                <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 text-${color}`} />
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>

                {/* Gráfico de Análise - Mobile Responsive */}
                <Card
                  className="bg-white shadow-lg border hover:shadow-xl transition-shadow duration-300 rounded-lg"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardHeader className="pb-4 bg-white">
                    <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">Análise do Período - {categoryConfig[selectedCategory].title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-2 sm:p-6 bg-white">
                    <div className="w-full h-64 sm:h-80 lg:h-96 overflow-hidden bg-white rounded">
                      <AnalysisChart
                        title=""
                        chartType="comparison"
                        chartColor="#10b981"
                        chartStyle="bar"
                        className="h-full border-0 shadow-none w-full bg-white"
                        style={{ height: "100%", width: "100%" }}
                        data={currentChartData}
                        dataKeys={getChartDataKeys(selectedCategory)}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Entradas e Saídas - Mobile Responsive */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card
                    className="bg-white shadow-lg border hover:shadow-xl transition-shadow duration-300"
                    style={{ borderColor: "#D1D5DB" }}
                  >
                    <CardHeader className="pb-4">
                      <CardTitle className="text-base sm:text-lg text-emerald-600 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 flex-shrink-0" />
                        <span className="truncate">{getEntradaSaidaLabels(selectedCategory).entrada}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {safeData.entradas.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200"
                            style={{ borderColor: "#D1D5DB" }}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-gray-800 truncate">{item.descricao}</p>
                              <p className="text-sm text-gray-500">{item.hora}</p>
                            </div>
                            <div className="text-left sm:text-right flex-shrink-0">
                              <p className="font-bold text-emerald-600">
                                {selectedCategory === "estoque" ? (
                                  <AnimatedCounter value={item.valor} suffix=" unidades" formatAsUnits />
                                ) : (
                                  <AnimatedCounter value={item.valor} prefix="Kz " />
                                )}
                              </p>
                              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">
                                {item.categoria}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="bg-white shadow-lg border hover:shadow-xl transition-shadow duration-300"
                    style={{ borderColor: "#D1D5DB" }}
                  >
                    <CardHeader className="pb-4">
                      <CardTitle className="text-base sm:text-lg text-red-600 flex items-center gap-2">
                        <TrendingDown className="w-5 h-5 flex-shrink-0" />
                        <span className="truncate">{getEntradaSaidaLabels(selectedCategory).saida}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {safeData.saidas.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200"
                            style={{ borderColor: "#D1D5DB" }}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-gray-800 truncate">{item.descricao}</p>
                              <p className="text-sm text-gray-500">{item.hora}</p>
                            </div>
                            <div className="text-left sm:text-right flex-shrink-0">
                              <p className="font-bold text-red-600">
                                {selectedCategory === "estoque" ? (
                                  <AnimatedCounter value={item.valor} suffix=" unidades" formatAsUnits />
                                ) : (
                                  <AnimatedCounter value={item.valor} prefix="Kz " />
                                )}
                              </p>
                              <Badge variant="destructive" className="text-xs">
                                {item.categoria}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Método de Pagamento - Mobile Responsive */}
                <Card
                  className="bg-white shadow-lg border hover:shadow-xl transition-shadow duration-300"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base sm:text-lg text-blue-600 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 flex-shrink-0" />
                      <span className="truncate">Método de Pagamento</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Dinheiro</span>
                        <span className="font-medium">Kz {safeData.pagamentos?.dinheiro?.toLocaleString() || "0"}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Cartão</span>
                        <span className="font-medium">Kz {safeData.pagamentos?.cartao?.toLocaleString() || "0"}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Transferência</span>
                        <span className="font-medium">
                          Kz {safeData.pagamentos?.transferencia?.toLocaleString() || "0"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Últimas Transações - Mobile Responsive */}
                <Card
                  className="bg-white shadow-lg border hover:shadow-xl transition-shadow duration-300"
                  style={{ borderColor: "#D1D5DB" }}
                >
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">Últimas Transações</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {safeData.ultimasTransacoes.map((transacao) => (
                        <div
                          key={transacao.id}
                          className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
                          style={{ borderColor: "#D1D5DB" }}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                [
                                  "receita",
                                  "entrada",
                                  "venda",
                                  "pagamento",
                                  "recebimento",
                                  "recebida",
                                  "deposito",
                                ].includes(transacao.tipo)
                                  ? "bg-emerald-50"
                                  : "bg-red-50"
                              }`}
                            >
                              {[
                                "receita",
                                "entrada",
                                "venda",
                                "pagamento",
                                "recebimento",
                                "recebida",
                                "deposito",
                              ].includes(transacao.tipo) ? (
                                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                              ) : (
                                <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-gray-800 truncate text-sm sm:text-base">
                                {transacao.descricao}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-500">{transacao.hora}</p>
                            </div>
                          </div>
                          <div className="text-left sm:text-right flex-shrink-0">
                            <p
                              className={`font-bold text-sm sm:text-base ${getTransactionTypeColor(transacao.tipo, selectedCategory)}`}
                            >
                              {transacao.valor > 0 ? "+" : ""}
                              {selectedCategory === "estoque" ? (
                                <AnimatedCounter value={Math.abs(transacao.valor)} suffix=" unidades" formatAsUnits />
                              ) : (
                                <AnimatedCounter value={Math.abs(transacao.valor)} prefix="Kz " />
                              )}
                            </p>
                            <Badge
                              variant={getTransactionBadgeVariant(transacao.tipo)}
                              className={cn(
                                "text-xs",
                                transacao.tipo === "entrada" && "bg-emerald-600 text-white hover:bg-emerald-700",
                              )}
                            >
                              {formatTransactionType(transacao.tipo)}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>

          {/* Mobile Bottom Navigation */}
          <div className="lg:hidden">
            <BottomNav activeTab="relatorio" />
          </div>
        </div>

        {/* Export Dialog */}
        <ExportDialog open={exportDialogOpen} onOpenChange={setExportDialogOpen} onExport={handleExport} />

        {/* Enhanced Export Dialog */}
        <EnhancedExportDialog
          open={enhancedExportDialogOpen}
          onOpenChange={setEnhancedExportDialogOpen}
          reportData={reportData}
          category={selectedCategory}
        />

        <ReportPreviewDialog
          open={previewDialogOpen}
          onOpenChange={setPreviewDialogOpen}
          category={selectedCategory}
          format={selectedFormat}
          onConfirmExport={handleConfirmExport}
          reportData={data}
          reportDate={selectedDate}
        />

        <ScheduleReportDialog
          open={scheduleDialogOpen}
          onOpenChange={setScheduleDialogOpen}
          filters={filters}
          onScheduled={handleReportScheduled}
        />
      </div>
    </ProtectedRoute>
  )
}

export default RelatorioPage
