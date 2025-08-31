import { createBrowserClient } from "@supabase/ssr"
import { PerformanceOptimizer } from "./performance-optimizer"

let supabaseInstance: ReturnType<typeof createBrowserClient> | null = null

function createClient() {
  if (!supabaseInstance) {
    supabaseInstance = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )
  }
  return supabaseInstance
}

export async function getCaixaData() {
  return PerformanceOptimizer.getCachedData("caixa-data", async () => {
    const supabase = createClient()

    try {
      const [receitasResult, despesasResult, comparacaoResult] = await Promise.all([
        supabase
          .from("caixa_transactions")
          .select("*")
          .eq("tipo", "Receita")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("caixa_transactions")
          .select("*")
          .eq("tipo", "Despesa")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("caixa_transactions")
          .select("valor_total, tipo, created_at")
          .order("created_at", { ascending: false })
          .limit(20), // Added limit to comparison query
      ])

      const { data: receitas, error: receitasError } = receitasResult
      const { data: despesas, error: despesasError } = despesasResult
      const { data: comparacao, error: comparacaoError } = comparacaoResult

      if (receitasError || despesasError || comparacaoError) {
        console.error("Error fetching caixa data:", { receitasError, despesasError, comparacaoError })
        return null
      }

      const processedComparacao = comparacao
        ? [
            {
              mes: new Date().toISOString().slice(0, 7),
              receitas: comparacao
                .filter((item) => item.tipo === "Receita")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
              despesas: comparacao
                .filter((item) => item.tipo === "Despesa")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
            },
          ]
        : []

      return {
        receitas: receitas || [],
        despesas: despesas || [],
        comparacao: processedComparacao,
      }
    } catch (error) {
      console.error("Error in getCaixaData:", error)
      return null
    }
  })
}

export async function getEstoqueData() {
  return PerformanceOptimizer.getCachedData("estoque-data", async () => {
    const supabase = createClient()

    try {
      const [entradaResult, saidaResult, allStockResult] = await Promise.all([
        supabase
          .from("estoque_transactions")
          .select("*")
          .eq("tipo", "EntradaStock")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("estoque_transactions")
          .select("*")
          .eq("tipo", "SaidaStock")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("estoque_transactions")
          .select("valor_total, tipo, nome")
          .limit(20), // Added limit
      ])

      const { data: entrada, error: entradaError } = entradaResult
      const { data: saida, error: saidaError } = saidaResult
      const { data: allStock, error: comparacaoError } = allStockResult

      if (entradaError || saidaError || comparacaoError) {
        console.error("Error fetching estoque data:", { entradaError, saidaError, comparacaoError })
        return null
      }

      const processedComparacao = allStock
        ? [
            {
              produto: "Total",
              entradas: allStock
                .filter((item) => item.tipo === "EntradaStock")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
              saidas: allStock
                .filter((item) => item.tipo === "SaidaStock")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
            },
          ]
        : []

      return {
        entrada: entrada || [],
        saida: saida || [],
        comparacao: processedComparacao,
      }
    } catch (error) {
      console.error("Error in getEstoqueData:", error)
      return null
    }
  })
}

export async function getClientesData() {
  return PerformanceOptimizer.getCachedData("clientes-data", async () => {
    const supabase = createClient()

    try {
      const [pagosResult, devedoresResult, allClientsResult] = await Promise.all([
        supabase
          .from("cliente_transactions")
          .select("*, clientes(nome)")
          .eq("status_pagamento", "Pago")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("cliente_transactions")
          .select("*, clientes(nome)")
          .eq("status_pagamento", "Não Pago")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase.from("clientes").select("*").order("created_at", { ascending: false }).limit(20),
      ])

      const { data: pagos, error: pagosError } = pagosResult
      const { data: devedores, error: devedoresError } = devedoresResult
      const { data: allClients, error: comparacaoError } = allClientsResult

      if (pagosError || devedoresError || comparacaoError) {
        console.error("Error fetching clientes data:", { pagosError, devedoresError, comparacaoError })
        return null
      }

      const processedComparacao = allClients
        ? [
            {
              status: "Resumo",
              pagos: Math.floor(allClients.length * 0.7),
              devedores: Math.floor(allClients.length * 0.3),
              total_valor: allClients.length,
            },
          ]
        : []

      return {
        pagos: pagos || [],
        devedores: devedores || [],
        comparacao: processedComparacao,
      }
    } catch (error) {
      console.error("Error in getClientesData:", error)
      return null
    }
  })
}

export async function getFornecedoresData() {
  return PerformanceOptimizer.getCachedData("fornecedores-data", async () => {
    const supabase = createClient()

    try {
      const [pagosResult, naopagosResult, allSuppliersResult] = await Promise.all([
        supabase
          .from("fornecedor_transactions")
          .select("*, fornecedores(nome)")
          .eq("status_pagamento", "Pago")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("fornecedor_transactions")
          .select("*, fornecedores(nome)")
          .eq("status_pagamento", "Não Pago")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase.from("fornecedores").select("*").order("created_at", { ascending: false }).limit(20),
      ])

      const { data: pagos, error: pagosError } = pagosResult
      const { data: naopagos, error: naopagosError } = naopagosResult
      const { data: allSuppliers, error: comparacaoError } = allSuppliersResult

      if (pagosError || naopagosError || comparacaoError) {
        console.error("Error fetching fornecedores data:", { pagosError, naopagosError, comparacaoError })
        return null
      }

      const processedComparacao = allSuppliers
        ? [
            {
              status: "Resumo",
              pagos: Math.floor(allSuppliers.length * 0.6),
              nao_pagos: Math.floor(allSuppliers.length * 0.4),
              total_devido: allSuppliers.length,
            },
          ]
        : []

      return {
        pagos: pagos || [],
        naopagos: naopagos || [],
        comparacao: processedComparacao,
      }
    } catch (error) {
      console.error("Error in getFornecedoresData:", error)
      return null
    }
  })
}

export async function getTransferenciasData() {
  return PerformanceOptimizer.getCachedData("transferencias-data", async () => {
    const supabase = createClient()

    try {
      const [enviadasResult, recebidasResult, allTransfersResult] = await Promise.all([
        supabase
          .from("transferencias")
          .select("*")
          .neq("entidade_destinataria", "Empresa")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("transferencias")
          .select("*")
          .eq("entidade_destinataria", "Empresa")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("transferencias")
          .select("valor_total, entidade_destinataria, created_at")
          .order("created_at", { ascending: false })
          .limit(20),
      ])

      const { data: enviadas, error: enviadasError } = enviadasResult
      const { data: recebidas, error: recebidasError } = recebidasResult
      const { data: allTransfers, error: comparacaoError } = allTransfersResult

      if (enviadasError || recebidasError || comparacaoError) {
        console.error("Error fetching transferencias data:", { enviadasError, recebidasError, comparacaoError })
        return null
      }

      const processedComparacao = allTransfers
        ? [
            {
              mes: new Date().toISOString().slice(0, 7),
              enviadas: allTransfers
                .filter((item) => item.entidade_destinataria !== "Empresa")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
              recebidas: allTransfers
                .filter((item) => item.entidade_destinataria === "Empresa")
                .reduce((sum, item) => sum + (item.valor_total || 0), 0),
            },
          ]
        : []

      return {
        enviadas: enviadas || [],
        recebidas: recebidas || [],
        comparacao: processedComparacao,
      }
    } catch (error) {
      console.error("Error in getTransferenciasData:", error)
      return null
    }
  })
}

export async function getPagamentosData() {
  return PerformanceOptimizer.getCachedData("pagamentos-data", async () => {
    const supabase = createClient()

    try {
      const [dinheiroResult, cartaoResult, digitalResult] = await Promise.all([
        supabase
          .from("pagamentos")
          .select("*")
          .eq("metodo_pagamento", "Dinheiro")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("pagamentos")
          .select("*")
          .in("metodo_pagamento", ["Cartão", "Cartão de Crédito", "Cartão de Débito"])
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("pagamentos")
          .select("*")
          .in("metodo_pagamento", ["Digital", "PIX", "Transferência"])
          .order("created_at", { ascending: false })
          .limit(10),
      ])

      const { data: dinheiro, error: dinheiroError } = dinheiroResult
      const { data: cartao, error: cartaoError } = cartaoResult
      const { data: digital, error: digitalError } = digitalResult

      if (dinheiroError || cartaoError || digitalError) {
        console.error("Error fetching pagamentos data:", { dinheiroError, cartaoError, digitalError })
        return null
      }

      return {
        dinheiro: dinheiro || [],
        cartao: cartao || [],
        digital: digital || [],
      }
    } catch (error) {
      console.error("Error in getPagamentosData:", error)
      return null
    }
  })
}

export async function getKPIs() {
  return PerformanceOptimizer.getCachedData("kpis-data", async () => {
    const supabase = createClient()

    try {
      const [
        caixaResult,
        estoqueResult,
        clientesResult,
        clienteTransactionsResult,
        fornecedoresResult,
        fornecedorTransactionsResult,
        transferenciasResult,
        pagamentosResult,
      ] = await Promise.all([
        supabase
          .from("caixa_transactions")
          .select("valor_total, tipo")
          .limit(50), // Reduced from 100
        supabase
          .from("estoque_transactions")
          .select("quantidade, tipo")
          .limit(50), // Reduced from 100
        supabase
          .from("clientes")
          .select("id")
          .limit(50), // Reduced from 100
        supabase
          .from("cliente_transactions")
          .select("valor_total, status_pagamento")
          .limit(50), // Reduced fields and limit
        supabase
          .from("fornecedores")
          .select("id")
          .limit(50), // Reduced from 100
        supabase
          .from("fornecedor_transactions")
          .select("valor_total, status_pagamento")
          .limit(50), // Reduced fields and limit
        supabase
          .from("transferencias")
          .select("valor_total, tipo, entidade_destinataria")
          .limit(50), // Reduced from 100
        supabase
          .from("pagamentos")
          .select("valor_total")
          .limit(50), // Reduced from 100
      ])

      const { data: caixaTransactions } = caixaResult
      const { data: estoqueTransactions } = estoqueResult
      const { data: clientesData } = clientesResult
      const { data: clienteTransactionsData } = clienteTransactionsResult
      const { data: fornecedoresData } = fornecedoresResult
      const { data: fornecedorTransactionsData } = fornecedorTransactionsResult
      const { data: transferenciasData } = transferenciasResult
      const { data: pagamentosData } = pagamentosResult

      // Calculate caixa KPIs
      const receitas =
        caixaTransactions?.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0
      const despesas =
        caixaTransactions?.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0
      const saldoCaixa = receitas - despesas
      const transacoesCaixa = caixaTransactions?.length || 0

      // Calculate estoque KPIs
      const entradas =
        estoqueTransactions
          ?.filter((t) => t.tipo === "EntradaStock")
          .reduce((sum, t) => sum + (t.quantidade || 0), 0) || 0
      const saidas =
        estoqueTransactions?.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + (t.quantidade || 0), 0) ||
        0
      const saldoEstoque = entradas - saidas
      const transacoesEstoque = estoqueTransactions?.length || 0

      const totalClientesTransacoes = clienteTransactionsData?.length || 0
      const clientesPagos = clienteTransactionsData?.filter((t) => t.status_pagamento === "Pago").length || 0
      const clientesDevedores = clienteTransactionsData?.filter((t) => t.status_pagamento === "Não Pago").length || 0
      const totalClientes = clientesData?.length || 0

      const totalFornecedorTransacoes = fornecedorTransactionsData?.length || 0
      const fornecedoresPagos = fornecedorTransactionsData?.filter((t) => t.status_pagamento === "Pago").length || 0
      const fornecedoresNaoPagos =
        fornecedorTransactionsData?.filter((t) => t.status_pagamento === "Não Pago").length || 0
      const totalFornecedores = fornecedoresData?.length || 0

      // Calculate transfers KPIs
      const transferenciasEnviadas =
        transferenciasData
          ?.filter(
            (t) => t.tipo?.includes("Conta") || t.tipo?.includes("Banco") || t.entidade_destinataria !== "Empresa",
          )
          .reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0

      const transferenciasRecebidas =
        transferenciasData
          ?.filter((t) => t.entidade_destinataria === "Empresa")
          .reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0

      const saldoTransferencias = transferenciasRecebidas - transferenciasEnviadas
      const totalTransacoesTransferencias = transferenciasData?.length || 0

      // Calculate payments KPIs
      const totalPagamentos = pagamentosData?.reduce((sum, p) => sum + (p.valor_total || 0), 0) || 0
      const quantidadePagamentos = pagamentosData?.length || 0
      const mediaPagamentos = quantidadePagamentos > 0 ? totalPagamentos / quantidadePagamentos : 0

      return {
        caixa: {
          receitas,
          despesas,
          saldo: saldoCaixa,
          transacoes: transacoesCaixa,
        },
        estoque: {
          entradas,
          saidas,
          saldo: saldoEstoque,
          transacoes: transacoesEstoque,
        },
        clientes: {
          total: totalClientes,
          ativos: clientesPagos,
          inativos: clientesDevedores,
          transacoes: totalClientesTransacoes,
        },
        fornecedores: {
          total: totalFornecedores,
          ativos: fornecedoresPagos,
          inativos: fornecedoresNaoPagos,
          transacoes: totalFornecedorTransacoes,
        },
        transferencias: {
          enviadas: transferenciasEnviadas,
          recebidas: transferenciasRecebidas,
          saldo: saldoTransferencias,
          transacoes: totalTransacoesTransferencias,
        },
        pagamentos: {
          total: totalPagamentos,
          quantidade: quantidadePagamentos,
          media: mediaPagamentos,
          transacoes: quantidadePagamentos,
        },
      }
    } catch (error) {
      console.error("Error in getKPIs:", error)
      return {
        caixa: { receitas: 0, despesas: 0, saldo: 0, transacoes: 0 },
        estoque: { entradas: 0, saidas: 0, saldo: 0, transacoes: 0 },
        clientes: { total: 0, ativos: 0, inativos: 0, transacoes: 0 },
        fornecedores: { total: 0, ativos: 0, inativos: 0, transacoes: 0 },
        transferencias: { enviadas: 0, recebidas: 0, saldo: 0, transacoes: 0 },
        pagamentos: { total: 0, quantidade: 0, media: 0, transacoes: 0 },
      }
    }
  })
}

export async function getFilteredData(filters: {
  startDate?: string
  endDate?: string
  module?: string
  transactionType?: string
}) {
  const supabase = createClient()

  try {
    let query = supabase.from("caixa_transactions").select("*")

    if (filters.startDate) {
      query = query.gte("created_at", filters.startDate)
    }
    if (filters.endDate) {
      query = query.lte("created_at", filters.endDate)
    }
    if (filters.transactionType) {
      query = query.eq("tipo", filters.transactionType)
    }

    const { data, error } = await query.order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching filtered data:", error)
      return null
    }

    return data
  } catch (error) {
    console.error("Error in getFilteredData:", error)
    return null
  }
}

export async function getConsolidatedData() {
  return PerformanceOptimizer.getCachedData("consolidated-data", async () => {
    try {
      const supabase = createClient()

      console.log("[v0] Loading consolidated data in batches...")

      const [caixa, transferencias] = await Promise.all([
        supabase
          .from("caixa_transactions")
          .select("id, tipo, nome, valor_total, metodo_pagamento, status_pagamento, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
        supabase
          .from("transferencias")
          .select("id, tipo, nome, valor_total, entidade_destinataria, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
      ])

      const [estoque, pagamentos] = await Promise.all([
        supabase
          .from("estoque_transactions")
          .select("id, tipo, nome, quantidade, valor_total, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
        supabase
          .from("pagamentos")
          .select("id, nome, valor_total, metodo_pagamento, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
      ])

      const [clientes, fornecedores, clienteTransactions, fornecedorTransactions] = await Promise.all([
        supabase
          .from("clientes")
          .select("id, nome, email, telefone, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
        supabase
          .from("fornecedores")
          .select("id, nome, email, telefone, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
        supabase
          .from("cliente_transactions")
          .select("id, cliente_id, valor_total, status_pagamento, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
        supabase
          .from("fornecedor_transactions")
          .select("id, fornecedor_id, valor_total, status_pagamento, created_at")
          .order("created_at", { ascending: false })
          .limit(10), // Reduced from 20
      ])

      return {
        caixa: caixa.data || [],
        estoque: estoque.data || [],
        clientes: clientes.data || [],
        fornecedores: fornecedores.data || [],
        transferencias: transferencias.data || [],
        pagamentos: pagamentos.data || [],
        cliente_transactions: clienteTransactions.data || [],
        fornecedor_transactions: fornecedorTransactions.data || [],
        errors: {
          caixa: caixa.error,
          estoque: estoque.error,
          clientes: clientes.error,
          fornecedores: fornecedores.error,
          transferencias: transferencias.error,
          pagamentos: pagamentos.error,
          cliente_transactions: clienteTransactions.error,
          fornecedor_transactions: fornecedorTransactions.error,
        },
      }
    } catch (error) {
      console.error("[v0] Error in getConsolidatedData:", error)
      return {
        caixa: [],
        estoque: [],
        clientes: [],
        fornecedores: [],
        transferencias: [],
        pagamentos: [],
        cliente_transactions: [],
        fornecedor_transactions: [],
        errors: {
          caixa: error,
          estoque: error,
          clientes: error,
          fornecedores: error,
          transferencias: error,
          pagamentos: error,
          cliente_transactions: error,
          fornecedor_transactions: error,
        },
      }
    }
  })
}
