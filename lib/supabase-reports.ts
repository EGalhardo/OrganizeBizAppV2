import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export interface ReportFilters {
  startDate?: string
  endDate?: string
  category?: string
  userId?: string
  module?: string
  transactionType?: string
}

export interface ScheduledReport {
  id: string
  name: string
  filters: ReportFilters
  format: "excel" | "pdf"
  frequency: "daily" | "weekly" | "monthly"
  nextRun: string
  isActive: boolean
  createdAt: string
}

export async function getConsolidatedReportData(filters: ReportFilters = {}) {
  try {
    console.log("[v0] Starting getConsolidatedReportData with filters:", filters)
    const { startDate, endDate, category, userId, module, transactionType } = filters

    // Buscar dados do caixa
    let caixaQuery = supabase
      .from("caixa_transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (startDate) caixaQuery = caixaQuery.gte("created_at", startDate)
    if (endDate) caixaQuery = caixaQuery.lte("created_at", endDate)
    if (userId) caixaQuery = caixaQuery.eq("user_id", userId)
    if (transactionType) caixaQuery = caixaQuery.eq("tipo", transactionType)

    // Buscar dados do estoque
    let estoqueQuery = supabase
      .from("estoque_transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (startDate) estoqueQuery = estoqueQuery.gte("created_at", startDate)
    if (endDate) estoqueQuery = estoqueQuery.lte("created_at", endDate)
    if (userId) estoqueQuery = estoqueQuery.eq("user_id", userId)
    if (transactionType) estoqueQuery = estoqueQuery.eq("tipo", transactionType)

    // Buscar dados de clientes
    let clientesQuery = supabase
      .from("cliente_transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (startDate) clientesQuery = clientesQuery.gte("created_at", startDate)
    if (endDate) clientesQuery = clientesQuery.lte("created_at", endDate)
    if (userId) clientesQuery = clientesQuery.eq("usuario_id", userId)

    // Buscar dados de fornecedores
    let fornecedoresQuery = supabase
      .from("fornecedor_transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (startDate) fornecedoresQuery = fornecedoresQuery.gte("created_at", startDate)
    if (endDate) fornecedoresQuery = fornecedoresQuery.lte("created_at", endDate)
    if (userId) fornecedoresQuery = fornecedoresQuery.eq("usuario_id", userId)

    // Buscar dados de transferências
    let transferenciasQuery = supabase
      .from("transferencias")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (startDate) transferenciasQuery = transferenciasQuery.gte("created_at", startDate)
    if (endDate) transferenciasQuery = transferenciasQuery.lte("created_at", endDate)
    if (userId) transferenciasQuery = transferenciasQuery.eq("usuario_id", userId)

    // Buscar dados de pagamentos
    let pagamentosQuery = supabase.from("pagamentos").select("*").order("created_at", { ascending: false }).limit(100)

    if (startDate) pagamentosQuery = pagamentosQuery.gte("created_at", startDate)
    if (endDate) pagamentosQuery = pagamentosQuery.lte("created_at", endDate)
    if (userId) pagamentosQuery = pagamentosQuery.eq("usuario_id", userId)

    console.log("[v0] Executing database queries...")

    // Executar todas as queries
    const [caixaResult, estoqueResult, clientesResult, fornecedoresResult, transferenciasResult, pagamentosResult] =
      await Promise.all([
        caixaQuery,
        estoqueQuery,
        clientesQuery,
        fornecedoresQuery,
        transferenciasQuery,
        pagamentosQuery,
      ])

    console.log("[v0] Query results:", {
      caixa: caixaResult.data?.length || 0,
      estoque: estoqueResult.data?.length || 0,
      clientes: clientesResult.data?.length || 0,
      fornecedores: fornecedoresResult.data?.length || 0,
      transferencias: transferenciasResult.data?.length || 0,
      pagamentos: pagamentosResult.data?.length || 0,
    })

    if (caixaResult.error) console.error("[v0] Caixa query error:", caixaResult.error)
    if (estoqueResult.error) console.error("[v0] Estoque query error:", estoqueResult.error)
    if (clientesResult.error) console.error("[v0] Clientes query error:", clientesResult.error)
    if (fornecedoresResult.error) console.error("[v0] Fornecedores query error:", fornecedoresResult.error)
    if (transferenciasResult.error) console.error("[v0] Transferencias query error:", transferenciasResult.error)
    if (pagamentosResult.error) console.error("[v0] Pagamentos query error:", pagamentosResult.error)

    const result = {
      caixa: caixaResult.data || [],
      estoque: estoqueResult.data || [],
      clientes: clientesResult.data || [],
      fornecedores: fornecedoresResult.data || [],
      transferencias: transferenciasResult.data || [],
      pagamentos: pagamentosResult.data || [],
      errors: {
        caixa: caixaResult.error,
        estoque: estoqueResult.error,
        clientes: clientesResult.error,
        fornecedores: fornecedoresResult.error,
        transferencias: transferenciasResult.error,
        pagamentos: pagamentosResult.error,
      },
    }

    console.log("[v0] Returning consolidated data with totals:", {
      caixa: result.caixa.length,
      estoque: result.estoque.length,
      clientes: result.clientes.length,
      fornecedores: result.fornecedores.length,
      transferencias: result.transferencias.length,
      pagamentos: result.pagamentos.length,
    })

    return result
  } catch (error) {
    console.error("[v0] Error in getConsolidatedReportData:", error)
    throw error
  }
}

export async function getCustomKPIs(filters: ReportFilters = {}) {
  try {
    console.log("[v0] Starting getCustomKPIs with filters:", filters)
    const data = await getConsolidatedReportData(filters)

    // Calcular KPIs do caixa
    const totalReceitas = data.caixa
      .filter((t) => t.tipo === "Receita")
      .reduce((sum, t) => sum + (t.valor_total || 0), 0)

    const totalDespesas = data.caixa
      .filter((t) => t.tipo === "Despesa")
      .reduce((sum, t) => sum + (t.valor_total || 0), 0)

    const saldoCaixa = totalReceitas - totalDespesas

    // Calcular KPIs do estoque
    const entradasEstoque = data.estoque
      .filter((t) => t.tipo === "EntradaStock")
      .reduce((sum, t) => sum + (t.quantidade || 0), 0)

    const saidasEstoque = data.estoque
      .filter((t) => t.tipo === "SaidaStock")
      .reduce((sum, t) => sum + (t.quantidade || 0), 0)

    const saldoEstoque = entradasEstoque - saidasEstoque

    // Calcular KPIs de clientes
    const totalVendasClientes = data.clientes.reduce((sum, t) => sum + (t.valor_total || 0), 0)
    const totalTransacoesClientes = data.clientes.length

    // Calcular KPIs de fornecedores
    const totalComprasFornecedores = data.fornecedores.reduce((sum, t) => sum + (t.valor_total || 0), 0)
    const totalTransacoesFornecedores = data.fornecedores.length

    // Calcular KPIs de transferências
    const transferenciasEnviadas = data.transferencias
      .filter((t) => t.entidade_destinataria !== "Empresa")
      .reduce((sum, t) => sum + (t.valor_total || 0), 0)

    const transferenciasRecebidas = data.transferencias
      .filter((t) => t.entidade_destinataria === "Empresa")
      .reduce((sum, t) => sum + (t.valor_total || 0), 0)

    // Calcular KPIs de pagamentos
    const totalPagamentos = data.pagamentos.reduce((sum, p) => sum + (p.valor_total || p.valor || 0), 0)

    const result = {
      caixa: {
        receitas: totalReceitas,
        despesas: totalDespesas,
        saldo: saldoCaixa,
        transacoes: data.caixa.length,
      },
      estoque: {
        entradas: entradasEstoque,
        saidas: saidasEstoque,
        saldo: saldoEstoque,
        transacoes: data.estoque.length,
      },
      clientes: {
        vendas: totalVendasClientes,
        recebimentos: totalVendasClientes * 0.8, // Estimativa
        pendente: totalVendasClientes * 0.2, // Estimativa
        transacoes: totalTransacoesClientes,
      },
      fornecedores: {
        compras: totalComprasFornecedores,
        pagamentos: totalComprasFornecedores * 0.9, // Estimativa
        pendente: totalComprasFornecedores * 0.1, // Estimativa
        transacoes: totalTransacoesFornecedores,
      },
      transferencias: {
        enviadas: transferenciasEnviadas,
        recebidas: transferenciasRecebidas,
        saldo: transferenciasRecebidas - transferenciasEnviadas,
        transacoes: data.transferencias.length,
      },
      pagamentos: {
        recebidos: totalPagamentos * 0.6, // Estimativa
        enviados: totalPagamentos * 0.4, // Estimativa
        saldo: totalPagamentos * 0.2, // Estimativa
        transacoes: data.pagamentos.length,
      },
    }

    console.log("[v0] Calculated KPIs:", result)
    return result
  } catch (error) {
    console.error("[v0] Error in getCustomKPIs:", error)
    throw error
  }
}

export async function saveScheduledReport(report: Omit<ScheduledReport, "id" | "createdAt">) {
  try {
    const { data, error } = await supabase
      .from("scheduled_reports")
      .insert([
        {
          ...report,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error("Erro ao salvar relatório agendado:", error)
    throw error
  }
}

export async function getScheduledReports() {
  try {
    const { data, error } = await supabase
      .from("scheduled_reports")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Erro ao buscar relatórios agendados:", error)
    throw error
  }
}

export async function updateScheduledReport(id: string, updates: Partial<ScheduledReport>) {
  try {
    const { data, error } = await supabase.from("scheduled_reports").update(updates).eq("id", id).select().single()

    if (error) throw error
    return data
  } catch (error) {
    console.error("Erro ao atualizar relatório agendado:", error)
    throw error
  }
}

export async function deleteScheduledReport(id: string) {
  try {
    const { error } = await supabase.from("scheduled_reports").delete().eq("id", id)

    if (error) throw error
    return true
  } catch (error) {
    console.error("Erro ao deletar relatório agendado:", error)
    throw error
  }
}

export async function getChartData(filters: ReportFilters = {}) {
  try {
    console.log("[v0] Starting getChartData with filters:", filters)
    const data = await getConsolidatedReportData(filters)

    // Agrupar dados por mês para o gráfico
    const monthlyData = {}

    // Processar dados do caixa
    data.caixa.forEach((transaction) => {
      const month = new Date(transaction.created_at).toLocaleDateString("pt-BR", { month: "short" })
      if (!monthlyData[month]) {
        monthlyData[month] = { name: month, receitas: 0, despesas: 0 }
      }

      if (transaction.tipo === "Receita") {
        monthlyData[month].receitas += transaction.valor_total || 0
      } else {
        monthlyData[month].despesas += transaction.valor_total || 0
      }
    })

    const chartResult = Object.values(monthlyData)
    console.log("[v0] Generated chart data:", chartResult)

    // Se não há dados, retorna dados mock para o gráfico
    if (chartResult.length === 0) {
      return [
        { name: "Jan", receitas: 0, despesas: 0 },
        { name: "Fev", receitas: 0, despesas: 0 },
        { name: "Mar", receitas: 0, despesas: 0 },
        { name: "Abr", receitas: 0, despesas: 0 },
        { name: "Mai", receitas: 0, despesas: 0 },
        { name: "Jun", receitas: 0, despesas: 0 },
      ]
    }

    return chartResult
  } catch (error) {
    console.error("[v0] Error in getChartData:", error)
    throw error
  }
}
