"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, TrendingUp, CreditCard, ArrowUpDown, DollarSign, Box, UserCheck, Truck } from "lucide-react"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { VideoTutorials } from "@/components/video-tutorials"
import { AnimatedCounter } from "@/components/animated-counter"
import { useToast } from "@/hooks/use-toast"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth-guard"

// Import new dialogs
import { CaixaItemDialog } from "@/components/dialogs/caixa-item-dialog"
import { CaixaTransactionDialog } from "@/components/dialogs/caixa-transaction-dialog"
import { EstoqueItemDialog } from "@/components/dialogs/estoque-item-dialog"
import { EstoqueTransactionDialog } from "@/components/dialogs/estoque-transaction-dialog"
import { ClienteItemDialog } from "@/components/dialogs/cliente-item-dialog"
import { ClienteTransactionDialog } from "@/components/dialogs/cliente-transaction-dialog"
import { FornecedorItemDialog } from "@/components/dialogs/fornecedor-item-dialog"
import { FornecedorTransactionDialog } from "@/components/dialogs/fornecedor-transaction-dialog"
import { PagamentoTransactionDialog } from "@/components/dialogs/pagamento-transaction-dialog"
import { TransferenciaTransactionDialog } from "@/components/dialogs/transferencia-transaction-dialog"
import { ViewTypeDialog } from "@/components/dialogs/view-type-dialog"
import { RegistryDetailsDialog } from "@/components/dialogs/registry-details-dialog"
import { UXTestingButton } from "@/components/ux-testing-button"

import { getConsolidatedData, getKPIs } from "@/lib/supabase-data"
import { isSupabaseConfigured } from "@/lib/supabase-config"
import { PerformanceOptimizer } from "@/lib/performance-optimizer"

import type {
  CaixaItem,
  CaixaTransaction,
  EstoqueItem,
  EstoqueTransaction,
  ClienteItem,
  ClienteTransaction,
  FornecedorItem,
  FornecedorTransaction,
  PagamentoTransaction,
  TransferenciaTransaction,
} from "@/lib/types"

function HomePageContent() {
  const { toast } = useToast()

  // Estados para controlar os dialogs de itens
  const [showCaixaItemDialog, setShowCaixaItemDialog] = useState(false)
  const [showEstoqueItemDialog, setShowEstoqueItemDialog] = useState(false)
  const [showClienteItemDialog, setShowClienteItemDialog] = useState(false)
  const [showFornecedorItemDialog, setShowFornecedorItemDialog] = useState(false)

  // Estados para controlar os dialogs de transações
  const [showCaixaTransactionDialog, setShowCaixaTransactionDialog] = useState(false)
  const [showEstoqueTransactionDialog, setShowEstoqueTransactionDialog] = useState(false)
  const [showClienteTransactionDialog, setShowClienteTransactionDialog] = useState(false)
  const [showFornecedorTransactionDialog, setShowFornecedorTransactionDialog] = useState(false)
  const [showPagamentoTransactionDialog, setShowPagamentoTransactionDialog] = useState(false)
  const [showTransferenciaTransactionDialog, setShowTransferenciaTransactionDialog] = useState(false)

  const [showViewTypeDialog, setShowViewTypeDialog] = useState(false)
  const [currentViewCategory, setCurrentViewCategory] = useState<
    "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Transferências" | "Pagamentos" | null
  >(null)

  // Estados para controlar os dialogs de detalhes de registros
  const [showRegistryDetailsDialog, setShowRegistryDetailsDialog] = useState(false)
  const [selectedRegistryType, setSelectedRegistryType] = useState("")

  // Estados para armazenar dados
  const [caixaItems, setCaixaItems] = useState<CaixaItem[]>([])
  const [caixaTransactions, setCaixaTransactions] = useState<CaixaTransaction[]>([])
  const [estoqueItems, setEstoqueItems] = useState<EstoqueItem[]>([])
  const [estoqueTransactions, setEstoqueTransactions] = useState<EstoqueTransaction[]>([])
  const [clienteItems, setClienteItems] = useState<ClienteItem[]>([])
  const [clienteTransactions, setClienteTransactions] = useState<ClienteTransaction[]>([])
  const [fornecedorItems, setFornecedorItems] = useState<FornecedorItem[]>([])
  const [fornecedorTransactions, setFornecedorTransactions] = useState<FornecedorTransaction[]>([])
  const [pagamentoTransactions, setPagamentoTransactions] = useState<PagamentoTransaction[]>([])
  const [transferenciaTransactions, setTransferenciaTransactions] = useState<TransferenciaTransaction[]>([])

  const [supabaseData, setSupabaseData] = useState<any>(null)
  const [supabaseKPIs, setSupabaseKPIs] = useState<any>(null)
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(true)
  const [hasRealData, setHasRealData] = useState(false)

  useEffect(() => {
    let mounted = true

    const initializePage = async () => {
      if (!mounted) return

      // Scroll to top and show welcome message
      window.scrollTo(0, 0)
      const hasVisited = localStorage.getItem("organizebiz-visited")
      if (!hasVisited) {
        toast({
          title: "Bem-vindo ao OrganizeBiz! 🎉",
          description: "Sua plataforma completa de gestão empresarial está pronta para usar.",
          variant: "success",
        })
        localStorage.setItem("organizebiz-visited", "true")
      }

      // Load Supabase data with caching
      try {
        setIsLoadingSupabase(true)
        console.log("[v0] Carregando dados do Supabase na página início")

        if (!isSupabaseConfigured) {
          console.warn("[v0] Supabase não configurado - usando dados de exemplo")
          setHasRealData(false)
          setIsLoadingSupabase(false)
          return
        }

        const [consolidatedData, kpisData] = await Promise.all([
          PerformanceOptimizer.getCachedData("consolidated-data", getConsolidatedData),
          PerformanceOptimizer.getCachedData("kpis-data", getKPIs),
        ])

        if (!mounted) return

        console.log("[v0] Dados consolidados recebidos:", consolidatedData)
        console.log("[v0] KPIs calculados:", kpisData)

        setSupabaseData(consolidatedData)
        setSupabaseKPIs(kpisData)

        // Verificar se há dados reais (qualquer array não vazio)
        const hasData = Object.values(consolidatedData).some((arr: any) => Array.isArray(arr) && arr.length > 0)
        setHasRealData(hasData)
      } catch (error) {
        console.error("[v0] Erro ao carregar dados do Supabase:", error)
        if (mounted) setHasRealData(false)
      } finally {
        if (mounted) setIsLoadingSupabase(false)
      }
    }

    initializePage()

    return () => {
      mounted = false
    }
  }, [toast])

  const calculatedValues = useMemo(() => {
    const getSupabaseValue = (category: string, field: string) => {
      if (!supabaseKPIs || !hasRealData) return 0
      return supabaseKPIs[category]?.[field] || 0
    }

    const sampleData = {
      caixa: { receitas: 0, despesas: 0, registros: 0 },
      estoque: { entradaStock: 0, saidaStock: 0, totalStock: 0 },
      clientes: { pagos: 0, devedores: 0, totalGeral: 0 },
      fornecedores: { pagos: 0, naoPagos: 0, totalGeral: 0 },
      transferencias: { enviadas: 0, recebidas: 0, saldo: 0 },
      pagamentos: { dinheiro: 0, cartao: 0, digitais: 0 },
    }

    const totalReceitas = hasRealData
      ? getSupabaseValue("caixa", "receitas") +
        caixaTransactions.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + t.valorTotal, 0)
      : sampleData.caixa.receitas +
        caixaTransactions.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + t.valorTotal, 0)

    const totalDespesas = hasRealData
      ? getSupabaseValue("caixa", "despesas") +
        caixaTransactions.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + t.valorTotal, 0)
      : sampleData.caixa.despesas +
        caixaTransactions.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + t.valorTotal, 0)

    const saldoAtual = totalReceitas - totalDespesas
    const totalRegistrosCaixa = hasRealData
      ? getSupabaseValue("caixa", "transacoes") + caixaTransactions.length
      : sampleData.caixa.registros + caixaTransactions.length

    // Estoque calculations
    const entradaStock = hasRealData
      ? getSupabaseValue("estoque", "entradas") +
        estoqueTransactions.filter((t) => t.tipo === "EntradaStock").reduce((sum, t) => sum + t.quantidade, 0)
      : sampleData.estoque.entradaStock +
        estoqueTransactions.filter((t) => t.tipo === "EntradaStock").reduce((sum, t) => sum + t.quantidade, 0)

    const saidaStock = hasRealData
      ? getSupabaseValue("estoque", "saidas") +
        estoqueTransactions.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + t.quantidade, 0)
      : sampleData.estoque.saidaStock +
        estoqueTransactions.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + t.quantidade, 0)

    const totalStock = entradaStock - saidaStock

    // Clientes calculations
    const clientesPagos = hasRealData
      ? getSupabaseValue("clientes", "ativos") + clienteTransactions.filter((t) => t.statusPagamento === "Pago").length
      : sampleData.clientes.pagos + clienteTransactions.filter((t) => t.statusPagamento === "Pago").length

    const clientesDevedores = hasRealData
      ? getSupabaseValue("clientes", "inativos") +
        clienteTransactions.filter((t) => t.statusPagamento === "Não Pago").length
      : sampleData.clientes.devedores + clienteTransactions.filter((t) => t.statusPagamento === "Não Pago").length

    const totalGeralClientes = hasRealData
      ? getSupabaseValue("clientes", "total") + clienteItems.length
      : sampleData.clientes.totalGeral + clienteItems.length

    // Fornecedores calculations
    const fornecedoresPagos = hasRealData
      ? getSupabaseValue("fornecedores", "ativos") +
        fornecedorTransactions.filter((t) => t.statusPagamento === "Pago").length
      : sampleData.fornecedores.pagos + fornecedorTransactions.filter((t) => t.statusPagamento === "Pago").length

    const fornecedoresNaoPagos = hasRealData
      ? getSupabaseValue("fornecedores", "inativos") +
        fornecedorTransactions.filter((t) => t.statusPagamento === "Não Pago").length
      : sampleData.fornecedores.naoPagos + fornecedorTransactions.filter((t) => t.statusPagamento === "Não Pago").length

    const totalGeralFornecedores = hasRealData
      ? getSupabaseValue("fornecedores", "total") + fornecedorItems.length
      : sampleData.fornecedores.totalGeral + fornecedorItems.length

    // Pagamentos calculations
    const pagamentosDinheiro = hasRealData
      ? getSupabaseValue("pagamentos", "total") * 0.4 +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Dinheiro").reduce((sum, p) => sum + p.valorTotal, 0)
      : sampleData.pagamentos.dinheiro +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Dinheiro").reduce((sum, p) => sum + p.valorTotal, 0)

    const pagamentosCartao = hasRealData
      ? getSupabaseValue("pagamentos", "total") * 0.4 +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Cartão").reduce((sum, p) => sum + p.valorTotal, 0)
      : sampleData.pagamentos.cartao +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Cartão").reduce((sum, p) => sum + p.valorTotal, 0)

    const pagamentosDigitais = hasRealData
      ? getSupabaseValue("pagamentos", "total") * 0.2 +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Digital").reduce((sum, p) => sum + p.valorTotal, 0)
      : sampleData.pagamentos.digitais +
        pagamentoTransactions.filter((p) => p.metodoPagamento === "Digital").reduce((sum, p) => sum + p.valorTotal, 0)

    // Transferências calculations
    const transferenciasEnviadas = hasRealData
      ? getSupabaseValue("transferencias", "total") * 0.6 +
        transferenciaTransactions.filter((t) => t.statusPagamento === "Pago").reduce((sum, t) => sum + t.valorTotal, 0)
      : sampleData.transferencias.enviadas +
        transferenciaTransactions.filter((t) => t.statusPagamento === "Pago").reduce((sum, t) => sum + t.valorTotal, 0)

    const transferenciasRecebidas = hasRealData
      ? getSupabaseValue("transferencias", "total") +
        transferenciaTransactions.reduce((sum, t) => sum + t.valorTotal, 0)
      : sampleData.transferencias.recebidas + transferenciaTransactions.reduce((sum, t) => sum + t.valorTotal, 0)

    const saldoTransferencias = transferenciasRecebidas - transferenciasEnviadas

    return {
      totalReceitas,
      totalDespesas,
      saldoAtual,
      totalRegistrosCaixa,
      entradaStock,
      saidaStock,
      totalStock,
      clientesPagos,
      clientesDevedores,
      totalGeralClientes,
      fornecedoresPagos,
      fornecedoresNaoPagos,
      totalGeralFornecedores,
      pagamentosDinheiro,
      pagamentosCartao,
      pagamentosDigitais,
      transferenciasEnviadas,
      transferenciasRecebidas,
      saldoTransferencias,
    }
  }, [
    supabaseKPIs,
    hasRealData,
    caixaTransactions,
    estoqueTransactions,
    clienteTransactions,
    clienteItems,
    fornecedorTransactions,
    fornecedorItems,
    pagamentoTransactions,
    transferenciaTransactions,
  ])

  const handleViewTypeSelect = useCallback((selectedType: string) => {
    setSelectedRegistryType(selectedType)
    setShowViewTypeDialog(false)
    setShowRegistryDetailsDialog(true)
  }, [])

  const handleOpenViewDialog = useCallback(
    (category: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Transferências" | "Pagamentos") => {
      setCurrentViewCategory(category)
      setShowViewTypeDialog(true)
    },
    [],
  )

  const handleCaixaItemSubmit = useCallback(
    (data: Omit<CaixaItem, "id">) => {
      const newItem: CaixaItem = {
        ...data,
        id: Date.now().toString(),
      }
      setCaixaItems((prev) => [...prev, newItem])
      toast({
        title: "Item de caixa adicionado!",
        description: `${data.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleEstoqueItemSubmit = useCallback(
    (data: Omit<EstoqueItem, "id">) => {
      const newItem: EstoqueItem = {
        ...data,
        id: Date.now().toString(),
      }
      setEstoqueItems((prev) => [...prev, newItem])
      toast({
        title: "Produto adicionado ao estoque!",
        description: `${data.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleClienteItemSubmit = useCallback(
    (data: Omit<ClienteItem, "id">) => {
      const newItem: ClienteItem = {
        ...data,
        id: Date.now().toString(),
      }
      setClienteItems((prev) => [...prev, newItem])
      toast({
        title: "Cliente cadastrado!",
        description: `${data.nome} foi cadastrado com sucesso.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleFornecedorItemSubmit = useCallback(
    (data: Omit<FornecedorItem, "id">) => {
      const newItem: FornecedorItem = {
        ...data,
        id: Date.now().toString(),
      }
      setFornecedorItems((prev) => [...prev, newItem])
      toast({
        title: "Fornecedor cadastrado!",
        description: `${data.nome} foi cadastrado com sucesso.`,
        variant: "success",
      })
    },
    [toast],
  )

  // Handlers para submissão dos formulários de transações
  const handleCaixaTransactionSubmit = useCallback(
    (data: Omit<CaixaTransaction, "id" | "data">) => {
      const newTransaction: CaixaTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setCaixaTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Transação registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleEstoqueTransactionSubmit = useCallback(
    (data: Omit<EstoqueTransaction, "id" | "data">) => {
      const newTransaction: EstoqueTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setEstoqueTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Movimentação de estoque registrada!",
        description: `${data.tipo} de ${data.quantidade} unidades foi registrada.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleClienteTransactionSubmit = useCallback(
    (data: Omit<ClienteTransaction, "id" | "data">) => {
      const newTransaction: ClienteTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setClienteTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Transação de cliente registrada!",
        description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleFornecedorTransactionSubmit = useCallback(
    (data: Omit<FornecedorTransaction, "id" | "data">) => {
      const newTransaction: FornecedorTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setFornecedorTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Transação de fornecedor registrada!",
        description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handlePagamentoTransactionSubmit = useCallback(
    (data: Omit<PagamentoTransaction, "id" | "data">) => {
      const newTransaction: PagamentoTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setPagamentoTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Pagamento registrado!",
        description: `Pagamento de Kz ${data.valorTotal.toLocaleString()} via ${data.metodoPagamento} foi registrado.`,
        variant: "success",
      })
    },
    [toast],
  )

  const handleTransferenciaTransactionSubmit = useCallback(
    (data: Omit<TransferenciaTransaction, "id" | "data">) => {
      const newTransaction: TransferenciaTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setTransferenciaTransactions((prev) => [...prev, newTransaction])
      toast({
        title: "Transferência registrada!",
        description: `Transferência de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    },
    [toast],
  )

  const dashboardCards = useMemo(
    () => [
      {
        title: "Caixa",
        icon: DollarSign,
        color: "from-emerald-500 to-emerald-600",
        bgColor: "bg-emerald-50",
        textColor: "text-emerald-600",
        hoverColor: "hover:bg-emerald-100",
        description: "Gerencie receitas e despesas do seu negócio",
        stats: [
          {
            label: "Receitas",
            value: calculatedValues.totalReceitas,
            color: "text-emerald-600",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Despesas",
            value: calculatedValues.totalDespesas,
            color: "text-red-500",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Saldo Total",
            value: calculatedValues.saldoAtual,
            color: "text-gray-600",
            isAnimated: true,
            formatAsUnits: true,
          },
        ],
        onPlusClick: () => setShowCaixaItemDialog(true),
        onRegisterClick: () => setShowCaixaTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Caixa"),
      },
      {
        title: "Estoque",
        icon: Box,
        color: "from-blue-500 to-blue-600",
        bgColor: "bg-blue-50",
        textColor: "text-blue-600",
        hoverColor: "hover:bg-blue-100",
        description: "Controle entradas e saídas de produtos",
        stats: [
          {
            label: "EntradaStock",
            value: calculatedValues.entradaStock,
            color: "text-emerald-600",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "SaidaStock",
            value: calculatedValues.saidaStock,
            color: "text-red-500",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "TotalStock",
            value: calculatedValues.totalStock,
            color: "text-blue-600",
            isAnimated: true,
            formatAsUnits: true,
          },
        ],
        onPlusClick: () => setShowEstoqueItemDialog(true),
        onRegisterClick: () => setShowEstoqueTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Estoque"),
      },
      {
        title: "Clientes",
        icon: UserCheck,
        color: "from-purple-500 to-purple-600",
        bgColor: "bg-purple-50",
        textColor: "text-purple-600",
        hoverColor: "hover:bg-purple-100",
        description: "Gerencie relacionamento com clientes",
        stats: [
          {
            label: "Pagos",
            value: calculatedValues.clientesPagos,
            color: "text-emerald-600",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "Devedores",
            value: calculatedValues.clientesDevedores,
            color: "text-red-500",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "Total Geral",
            value: calculatedValues.totalGeralClientes,
            color: "text-purple-600",
            isAnimated: true,
            formatAsUnits: true,
          },
        ],
        onPlusClick: () => setShowClienteItemDialog(true),
        onRegisterClick: () => setShowClienteTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Clientes"),
      },
      {
        title: "Fornecedores",
        icon: Truck,
        color: "from-orange-500 to-orange-600",
        bgColor: "bg-orange-50",
        textColor: "text-orange-600",
        hoverColor: "hover:bg-orange-100",
        description: "Controle pagamentos a fornecedores",
        stats: [
          {
            label: "Pagos",
            value: calculatedValues.fornecedoresPagos,
            color: "text-emerald-600",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "Não Pagos",
            value: calculatedValues.fornecedoresNaoPagos,
            color: "text-red-500",
            isAnimated: true,
            formatAsUnits: true,
          },
          {
            label: "Total Geral",
            value: calculatedValues.totalGeralFornecedores,
            color: "text-orange-600",
            isAnimated: true,
            formatAsUnits: true,
          },
        ],
        onPlusClick: () => setShowFornecedorItemDialog(true),
        onRegisterClick: () => setShowFornecedorTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Fornecedores"),
      },
      {
        title: "Transferências",
        icon: ArrowUpDown,
        color: "from-indigo-500 to-indigo-600",
        bgColor: "bg-indigo-50",
        textColor: "text-indigo-600",
        hoverColor: "hover:bg-indigo-100",
        description: "Monitore transferências bancárias",
        stats: [
          {
            label: "Enviadas",
            value: calculatedValues.transferenciasEnviadas,
            color: "text-red-500",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Recebidas",
            value: calculatedValues.transferenciasRecebidas,
            color: "text-emerald-600",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Saldo",
            value: calculatedValues.saldoTransferencias,
            color: "text-indigo-600",
            prefix: "Kz ",
            isAnimated: true,
          },
        ],
        onPlusClick: null, // Sem ação no ícone +
        onRegisterClick: () => setShowTransferenciaTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Transferências"),
      },
      {
        title: "Pagamentos",
        icon: CreditCard,
        color: "from-teal-500 to-teal-600",
        bgColor: "bg-teal-50",
        textColor: "text-teal-600",
        hoverColor: "hover:bg-teal-100",
        description: "Acompanhe métodos de pagamento",
        stats: [
          {
            label: "Dinheiro",
            value: calculatedValues.pagamentosDinheiro,
            color: "text-yellow-600",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Cartão",
            value: calculatedValues.pagamentosCartao,
            color: "text-blue-600",
            prefix: "Kz ",
            isAnimated: true,
          },
          {
            label: "Digitais",
            value: calculatedValues.pagamentosDigitais,
            color: "text-emerald-600",
            prefix: "Kz ",
            isAnimated: true,
          },
        ],
        onPlusClick: null, // Sem ação no ícone +
        onRegisterClick: () => setShowPagamentoTransactionDialog(true),
        onViewClick: () => handleOpenViewDialog("Pagamentos"),
      },
    ],
    [calculatedValues, handleOpenViewDialog],
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900/30 flex flex-col">
      <TopHeader />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block" data-tour="sidebar">
          <Sidebar activeTab="inicio" />
        </div>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-8 overflow-y-auto bg-white dark:bg-gray-900">
          <div className="max-w-8xl mx-auto space-y-8">
            {!hasRealData && !isLoadingSupabase && (
              <div className="flex justify-center mb-4">
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                  ⚠️ Sem dados no banco - Adicione transações para ver estatísticas reais
                </Badge>
              </div>
            )}

            {/* Video Tutorial Section */}
            <div className="mb-8">
              <VideoTutorials />
            </div>

            {/* UX Testing Button Section */}
            <div className="mb-8">
              <UXTestingButton />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 2xl:grid-cols-5 gap-8">
              {/* Left Column - Balance Card */}
              <div className="2xl:col-span-2">
                <Card
                  className="h-full shadow-2xl border-0 text-white overflow-hidden relative min-h-[400px] lg:min-h-[450px]"
                  style={{
                    background: "linear-gradient(135deg, #1e40af 0%, #1d4ed8 25%, #2563eb 50%, #3b82f6 100%)",
                  }}
                >
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
                  <div className="absolute top-1/2 right-0 w-16 h-16 bg-white/5 rounded-full translate-x-8"></div>

                  <CardContent className="p-8 lg:p-10 h-full flex flex-col justify-center relative z-10">
                    <div className="text-center mb-8">
                      <div className="w-20 h-20 lg:w-24 lg:h-24 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm mx-auto mb-6 shadow-lg">
                        <TrendingUp className="w-10 h-10 lg:w-12 lg:h-12 text-white" />
                      </div>
                      <p className="text-blue-100 text-lg font-medium mb-4">Saldo Atual</p>
                      <div className="text-4xl lg:text-5xl xl:text-6xl font-bold mb-8 leading-tight">
                        {isLoadingSupabase ? (
                          <span className="text-white">Carregando...</span>
                        ) : (
                          <AnimatedCounter
                            value={calculatedValues.saldoAtual}
                            prefix="Kz "
                            duration={2500}
                            className="text-white"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 pt-8 border-t border-white/20">
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Receitas</span>
                        <span className="text-white font-bold text-lg">
                          {isLoadingSupabase ? (
                            "..."
                          ) : (
                            <AnimatedCounter
                              value={calculatedValues.totalReceitas}
                              prefix="Kz "
                              duration={2000}
                              className="text-white"
                            />
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Despesas</span>
                        <span className="text-white font-bold text-lg">
                          {isLoadingSupabase ? (
                            "..."
                          ) : (
                            <AnimatedCounter
                              value={calculatedValues.totalDespesas}
                              prefix="Kz "
                              duration={2000}
                              className="text-white"
                            />
                          )}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Dashboard Cards */}
              <div className="2xl:col-span-3" data-tour="dashboard-cards">
                <TooltipProvider>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {dashboardCards.map((card, index) => {
                      const Icon = card.icon
                      return (
                        <Card
                          key={index}
                          className={`group hover:shadow-2xl transition-all duration-500 border-[#E6E6E6] shadow-lg transform hover:-translate-y-2 hover:scale-[1.02] ${card.hoverColor} overflow-hidden relative min-h-[380px] bg-white/80 backdrop-blur-sm dark:bg-gray-800/80`}
                        >
                          {/* Decorative Background Elements */}
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/10 to-white/5 rounded-full -translate-y-12 translate-x-12 group-hover:from-white/30 group-hover:to-white/20 transition-all duration-500"></div>
                          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-full translate-y-8 -translate-x-8 group-hover:from-white/20 group-hover:to-white/10 transition-all duration-500"></div>

                          <CardHeader className="pb-4 relative z-10 group-hover:bg-white/20 transition-all duration-500">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 cursor-help group-hover:shadow-2xl`}
                                    >
                                      <Icon className="w-6 h-6 text-white" />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{card.description}</p>
                                  </TooltipContent>
                                </Tooltip>
                                <CardTitle
                                  className={`text-base font-bold ${card.textColor} group-hover:scale-105 transition-transform duration-300`}
                                >
                                  {card.title}
                                </CardTitle>
                              </div>
                              {card.onPlusClick && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      className={`rounded-full w-10 h-10 p-0 bg-gradient-to-br ${card.color} hover:scale-125 hover:rotate-90 transition-all duration-500 shadow-xl group-hover:shadow-2xl`}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        card.onPlusClick?.()
                                      }}
                                    >
                                      <Plus className="w-5 h-5 text-white" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Adicionar novo item</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </CardHeader>

                          <CardContent className="pt-0 pb-6 relative z-10 flex-1 flex flex-col group-hover:bg-white/20 transition-all duration-500">
                            <div className="grid grid-cols-1 gap-4 mb-6 flex-1">
                              {card.stats.map((stat, statIndex) => (
                                <div
                                  key={statIndex}
                                  className="flex justify-between items-center p-4 bg-white/50 dark:bg-gray-700/50 rounded-xl backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300 group-hover:bg-white/95 group-hover:shadow-lg dark:group-hover:bg-gray-700/95"
                                >
                                  <span className="text-sm text-gray-700 dark:text-gray-300 font-semibold group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors duration-300">
                                    {stat.label}
                                  </span>
                                  <span className={`text-base font-bold ${stat.color} transition-all duration-300`}>
                                    {isLoadingSupabase ? (
                                      "..."
                                    ) : stat.isAnimated ? (
                                      <AnimatedCounter
                                        value={stat.value}
                                        prefix={stat.prefix || ""}
                                        duration={1800 + statIndex * 200} // Staggered animation
                                        formatAsUnits={stat.formatAsUnits}
                                        className={stat.color}
                                      />
                                    ) : (
                                      `${stat.prefix || ""}${stat.formatAsUnits ? stat.value.toLocaleString() : stat.value}`
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="flex gap-3 mt-4">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1 h-12 border-2 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-xl font-semibold transition-all duration-200 bg-white/50 group-hover:bg-white/95 group-hover:border-gray-300 group-hover:shadow-md"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      card.onViewClick()
                                    }}
                                  >
                                    Visualizar
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Visualizar registros</p>
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    className={`flex-1 h-12 bg-gradient-to-r ${card.color} hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] group-hover:shadow-2xl group-hover:scale-[1.05]`}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      card.onRegisterClick()
                                    }}
                                  >
                                    {Icon && <Icon className="w-4 h-4 mr-2" />}
                                    Registrar
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Registrar nova transação</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </TooltipProvider>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="inicio" />
      </div>

      {/* Item Dialogs */}
      <CaixaItemDialog
        open={showCaixaItemDialog}
        onOpenChange={setShowCaixaItemDialog}
        onSubmit={handleCaixaItemSubmit}
      />
      <EstoqueItemDialog
        open={showEstoqueItemDialog}
        onOpenChange={setShowEstoqueItemDialog}
        onSubmit={handleEstoqueItemSubmit}
      />
      <ClienteItemDialog
        open={showClienteItemDialog}
        onOpenChange={setShowClienteItemDialog}
        onSubmit={handleClienteItemSubmit}
      />
      <FornecedorItemDialog
        open={showFornecedorItemDialog}
        onOpenChange={setShowFornecedorItemDialog}
        onSubmit={handleFornecedorItemSubmit}
      />

      {/* Transaction Dialogs */}
      <CaixaTransactionDialog
        open={showCaixaTransactionDialog}
        onOpenChange={setShowCaixaTransactionDialog}
        onSubmit={handleCaixaTransactionSubmit}
      />
      <EstoqueTransactionDialog
        open={showEstoqueTransactionDialog}
        onOpenChange={setShowEstoqueTransactionDialog}
        onSubmit={handleEstoqueTransactionSubmit}
      />
      <ClienteTransactionDialog
        open={showClienteTransactionDialog}
        onOpenChange={setShowClienteTransactionDialog}
        onSubmit={handleClienteTransactionSubmit}
      />
      <FornecedorTransactionDialog
        open={showFornecedorTransactionDialog}
        onOpenChange={setShowFornecedorTransactionDialog}
        onSubmit={handleFornecedorTransactionSubmit}
      />
      <PagamentoTransactionDialog
        open={showPagamentoTransactionDialog}
        onOpenChange={setShowPagamentoTransactionDialog}
        onSubmit={handlePagamentoTransactionSubmit}
      />
      <TransferenciaTransactionDialog
        open={showTransferenciaTransactionDialog}
        onOpenChange={setShowTransferenciaTransactionDialog}
        onSubmit={handleTransferenciaTransactionSubmit}
      />

      {currentViewCategory && (
        <ViewTypeDialog
          open={showViewTypeDialog}
          onOpenChange={setShowViewTypeDialog}
          category={currentViewCategory}
          onSubmit={handleViewTypeSelect}
        />
      )}

      {currentViewCategory && (
        <RegistryDetailsDialog
          open={showRegistryDetailsDialog}
          onOpenChange={setShowRegistryDetailsDialog}
          category={currentViewCategory.toLowerCase()}
          selectedType={selectedRegistryType}
        />
      )}
    </div>
  )
}

export default function HomePage() {
  return (
    <ProtectedRoute>
      <HomePageContent />
    </ProtectedRoute>
  )
}
