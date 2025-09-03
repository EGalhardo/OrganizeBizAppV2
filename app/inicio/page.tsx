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
import { createClient } from "@/lib/supabase/client"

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
  const supabase = createClient()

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

  const [caixaTotals, setCaixaTotals] = useState({
    receitas: 0,
    despesas: 0,
    saldo: 0,
  })

  const [estoqueTotals, setEstoqueTotals] = useState({
    entradaStock: 0,
    saidaStock: 0,
    totalStock: 0,
  })

  const [transferenciaTotals, setTransferenciaTotals] = useState({
    enviadas: 0,
    recebidas: 0,
    saldo: 0,
  })

  const fetchCaixaTotals = async () => {
    try {
      const { data: transactions, error } = await supabase.from("caixa_transactions").select("tipo, valor_total")

      if (error) {
        console.error("[v0] Erro ao buscar transações do caixa:", error.message)
        return
      }

      if (transactions) {
        console.log("[v0] Total de transações encontradas:", transactions.length)
        console.log("[v0] Todas as transações:", transactions)

        // Verificar tipos únicos
        const tiposUnicos = [...new Set(transactions.map((t) => t.tipo))]
        console.log("[v0] Tipos únicos encontrados:", tiposUnicos)

        const receitas = transactions
          .filter((t) => t.tipo === "Receita")
          .reduce((sum, t) => sum + (t.valor_total || 0), 0)

        const despesas = transactions
          .filter((t) => t.tipo === "Despesa")
          .reduce((sum, t) => sum + (t.valor_total || 0), 0)

        console.log("[v0] Receitas calculadas:", receitas)
        console.log("[v0] Despesas calculadas:", despesas)
        console.log("[v0] Saldo calculado:", receitas - despesas)

        setCaixaTotals({
          receitas,
          despesas,
          saldo: receitas - despesas,
        })
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar transações do caixa:", error)
    }
  }

  const fetchEstoqueTotals = async () => {
    try {
      const { data: transactions, error } = await supabase.from("estoque_movimentacoes").select("tipo, quantidade")

      if (error) {
        console.error("[v0] Erro ao buscar dados do estoque:", error)
        return
      }

      console.log("[v0] Dados do estoque:", transactions)
      console.log("[v0] Total de movimentações:", transactions?.length || 0)
      console.log("[v0] Tipos únicos:", [...new Set(transactions?.map((t) => t.tipo) || [])])

      const entradaStock =
        transactions?.filter((t) => t.tipo === "EntradaStock").reduce((sum, t) => sum + (t.quantidade || 0), 0) || 0

      const saidaStock =
        transactions?.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + (t.quantidade || 0), 0) || 0

      const totalStock = entradaStock - saidaStock

      console.log("[v0] Cálculos do estoque:", { entradaStock, saidaStock, totalStock })

      setEstoqueTotals({
        entradaStock,
        saidaStock,
        totalStock,
      })
    } catch (error) {
      console.error("[v0] Erro ao calcular totais do estoque:", error)
    }
  }

  const fetchTransferenciaTotals = async () => {
    try {
      const { data: transferencias, error } = await supabase.from("transferencias").select("tipo, valor_total")

      if (error) {
        console.error("[v0] Erro ao buscar transferências:", error)
        return
      }

      console.log("[v0] Transferências encontradas:", transferencias)

      const enviadas =
        transferencias?.filter((t) => t.tipo === "Enviada")?.reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0

      const recebidas =
        transferencias?.filter((t) => t.tipo === "Recebida")?.reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0

      const saldo = recebidas - enviadas

      console.log("[v0] Totais calculados - Enviadas:", enviadas, "Recebidas:", recebidas, "Saldo:", saldo)

      setTransferenciaTotals({
        enviadas,
        recebidas,
        saldo,
      })
    } catch (error) {
      console.error("[v0] Erro ao calcular totais de transferências:", error)
    }
  }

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
    fetchCaixaTotals()
    fetchEstoqueTotals()
    fetchTransferenciaTotals() // Adicionando chamada para buscar totais de transferências
  }, [toast])

  // Handlers para submissão dos formulários de itens
  const handleCaixaItemSubmit = async (data: Omit<CaixaItem, "id">) => {
    try {
      // Validar se o valor está dentro dos limites permitidos (DECIMAL(15,2))
      const maxValue = 9999999999999.99
      if (data.precoUnitario > maxValue) {
        toast({
          title: "Valor muito alto",
          description: `O preço unitário não pode exceder Kz ${maxValue.toLocaleString()}.`,
          variant: "destructive",
        })
        return
      }

      // Salvar no Supabase
      const { error } = await supabase.from("caixa_items").insert({
        nome: data.nome,
        preco_unitario: Number(data.precoUnitario.toFixed(2)), // Garantir 2 casas decimais
        foto: data.foto || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao adicionar item",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newItem: CaixaItem = {
        ...data,
        id: Date.now().toString(),
      }
      setCaixaItems([...caixaItems, newItem])

      setShowCaixaItemDialog(false)

      toast({
        title: "Item de caixa adicionado!",
        description: `${data.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleEstoqueItemSubmit = async (data: Omit<EstoqueItem, "id">) => {
    try {
      console.log("[v0] Salvando produto no estoque:", data)

      // Validar se o preço unitário está dentro dos limites da coluna DECIMAL(15,2)
      const maxValue = 9999999999999.99
      if (data.precoUnitario > maxValue) {
        toast({
          title: "Erro de validação",
          description: `O preço unitário não pode exceder ${maxValue.toLocaleString("pt-AO")} Kz`,
          variant: "destructive",
        })
        return
      }

      // Converter para number e arredondar para 2 casas decimais
      const precoUnitario = Math.round(Number(data.precoUnitario) * 100) / 100

      if (isNaN(precoUnitario) || precoUnitario < 0) {
        toast({
          title: "Erro de validação",
          description: "O preço unitário deve ser um número válido e positivo",
          variant: "destructive",
        })
        return
      }

      const { data: result, error } = await supabase
        .from("estoque_items")
        .insert([
          {
            nome: data.nome,
            preco_unitario: precoUnitario,
            foto: data.foto || null,
          },
        ])
        .select()

      if (error) {
        console.error("[v0] Erro ao salvar no Supabase:", error)
        if (error.message.includes("numeric field overflow")) {
          toast({
            title: "Erro de overflow numérico",
            description: "O valor do preço unitário é muito grande. Use um valor menor.",
            variant: "destructive",
          })
        } else {
          toast({
            title: "Erro ao salvar produto",
            description: `Erro: ${error.message}`,
            variant: "destructive",
          })
        }
        return
      }

      console.log("[v0] Produto salvo com sucesso:", result)

      // Atualizar estado local também
      const newItem: EstoqueItem = {
        id: result[0].id,
        nome: data.nome,
        precoUnitario: precoUnitario,
        foto: data.foto,
      }
      setEstoqueItems([...estoqueItems, newItem])

      toast({
        title: "Produto adicionado ao estoque!",
        description: `${data.nome} foi adicionado com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("[v0] Erro ao salvar no Supabase:", error)
      toast({
        title: "Erro ao salvar produto",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleClienteItemSubmit = async (data: Omit<ClienteItem, "id">) => {
    try {
      const nifPattern = /^[0-9]{12}[A-Z]{2}$/
      const formattedNif = data.nif.replace(/\s+/g, "").toUpperCase()

      // Validar formato do NIF (12 dígitos + 2 letras)
      if (!nifPattern.test(formattedNif)) {
        toast({
          title: "NIF inválido",
          description: "O NIF deve ter 12 dígitos seguidos de 2 letras maiúsculas (ex: 123456789012AB)",
          variant: "destructive",
        })
        return
      }

      const { error } = await supabase.from("clientes").insert({
        nome: data.nome,
        contacto: data.contacto,
        nif: formattedNif, // Usar NIF formatado
        foto: data.foto || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      if (error) {
        console.error("[v0] Erro ao salvar no Supabase:", error.message)
        toast({
          title: "Erro ao cadastrar cliente",
          description: `Erro ao salvar no Supabase: ${error.message}`,
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local para exibição imediata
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
    } catch (error) {
      console.error("[v0] Erro ao salvar no Supabase:", error)
      toast({
        title: "Erro ao cadastrar cliente",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleFornecedorItemSubmit = async (data: Omit<FornecedorItem, "id">) => {
    try {
      const nifPattern = /^[0-9]{12}[A-Z]{2}$/
      const formattedNif = data.nif.replace(/\s+/g, "").toUpperCase()

      // Validar formato do NIF (12 dígitos + 2 letras)
      if (!nifPattern.test(formattedNif)) {
        toast({
          title: "NIF inválido",
          description: "O NIF deve ter 12 dígitos seguidos de 2 letras maiúsculas (ex: 123456789012AB)",
          variant: "destructive",
        })
        return
      }

      const { error } = await supabase.from("fornecedores").insert({
        nome: data.nome,
        contacto: data.contacto,
        nif: formattedNif, // Usar NIF formatado
        foto: data.foto || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      if (error) {
        console.error("[v0] Erro ao salvar no Supabase:", error.message)
        toast({
          title: "Erro ao cadastrar fornecedor",
          description: `Erro ao salvar no Supabase: ${error.message}`,
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local para exibição imediata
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
    } catch (error) {
      console.error("[v0] Erro ao salvar no Supabase:", error)
      toast({
        title: "Erro ao cadastrar fornecedor",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  // Handlers para submissão dos formulários de transações
  const handleCaixaTransactionSubmit = async (data: Omit<CaixaTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("caixa_transactions").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        metodo_pagamento: data.metodoPagamento,
        status_pagamento: data.statusPagamento,
        entidade_devedora: data.entidadeDevedora || null,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar transação",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: CaixaTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setCaixaTransactions([...caixaTransactions, newTransaction])

      setShowCaixaTransactionDialog(false)

      toast({
        title: "Transação registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleEstoqueTransactionSubmit = async (data: Omit<EstoqueTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("estoque_movimentacoes").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar movimentação",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: EstoqueTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setEstoqueTransactions([...estoqueTransactions, newTransaction])

      setShowEstoqueTransactionDialog(false)

      toast({
        title: "Movimentação de estoque registrada!",
        description: `${data.tipo} de ${data.quantidade} unidades foi registrada com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleClienteTransactionSubmit = async (data: Omit<ClienteTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("cliente_transactions").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        metodo_pagamento: data.metodoPagamento,
        status_pagamento: data.statusPagamento,
        entidade_devedora: data.entidadeDevedora || null,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar transação",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: ClienteTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date().toISOString(),
      }
      setClienteTransactions([...clienteTransactions, newTransaction])

      setShowClienteTransactionDialog(false)

      toast({
        title: "Transação de cliente registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleFornecedorTransactionSubmit = async (data: Omit<FornecedorTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("fornecedor_transactions").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        metodo_pagamento: data.metodoPagamento,
        status_pagamento: data.statusPagamento,
        entidade_devedora: data.entidadeDevedora || null,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar transação",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: FornecedorTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date().toISOString(),
      }
      setFornecedorTransactions([...fornecedorTransactions, newTransaction])

      setShowFornecedorTransactionDialog(false)

      toast({
        title: "Transação de fornecedor registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handlePagamentoTransactionSubmit = async (data: Omit<PagamentoTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("pagamentos").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        metodo_pagamento: data.metodoPagamento,
        status_pagamento: data.statusPagamento,
        entidade_devedora: data.entidadeDevedora || null,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar pagamento",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: PagamentoTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date(),
      }
      setPagamentoTransactions([...pagamentoTransactions, newTransaction])

      setShowPagamentoTransactionDialog(false)

      toast({
        title: "Pagamento registrado!",
        description: `Pagamento de Kz ${data.valorTotal.toLocaleString()} via ${data.metodoPagamento} foi registrado com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleTransferenciaTransactionSubmit = async (data: Omit<TransferenciaTransaction, "id" | "data">) => {
    try {
      // Salvar no Supabase
      const { error } = await supabase.from("transferencias").insert({
        tipo: data.tipo,
        nome: data.nome,
        quantidade: data.quantidade,
        valor_total: data.valorTotal,
        metodo_pagamento: data.metodoPagamento,
        status_pagamento: data.statusPagamento,
        entidade_devedora: data.entidadeDevedora || null,
        anexo: data.anexo || null,
      })

      if (error) {
        console.error("Erro ao salvar no Supabase:", error)
        toast({
          title: "Erro ao registrar transferência",
          description: "Ocorreu um erro ao salvar os dados. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      // Atualizar estado local apenas se salvou com sucesso
      const newTransaction: TransferenciaTransaction = {
        ...data,
        id: Date.now().toString(),
        data: new Date().toISOString(),
      }
      setTransferenciaTransactions([...transferenciaTransactions, newTransaction])

      setShowTransferenciaTransactionDialog(false)

      toast({
        title: "Transferência registrada!",
        description: `${data.tipo} de Kz ${data.valorTotal.toLocaleString()} foi registrada com sucesso.`,
        variant: "success",
      })
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  // Estoque - usando dados reais do Supabase
  const entradaStock = estoqueTotals.entradaStock
  const saidaStock = estoqueTotals.saidaStock
  const totalStock = estoqueTotals.totalStock

  // Clientes
  const clientesPagos = clienteTransactions.filter((t) => t.statusPagamento === "Pago").length
  const clientesDevedores = clienteTransactions.filter((t) => t.statusPagamento === "Não Pago").length
  const totalGeralClientes = clienteItems.length

  // Fornecedores
  const fornecedoresPagos = fornecedorTransactions.filter((t) => t.statusPagamento === "Pago").length
  const fornecedoresNaoPagos = fornecedorTransactions.filter((t) => t.statusPagamento === "Não Pago").length
  const totalGeralFornecedores = fornecedorItems.length

  // Pagamentos
  const pagamentosDinheiro = pagamentoTransactions
    .filter((p) => p.metodoPagamento === "Dinheiro")
    .reduce((sum, p) => sum + p.valorTotal, 0)
  const pagamentosCartao = pagamentoTransactions
    .filter((p) => p.metodoPagamento === "Cartão")
    .reduce((sum, p) => sum + p.valorTotal, 0)
  const pagamentosDigitais = pagamentoTransactions
    .filter((p) => p.metodoPagamento === "Digital")
    .reduce((sum, p) => sum + p.valorTotal, 0)

  // Transferências
  const transferenciasEnviadas = transferenciaTotals.enviadas
  const transferenciasRecebidas = transferenciaTotals.recebidas
  const saldoTransferencias = transferenciaTotals.saldo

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
          value: caixaTotals.receitas,
          color: "text-emerald-600",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Despesas",
          value: caixaTotals.despesas,
          color: "text-red-500",
          prefix: "Kz ",
          isAnimated: true,
        },
        {
          label: "Saldo Total",
          value: caixaTotals.saldo,
          color: "text-gray-600",
          prefix: "Kz ",
          isAnimated: true,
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
                        <AnimatedCounter
                          value={caixaTotals.saldo}
                          prefix="Kz "
                          duration={2500}
                          className="text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 pt-8 border-t border-white/20">
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Receitas</span>
                        <span className="text-white font-bold text-lg">
                          <AnimatedCounter
                            value={caixaTotals.receitas}
                            prefix="Kz "
                            duration={2000}
                            className="text-white"
                          />
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <span className="text-blue-100 text-base font-medium">Despesas</span>
                        <span className="text-white font-bold text-lg">
                          <AnimatedCounter
                            value={caixaTotals.despesas}
                            prefix="Kz "
                            duration={2000}
                            className="text-white"
                          />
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
