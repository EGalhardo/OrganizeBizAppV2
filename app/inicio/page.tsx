"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, TrendingUp, TrendingDown, Users, Package, CreditCard, ArrowUpDown, DollarSign, ArrowRight, Calendar, FileText } from 'lucide-react'
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { VideoTutorials } from "@/components/video-tutorials"
import { AnimatedCounter } from "@/components/animated-counter"
import { useToast } from "@/hooks/use-toast"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { AnalysisChart } from "@/components/analysis-chart"
import Link from "next/link"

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
  }, [toast])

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

  // Mostrar toast de boas-vindas na primeira visita

  // Handlers para submissão dos formulários de itens
  const handleCaixaItemSubmit = (data: Omit<CaixaItem, "id">) => {
    const newItem: CaixaItem = {
      ...data,
      id: Date.now().toString(),
    }
    setCaixaItems([...caixaItems, newItem])
    toast({
      title: "Item de caixa adicionado!",
      description: `${data.nome} foi adicionado com sucesso.`, // Corrigido para data.nome
      variant: "success",
    })
  }

  const handleEstoqueItemSubmit = (data: Omit<EstoqueItem, "id">) => {
    const newItem: EstoqueItem = {
      ...data,
      id: Date.now().toString(),
    }
    setEstoqueItems([...estoqueItems, newItem])
    toast({
      title: "Produto adicionado ao estoque!",
      description: `${data.nome} foi adicionado com sucesso.`,
      variant: "success",
    })
  }

  const handleClienteItemSubmit = (data: Omit<ClienteItem, "id">) => {
    const newItem: ClienteItem = {
      ...data,
      id: Date.now().toString(),
    }
    setClienteItems([...clienteItems, newItem])
    toast({
      title: "Cliente cadastrado!",
      description: `${data.nome} foi cadastrado com sucesso.`,
      variant: "success",
    })
  }

  const handleFornecedorItemSubmit = (data: Omit<FornecedorItem, "id">) => {
    const newItem: FornecedorItem = {
      ...data,
      id: Date.now().toString(),
    }
    setFornecedorItems([...fornecedorItems, newItem])
    toast({
      title: "Fornecedor cadastrado!",
      description: `${data.nome} foi cadastrado com sucesso.`,
      variant: "success",
    })
  }

  // Handlers para submissão dos formulários de transações
  const handleCaixaTransactionSubmit = (data: Omit<CaixaTransaction, "id" | "data">) => {
    const newTransaction: CaixaTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setCaixaTransactions([...caixaTransactions, newTransaction])
    toast({
      title: "Transação registrada!",
      description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
      variant: "success",
    })
  }

  const handleEstoqueTransactionSubmit = (data: Omit<EstoqueTransaction, "id" | "data">) => {
    const newTransaction: EstoqueTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setEstoqueTransactions([...estoqueTransactions, newTransaction])
    toast({
      title: "Movimentação de estoque registrada!",
      description: `${data.tipo} de ${data.quantidade} unidades foi registrada.`,
      variant: "success",
    })
  }

  const handleClienteTransactionSubmit = (data: Omit<ClienteTransaction, "id" | "data">) => {
    const newTransaction: ClienteTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setClienteTransactions([...clienteTransactions, newTransaction])
    toast({
      title: "Transação de cliente registrada!",
      description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
      variant: "success",
    })
  }

  const handleFornecedorTransactionSubmit = (data: Omit<FornecedorTransaction, "id" | "data">) => {
    const newTransaction: FornecedorTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setFornecedorTransactions([...fornecedorTransactions, newTransaction])
    toast({
      title: "Transação de fornecedor registrada!",
      description: `Transação de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
      variant: "success",
    })
  }

  const handlePagamentoTransactionSubmit = (data: Omit<PagamentoTransaction, "id" | "data">) => {
    const newTransaction: PagamentoTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setPagamentoTransactions([...pagamentoTransactions, newTransaction])
    toast({
      title: "Pagamento registrado!",
      description: `Pagamento de Kz ${data.valorTotal.toLocaleString()} via ${data.metodoPagamento} foi registrado.`,
      variant: "success",
    })
  }

  const handleTransferenciaTransactionSubmit = (data: Omit<TransferenciaTransaction, "id" | "data">) => {
    const newTransaction: TransferenciaTransaction = {
      ...data,
      id: Date.now().toString(),
      data: new Date(),
    }
    setTransferenciaTransactions([...transferenciaTransactions, newTransaction])
    toast({
      title: "Transferência registrada!",
      description: `Transferência de Kz ${data.valorTotal.toLocaleString()} foi registrada.`,
      variant: "success",
    })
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

  const salesData = [
    { name: "Jan", vendas: 4000, despesas: 2400 },
    { name: "Fev", vendas: 3000, despesas: 1398 },
    { name: "Mar", vendas: 2000, despesas: 9800 },
    { name: "Abr", vendas: 2780, despesas: 3908 },
    { name: "Mai", vendas: 1890, despesas: 4800 },
    { name: "Jun", vendas: 2390, despesas: 3800 },
    { name: "Jul", vendas: 3490, despesas: 4300 },
  ]

  const productSalesData = [
    { name: "Produto A", vendas: 120 },
    { name: "Produto B", vendas: 90 },
    { name: "Produto C", vendas: 75 },
    { name: "Produto D", vendas: 50 },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Visão Geral do Negócio</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Um resumo rápido das métricas mais importantes do seu negócio.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/analise">
                    <Button>
                      Ver Análises Completas <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Receita Total</CardDescription>
                  <CardTitle className="text-4xl">
                    <AnimatedCounter from={0} to={15000} prefix="Kz " decimals={2} />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +10% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Despesas Totais</CardDescription>
                  <CardTitle className="text-4xl">
                    <AnimatedCounter from={0} to={7500} prefix="Kz " decimals={2} />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    -5% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardFooter>
              </Card>
            </div>

            <AnalysisChart
              title="Vendas vs. Despesas Mensais"
              description="Comparativo de vendas e despesas ao longo do tempo."
              data={salesData}
              dataKeys={[
                { name: "vendas", color: "hsl(var(--chart-1))", type: "line" },
                { name: "despesas", color: "hsl(var(--chart-2))", type: "line" },
              ]}
              xAxisKey="name"
            />

            <Card>
              <CardHeader className="px-7">
                <CardTitle>Transações Recentes</CardTitle>
                <CardDescription>
                  Últimas movimentações de caixa e estoque.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="flex items-center gap-4">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    <div>
                      <div className="font-medium">Venda de Serviço (Cliente A)</div>
                      <div className="text-sm text-muted-foreground">Kz 1.200,00 - 25/10/2023</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Package className="h-5 w-5 text-blue-500" />
                    <div>
                      <div className="font-medium">Entrada de Estoque (Produto X)</div>
                      <div className="text-sm text-muted-foreground">50 unidades - 24/10/2023</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Users className="h-5 w-5 text-purple-500" />
                    <div>
                      <div className="font-medium">Novo Cliente Cadastrado (Maria S.)</div>
                      <div className="text-sm text-muted-foreground">23/10/2023</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:gap-8">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Clientes Ativos</CardDescription>
                <CardTitle className="text-4xl">
                  <AnimatedCounter from={0} to={450} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  Clientes que interagiram este mês
                </div>
              </CardContent>
              <CardFooter>
                <Users className="h-4 w-4 text-blue-500" />
              </CardFooter>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Próximos Agendamentos</CardDescription>
                <CardTitle className="text-4xl">
                  <AnimatedCounter from={0} to={5} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  Agendamentos para os próximos 7 dias
                </div>
              </CardContent>
              <CardFooter>
                <Calendar className="h-4 w-4 text-orange-500" />
              </CardFooter>
            </Card>

            <AnalysisChart
              title="Vendas por Produto"
              description="Distribuição das vendas pelos principais produtos."
              data={productSalesData}
              dataKeys={[{ name: "vendas", color: "hsl(var(--chart-3))", type: "bar" }]}
              xAxisKey="name"
            />

            <Card>
              <CardHeader>
                <CardTitle>Tarefas Pendentes</CardTitle>
                <CardDescription>
                  Tarefas importantes que precisam da sua atenção.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="flex items-center gap-4">
                    <Clock className="h-5 w-5 text-red-500" />
                    <div>
                      <div className="font-medium">Revisar Orçamento Anual</div>
                      <div className="text-sm text-muted-foreground">Vencimento: 30/11/2023</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <FileText className="h-5 w-5 text-orange-500" />
                    <div>
                      <div className="font-medium">Enviar Fatura ao Cliente B</div>
                      <div className="text-sm text-muted-foreground">Pendente desde: 20/10/2023</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
