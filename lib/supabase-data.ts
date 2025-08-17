import { createBrowserClient } from "@supabase/ssr"

function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}

export async function getCaixaData() {
  const supabase = createClient()

  try {
    // Fetch receitas (revenues)
    const { data: receitas, error: receitasError } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("tipo", "Receita") // Fixed case sensitivity for tipo values
      .order("created_at", { ascending: false })
      .limit(10)

    // Fetch despesas (expenses)
    const { data: despesas, error: despesasError } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("tipo", "Despesa") // Fixed case sensitivity for tipo values
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: comparacao, error: comparacaoError } = await supabase
      .from("caixa_transactions")
      .select("valor_total, tipo, created_at") // Changed valor to valor_total to match schema
      .order("created_at", { ascending: false })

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
              .reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed valor to valor_total
            despesas: comparacao
              .filter((item) => item.tipo === "Despesa")
              .reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed valor to valor_total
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
}

export async function getEstoqueData() {
  const supabase = createClient()

  try {
    // Fetch entradas (stock in)
    const { data: entrada, error: entradaError } = await supabase
      .from("estoque_transactions")
      .select("*")
      .eq("tipo", "EntradaStock") // Fixed tipo value to match schema
      .order("created_at", { ascending: false })
      .limit(10)

    // Fetch saidas (stock out)
    const { data: saida, error: saidaError } = await supabase
      .from("estoque_transactions")
      .select("*")
      .eq("tipo", "SaidaStock") // Fixed tipo value to match schema
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: allStock, error: comparacaoError } = await supabase
      .from("estoque_transactions")
      .select("valor_total, tipo, nome") // Changed valor to valor_total and produto to nome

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
              .reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed valor to valor_total
            saidas: allStock
              .filter((item) => item.tipo === "SaidaStock")
              .reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed valor to valor_total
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
}

export async function getClientesData() {
  const supabase = createClient()

  try {
    // Fetch paid clients
    const { data: pagos, error: pagosError } = await supabase
      .from("cliente_transactions")
      .select("*")
      .eq("status_pagamento", "Pago") // Fixed column name and value
      .order("created_at", { ascending: false })
      .limit(10)

    // Fetch debtor clients
    const { data: devedores, error: devedoresError } = await supabase
      .from("cliente_transactions")
      .select("*")
      .eq("status_pagamento", "Não Pago") // Fixed column name and value
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: allClients, error: comparacaoError } = await supabase
      .from("cliente_transactions")
      .select("valor_total, status_pagamento") // Fixed column names

    if (pagosError || devedoresError || comparacaoError) {
      console.error("Error fetching clientes data:", { pagosError, devedoresError, comparacaoError })
      return null
    }

    const processedComparacao = allClients
      ? [
          {
            status: "Resumo",
            pagos: allClients.filter((item) => item.status_pagamento === "Pago").length,
            devedores: allClients.filter((item) => item.status_pagamento === "Não Pago").length,
            total_valor: allClients.reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed valor to valor_total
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
}

export async function getFornecedoresData() {
  const supabase = createClient()

  try {
    const { data: pagos, error: pagosError } = await supabase
      .from("fornecedor_transactions")
      .select("*")
      .eq("status_pagamento", "Pago")
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: naopagos, error: naopagosError } = await supabase
      .from("fornecedor_transactions")
      .select("*")
      .eq("status_pagamento", "Não Pago")
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: allSuppliers, error: comparacaoError } = await supabase
      .from("fornecedor_transactions")
      .select("valor_total, status_pagamento") // Changed to valor_total

    if (pagosError || naopagosError || comparacaoError) {
      console.error("Error fetching fornecedores data:", { pagosError, naopagosError, comparacaoError })
      return null
    }

    const processedComparacao = allSuppliers
      ? [
          {
            status: "Resumo",
            pagos: allSuppliers.filter((item) => item.status_pagamento === "Pago").length,
            nao_pagos: allSuppliers.filter((item) => item.status_pagamento === "Não Pago").length,
            total_devido: allSuppliers.reduce((sum, item) => sum + (item.valor_total || 0), 0), // Changed to valor_total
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
}

export async function getTransferenciasData() {
  const supabase = createClient()

  try {
    // Fetch sent transfers
    const { data: enviadas, error: enviadasError } = await supabase
      .from("transferencias")
      .select("*")
      .eq("tipo", "enviada")
      .order("created_at", { ascending: false })
      .limit(10)

    // Fetch received transfers
    const { data: recebidas, error: recebidasError } = await supabase
      .from("transferencias")
      .select("*")
      .eq("tipo", "recebida")
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: allTransfers, error: comparacaoError } = await supabase
      .from("transferencias")
      .select("valor, tipo, created_at")

    if (enviadasError || recebidasError || comparacaoError) {
      console.error("Error fetching transferencias data:", { enviadasError, recebidasError, comparacaoError })
      return null
    }

    const processedComparacao = allTransfers
      ? [
          {
            mes: new Date().toISOString().slice(0, 7),
            enviadas: allTransfers
              .filter((item) => item.tipo === "enviada")
              .reduce((sum, item) => sum + (item.valor || 0), 0),
            recebidas: allTransfers
              .filter((item) => item.tipo === "recebida")
              .reduce((sum, item) => sum + (item.valor || 0), 0),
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
}

export async function getPagamentosData() {
  const supabase = createClient()

  try {
    const { data: dinheiro, error: dinheiroError } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("metodo_pagamento", "Dinheiro")
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: cartao, error: cartaoError } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("metodo_pagamento", "Cartão")
      .order("created_at", { ascending: false })
      .limit(10)

    const { data: digital, error: digitalError } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("metodo_pagamento", "Digital")
      .order("created_at", { ascending: false })
      .limit(10)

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
}

export async function getKPIs() {
  const supabase = createClient()

  try {
    // Calculate KPIs using direct table queries instead of non-existent SQL function

    // Get caixa data
    const { data: caixaTransactions } = await supabase.from("caixa_transactions").select("valor_total, tipo")

    // Get estoque data
    const { data: estoqueTransactions } = await supabase.from("estoque_transactions").select("quantidade, tipo")

    // Get clients data
    const { data: clientesData } = await supabase.from("clientes").select("id, status")

    // Get suppliers data
    const { data: fornecedoresData } = await supabase.from("fornecedores").select("id, status")

    // Get transfers data
    const { data: transferenciasData } = await supabase.from("transferencias").select("valor, tipo")

    // Get payments data
    const { data: pagamentosData } = await supabase.from("pagamentos").select("valor_total")

    // Calculate caixa KPIs
    const receitas =
      caixaTransactions?.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0
    const despesas =
      caixaTransactions?.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0
    const saldoCaixa = receitas - despesas
    const transacoesCaixa = caixaTransactions?.length || 0

    // Calculate estoque KPIs
    const entradas =
      estoqueTransactions?.filter((t) => t.tipo === "EntradaStock").reduce((sum, t) => sum + (t.quantidade || 0), 0) ||
      0
    const saidas =
      estoqueTransactions?.filter((t) => t.tipo === "SaidaStock").reduce((sum, t) => sum + (t.quantidade || 0), 0) || 0
    const saldoEstoque = entradas - saidas
    const transacoesEstoque = estoqueTransactions?.length || 0

    // Calculate clients KPIs
    const totalClientes = clientesData?.length || 0
    const clientesAtivos = clientesData?.filter((c) => c.status === "ativo").length || 0
    const clientesInativos = totalClientes - clientesAtivos

    // Calculate suppliers KPIs
    const totalFornecedores = fornecedoresData?.length || 0
    const fornecedoresAtivos = fornecedoresData?.filter((f) => f.status === "ativo").length || 0
    const fornecedoresInativos = totalFornecedores - fornecedoresAtivos

    // Calculate transfers KPIs
    const totalTransferencias = transferenciasData?.reduce((sum, t) => sum + (t.valor || 0), 0) || 0
    const quantidadeTransferencias = transferenciasData?.length || 0
    const mediaTransferencias = quantidadeTransferencias > 0 ? totalTransferencias / quantidadeTransferencias : 0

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
        ativos: clientesAtivos,
        inativos: clientesInativos,
        transacoes: totalClientes,
      },
      fornecedores: {
        total: totalFornecedores,
        ativos: fornecedoresAtivos,
        inativos: fornecedoresInativos,
        transacoes: totalFornecedores,
      },
      transferencias: {
        total: totalTransferencias,
        quantidade: quantidadeTransferencias,
        media: mediaTransferencias,
        transacoes: quantidadeTransferencias,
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
      transferencias: { total: 0, quantidade: 0, media: 0, transacoes: 0 },
      pagamentos: { total: 0, quantidade: 0, media: 0, transacoes: 0 },
    }
  }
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
  try {
    const supabase = createClient()

    // Fetch data from all main tables
    const [caixa, estoque, clientes, fornecedores, transferencias, pagamentos] = await Promise.all([
      supabase.from("caixa_transactions").select("*").order("created_at", { ascending: false }),
      supabase.from("estoque_transactions").select("*").order("created_at", { ascending: false }),
      supabase.from("clientes").select("*").order("created_at", { ascending: false }),
      supabase.from("fornecedores").select("*").order("created_at", { ascending: false }),
      supabase.from("transferencias").select("*").order("created_at", { ascending: false }),
      supabase.from("pagamentos").select("*").order("created_at", { ascending: false }),
    ])

    return {
      caixa: caixa.data || [],
      estoque: estoque.data || [],
      clientes: clientes.data || [],
      fornecedores: fornecedores.data || [],
      transferencias: transferencias.data || [],
      pagamentos: pagamentos.data || [],
      errors: {
        caixa: caixa.error,
        estoque: estoque.error,
        clientes: clientes.error,
        fornecedores: fornecedores.error,
        transferencias: transferencias.error,
        pagamentos: pagamentos.error,
      },
    }
  } catch (error) {
    console.error("Error in getConsolidatedData:", error)
    return {
      caixa: [],
      estoque: [],
      clientes: [],
      fornecedores: [],
      transferencias: [],
      pagamentos: [],
      errors: {
        caixa: error,
        estoque: error,
        clientes: error,
        fornecedores: error,
        transferencias: error,
        pagamentos: error,
      },
    }
  }
}
