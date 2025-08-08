"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, TrendingUp, TrendingDown, Users, Package, CreditCard, ArrowUpDown } from "lucide-react"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { VideoTutorials } from "@/components/video-tutorials"
import { AnimatedCounter } from "@/components/animated-counter"
import { useToast } from "@/hooks/use-toast"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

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

// Import the Supabase client
import { createClient } from "@/utils/supabase/client"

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

export default function HomePage() {
  const { toast } = useToast()
  const supabase = createClient() // Initialize Supabase client

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
    const hasVisited = localStorage.getItem("organizebiz-visited")
    if (!hasVisited) {
      toast({
        title: "Bem-vindo ao OrganizeBiz! 🎉",
        description: "Sua plataforma completa de gestão empresarial está pronta para usar.",
        variant: "success",
      })
      localStorage.setItem("organizebiz-visited", "true")
    }

    // Fetch Caixa Items from Supabase
    const fetchCaixaItems = async () => {
      const { data, error } = await supabase.from("caixa_items").select("*")
      if (error) {
        console.error("Error fetching caixa items:", error)
        toast({
          title: "Erro ao carregar itens de caixa",
          description: error.message,
          variant: "destructive",
        })
      } else {
        setCaixaItems(data as CaixaItem[])
        toast({
          title: "Itens de caixa carregados!",
          description: `Foram encontrados ${data.length} itens de caixa.`,
          variant: "success",
        })
      }
    }

    fetchCaixaItems()
  }, [toast, supabase])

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

  // Handlers para submissão dos formulários de itens
  const handleCaixaItemSubmit = async (data: Omit<CaixaItem, "id">) => {
    const { data: newItem, error } = await supabase.from("caixa_items").insert(data).select().single()
    if (error) {
      console.error("Error adding caixa item:", error)
      toast({
        title: "Erro ao adicionar item de caixa",
        description: error.message,
        variant: "destructive",
      })
    } else if (newItem) {
      setCaixaItems([...caixaItems, newItem])
      toast({
        title: "Item de caixa adicionado!",
        description: `${newItem.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    }
  }

  const handleEstoqueItemSubmit = async (data: Omit<EstoqueItem, "id">) => {
    const { data: newItem, error } = await supabase.from("estoque_items").insert(data).select().single()
    if (error) {
      console.error("Error adding estoque item:", error)
      toast({
        title: "Erro ao adicionar produto ao estoque",
        description: error.message,
        variant: "destructive",
      })
    } else if (newItem) {
      setEstoqueItems([...estoqueItems, newItem])
      toast({
        title: "Produto adicionado ao estoque!",
        description: `${newItem.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    }
  }

  const handleClienteItemSubmit = async (data: Omit<ClienteItem, "id">) => {
    const { data: newItem, error } = await supabase.from("clientes").insert(data).select().single()
    if (error) {
      console.error("Error adding cliente item:", error)
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      })
    } else if (newItem) {
      setClienteItems([...clienteItems, newItem])
      toast({
        title: "Cliente cadastrado!",
        description: `${newItem.nome} foi cadastrado com sucesso.`,
        variant: "success",
      })
    }
  }

  const handleFornecedorItemSubmit = async (data: Omit<FornecedorItem, "id">) => {
    const { data: newItem, error } = await supabase.from("fornecedores").insert(data).select().single()
    if (error) {
      console.error("Error adding fornecedor item:", error)
      toast({
        title: "Erro ao cadastrar fornecedor",
        description: error.message,
        variant: "destructive",
      })
    } else if (newItem) {
      setFornecedorItems([...fornecedorItems, newItem])
      toast({
        title: "Fornecedor cadastrado!",
        description: `${newItem.nome} foi cadastrado com sucesso.`,
        variant: "success",
      })
    }
  }

  // Handlers para submissão dos formulários de transações
  const handleCaixaTransactionSubmit = async (data: Omit<CaixaTransaction, "id" | "data">) => {
    const newTransaction: CaixaTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(), // Convert Date to ISO string for consistency
    }
    const { data: insertedTransaction, error } = await supabase
      .from("caixa_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding caixa transaction:", error)
      toast({
        title: "Erro ao registrar transação de caixa",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setCaixaTransactions([...caixaTransactions, insertedTransaction])
      toast({
        title: "Transação registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    }
  }

  const handleEstoqueTransactionSubmit = async (data: Omit<EstoqueTransaction, "id" | "data">) => {
    const newTransaction: EstoqueTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(),
    }
    const { data: insertedTransaction, error } = await supabase
      .from("estoque_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding estoque transaction:", error)
      toast({
        title: "Erro ao registrar movimentação de estoque",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setEstoqueTransactions([...estoqueTransactions, insertedTransaction])
      toast({
        title: "Movimentação de estoque registrada!",
        description: `${data.tipo} de ${data.quantidade} unidades foi registrada.`,
        variant: "success",
      })
    }
  }

  const handleClienteTransactionSubmit = async (data: Omit<ClienteTransaction, "id" | "data">) => {
    const newTransaction: ClienteTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(),
    }
    const { data: insertedTransaction, error } = await supabase
      .from("cliente_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding cliente transaction:", error)
      toast({
        title: "Erro ao registrar transação de cliente",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setClienteTransactions([...clienteTransactions, insertedTransaction])
      toast({
        title: "Transação de cliente registrada!",
        description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    }
  }

  const handleFornecedorTransactionSubmit = async (data: Omit<FornecedorTransaction, "id" | "data">) => {
    const newTransaction: FornecedorTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(),
    }
    const { data: insertedTransaction, error } = await supabase
      .from("fornecedor_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding fornecedor transaction:", error)
      toast({
        title: "Erro ao registrar transação de fornecedor",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setFornecedorTransactions([...fornecedorTransactions, insertedTransaction])
      toast({
        title: "Transação de fornecedor registrada!",
        description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    }
  }

  const handlePagamentoTransactionSubmit = async (data: Omit<PagamentoTransaction, "id" | "data">) => {
    const newTransaction: PagamentoTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(),
    }
    const { data: insertedTransaction, error } = await supabase
      .from("pagamento_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding pagamento transaction:", error)
      toast({
        title: "Erro ao registrar pagamento",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setPagamentoTransactions([...pagamentoTransactions, insertedTransaction])
      toast({
        title: "Pagamento registrado!",
        description: `Pagamento de Kz ${data.valorTotal.toLocaleString()} via ${data.metodoPagamento} foi registrado.`,
        variant: "success",
      })
    }
  }

  const handleTransferenciaTransactionSubmit = async (data: Omit<TransferenciaTransaction, "id" | "data">) => {
    const newTransaction: TransferenciaTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date().toISOString(),
    }
    const { data: insertedTransaction, error } = await supabase
      .from("transferencia_transactions")
      .insert(newTransaction)
      .select()
      .single()
    if (error) {
      console.error("Error adding transferencia transaction:", error)
      toast({
        title: "Erro ao registrar transferência",
        description: error.message,
        variant: "destructive",
      })
    } else if (insertedTransaction) {
      setTransferenciaTransactions([...transferenciaTransactions, insertedTransaction])
      toast({
        title: "Transferência registrada!",
        description: `Transferência de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
        variant: "success",
      })
    }
  }

  // Sample data for demonstration - in a real app, this would come from an API or database
  const sampleData = {
    caixa: {
      receitas: 2850000, // Kz 2,850,000
      despesas: 1420000, // Kz 1,420,000
      registros: 247,
    },
    estoque: {
      entradaStock: 1850,
      saidaStock: 1320,
      totalStock: 530,
    },
    clientes: {
      pagos: 89,
      devedores: 23,
      totalGeral: 156,
    },
    fornecedores: {
      pagos: 34,
      naoPagos: 12,
      totalGeral: 67,
    },
    transferencias: {
      enviadas: 890000, // Kz 890,000
      recebidas: 1250000, // Kz 1,250,000
      saldo: 360000, // Kz 360,000
    },
    pagamentos: {
      dinheiro: 1680000, // Kz 1,680,000
      cartao: 950000, // Kz 950,000
      digitais: 420000, // Kz 420,000
    },
  }

  // Cálculos para estatísticas baseados nos dados de exemplo + transações reais
  const totalReceitas =
    sampleData.caixa.receitas +
    caixaTransactions.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + t.valorTotal, 0)
  const totalDespesas =
    sampleData.caixa.despesas +
    caixaTransactions.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + t.valorTotal, 0)
  const saldoAtual = totalReceitas - totalDespesas
  const totalRegistrosCaixa = sampleData.caixa.registros + caixaTransactions.length

  // Estoque
  const entradaStock =
    sampleData.estoque.entradaStock +
    estoqueTransactions.filter((t) => t.tipo === "EntradaStock").reduce((sum, t) => sum + t.quantidade, 0)
  const saidaStock =
    sampleData.estoque.saidaStock +
    estoqueTransactions.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + t.quantidade, 0)
  const totalStock = entradaStock - saidaStock

  // Clientes
  const clientesPagos =
    sampleData.clientes.pagos + clienteTransactions.filter((t) => t.statusPagamento === "Pago").length
  const clientesDevedores =
    sampleData.clientes.devedores + clienteTransactions.filter((t) => t.statusPagamento === "Não Pago").length
  const totalGeralClientes = sampleData.clientes.totalGeral + clienteItems.length

  // Fornecedores
  const fornecedoresPagos =
    sampleData.fornecedores.pagos + fornecedorTransactions.filter((t) => t.statusPagamento === "Pago").length
  const fornecedoresNaoPagos =
    sampleData.fornecedores.naoPagos + fornecedorTransactions.filter((t) => t.statusPagamento === "Não Pago").length
  const totalGeralFornecedores = sampleData.fornecedores.totalGeral + fornecedorItems.length

  // Pagamentos
  const pagamentosDinheiro =
    sampleData.pagamentos.dinheiro +
    pagamentoTransactions.filter((p) => p.metodoPagamento === "Dinheiro").reduce((sum, p) => sum + p.valorTotal, 0)
  const pagamentosCartao =
    sampleData.pagamentos.cartao +
    pagamentoTransactions.filter((p) => p.metodoPagamento === "Cartão").reduce((sum, p) => sum + p.valorTotal, 0)
  const pagamentosDigitais =
    sampleData.pagamentos.digitais +
    pagamentoTransactions.filter((p) => p.metodoPagamento === "Digital").reduce((sum, p) => sum + p.valorTotal, 0)

  // Transferências
  const transferenciasEnviadas =
    sampleData.transferencias.enviadas +
    transferenciaTransactions.filter((t) => t.statusPagamento === "Pago").reduce((sum, t) => sum + t.valorTotal, 0)
  const transferenciasRecebidas =
    sampleData.transferencias.recebidas + transferenciaTransactions.reduce((sum, t) => sum + t.valorTotal, 0)
  const saldoTransferencias = transferenciasRecebidas - transferenciasEnviadas

  const dashboardCards = [
    {
      title: "Caixa",
      icon: TrendingUp,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
      hoverColor: "hover:bg-emerald-100",
      description: "Gerencie receitas e despesas do seu negócio",
      stats: [
        {
          label: "Receitas",
          value: totalReceitas,
          color: "text-emerald-600",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Despesas",
          value: totalDespesas,
          color: "text-red-500",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Saldo Total",
          value: saldoAtual, // Changed from totalRegistrosCaixa to saldoAtual
          color: "text-gray-600",
          isAnimated: true,
          formatAsUnits: true,
        },
      ],
      onPlusClick: () => setShowCaixaItemDialog(true),
      onRegisterClick: () => setShowCaixaTransactionDialog(true),
    },
    {
      title: "Estoque",
      icon: Package,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      hoverColor: "hover:bg-blue-100",
      description: "Controle entradas e saídas de produtos",
      stats: [
        {
          label: "EntradaStock",
          value: entradaStock,
          color: "text-emerald-600",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "SaidaStock",
          value: saidaStock,
          color: "text-red-500",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "TotalStock",
          value: totalStock,
          color: "text-blue-600",
          isAnimated: true,
          formatAsUnits: true,
        },
      ],
      onPlusClick: () => setShowEstoqueItemDialog(true),
      onRegisterClick: () => setShowEstoqueTransactionDialog(true),
    },
    {
      title: "Clientes",
      icon: Users,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
      hoverColor: "hover:bg-purple-100",
      description: "Gerencie relacionamento com clientes",
      stats: [
        {
          label: "Pagos",
          value: clientesPagos,
          color: "text-emerald-600",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "Devedores",
          value: clientesDevedores,
          color: "text-red-500",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "Total Geral",
          value: totalGeralClientes,
          color: "text-purple-600",
          isAnimated: true,
          formatAsUnits: true,
        },
      ],
      onPlusClick: () => setShowClienteItemDialog(true),
      onRegisterClick: () => setShowClienteTransactionDialog(true),
    },
    {
      title: "Fornecedores",
      icon: TrendingDown,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      textColor: "text-orange-600",
      hoverColor: "hover:bg-orange-100",
      description: "Controle pagamentos a fornecedores",
      stats: [
        {
          label: "Pagos",
          value: fornecedoresPagos,
          color: "text-emerald-600",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "Não Pagos",
          value: fornecedoresNaoPagos,
          color: "text-red-500",
          isAnimated: true,
          formatAsUnits: true,
        },
        {
          label: "Total Geral",
          value: totalGeralFornecedores,
          color: "text-orange-600",
          isAnimated: true,
          formatAsUnits: true,
        },
      ],
      onPlusClick: () => setShowFornecedorItemDialog(true),
      onRegisterClick: () => setShowFornecedorTransactionDialog(true),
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
          value: transferenciasEnviadas,
          color: "text-red-500",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Recebidas",
          value: transferenciasRecebidas,
          color: "text-emerald-600",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Saldo",
          value: saldoTransferencias,
          color: "text-indigo-600",
          prefix: "Kz ",
          isAnimated: true,
        },
      ],
      onPlusClick: null, // Sem ação no ícone +
      onRegisterClick: () => setShowTransferenciaTransactionDialog(true),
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
          value: pagamentosDinheiro,
          color: "text-yellow-600",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Cartão",
          value: pagamentosCartao,
          color: "text-blue-600",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Digitais",
          value: pagamentosDigitais,
          color: "text-emerald-600",
          prefix: "Kz ",
          isAnimated: true,
        },
      ],
      onPlusClick: null, // Sem ação no ícone +
      onRegisterClick: () => setShowPagamentoTransactionDialog(true),
    },
  ]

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
            {/* Video Tutorial Section */}
            <div className="mb-8">
              <VideoTutorials />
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
                        <AnimatedCounter value={saldoAtual} prefix="Kz " duration={2500} className="text-white" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 pt-8 border-t border-white/20">
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Receitas</span>
                        <span className="text-white font-bold text-lg">
                          <AnimatedCounter value={totalReceitas} prefix="Kz " duration={2000} className="text-white" />
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Despesas</span>
                        <span className="text-white font-bold text-lg">
                          <AnimatedCounter value={totalDespesas} prefix="Kz " duration={2000} className="text-white" />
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
                          className={`group hover:shadow-2xl transition-all duration-500 border-[#E6E6E6] shadow-lg transform hover:-translate-y-2 hover:scale-[1.02] ${card.hoverColor} overflow-hidden relative min-h-[420px] bg-white/80 backdrop-blur-sm dark:bg-gray-800/80`}
                        >
                          {/* Decorative Background Elements */}
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/10 to-white/5 rounded-full -translate-y-12 translate-x-12"></div>
                          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-full translate-y-8 -translate-x-8"></div>

                          <CardHeader className="pb-4 relative z-10">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-4">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 cursor-help`}
                                    >
                                      <Icon className="w-7 h-7 lg:w-12 lg:h-12 text-white" />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{card.description}</p>
                                  </TooltipContent>
                                </Tooltip>
                                <CardTitle
                                  className={`text-lg font-bold ${card.textColor} group-hover:scale-105 transition-transform duration-300`}
                                >
                                  {card.title}
                                </CardTitle>
                              </div>
                              {card.onPlusClick && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      className={`rounded-full w-12 h-12 p-0 bg-gradient-to-br ${card.color} hover:scale-125 hover:rotate-90 transition-all duration-500 shadow-xl`}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        card.onPlusClick?.()
                                      }}
                                    >
                                      <Plus className="w-6 h-6 text-white" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Adicionar novo item</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </CardHeader>

                          <CardContent className="pt-0 pb-6 relative z-10 flex-1 flex flex-col">
                            <div className="grid grid-cols-1 gap-5 mb-8 flex-1">
                              {card.stats.map((stat, statIndex) => (
                                <div
                                  key={statIndex}
                                  className="flex justify-between items-center p-5 bg-white/70 dark:bg-gray-700/70 rounded-xl backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300 hover:bg-white/90 dark:hover:bg-gray-700/90"
                                >
                                  <span className="text-sm text-gray-700 dark:text-gray-300 font-semibold">
                                    {stat.label}
                                  </span>
                                  <span className={`text-base font-bold ${stat.color}`}>
                                    {stat.isAnimated ? (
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

                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  className={`w-full bg-gradient-to-r ${card.color} hover:shadow-xl transition-all duration-500 text-white border-0 group-hover:scale-105 py-5 font-bold text-base rounded-xl hover:rounded-2xl`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    card.onRegisterClick()
                                  }}
                                >
                                  Registrar
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Registrar nova transação</p>
                              </TooltipContent>
                            </Tooltip>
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
    </div>
  )
}
