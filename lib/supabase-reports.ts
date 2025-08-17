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
    const { startDate, endDate, category, userId, module, transactionType } = filters

    // Buscar dados do caixa
    let caixaQuery = supabase.from("caixa_transactions").select("*").order("created_at", { ascending: false })

    if (startDate) caixaQuery = caixaQuery.gte("created_at", startDate)
    if (endDate) caixaQuery = caixaQuery.lte("created_at", endDate)
    if (userId) caixaQuery = caixaQuery.eq("user_id", userId)
    if (transactionType) caixaQuery = caixaQuery.eq("tipo", transactionType)

    // Buscar dados do estoque
    let estoqueQuery = supabase.from("estoque_transactions").select("*").order("created_at", { ascending: false })

    if (startDate) estoqueQuery = estoqueQuery.gte("created_at", startDate)
    if (endDate) estoqueQuery = estoqueQuery.lte("created_at", endDate)
    if (userId) estoqueQuery = estoqueQuery.eq("user_id", userId)
    if (transactionType) estoqueQuery = estoqueQuery.eq("tipo", transactionType)

    // Buscar dados de clientes
    let clientesQuery = supabase.from("clientes").select("*").order("created_at", { ascending: false })

    if (startDate) clientesQuery = clientesQuery.gte("created_at", startDate)
    if (endDate) clientesQuery = clientesQuery.lte("created_at", endDate)

    // Buscar dados de fornecedores
    let fornecedoresQuery = supabase.from("fornecedores").select("*").order("created_at", { ascending: false })

    if (startDate) fornecedoresQuery = fornecedoresQuery.gte("created_at", startDate)
    if (endDate) fornecedoresQuery = fornecedoresQuery.lte("created_at", endDate)

    // Buscar dados de transferências
    let transferenciasQuery = supabase.from("transferencias").select("*").order("created_at", { ascending: false })

    if (startDate) transferenciasQuery = transferenciasQuery.gte("created_at", startDate)
    if (endDate) transferenciasQuery = transferenciasQuery.lte("created_at", endDate)
    if (userId) transferenciasQuery = transferenciasQuery.eq("user_id", userId)

    // Buscar dados de pagamentos
    let pagamentosQuery = supabase.from("pagamentos").select("*").order("created_at", { ascending: false })

    if (startDate) pagamentosQuery = pagamentosQuery.gte("created_at", startDate)
    if (endDate) pagamentosQuery = pagamentosQuery.lte("created_at", endDate)
    if (userId) pagamentosQuery = pagamentosQuery.eq("user_id", userId)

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

    return {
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
  } catch (error) {
    console.error("Erro ao buscar dados consolidados:", error)
    throw error
  }
}

export async function getCustomKPIs(filters: ReportFilters = {}) {
  try {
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
    const totalClientes = data.clientes.length
    const clientesAtivos = data.clientes.filter((c) => c.status === "ativo").length

    // Calcular KPIs de fornecedores
    const totalFornecedores = data.fornecedores.length
    const fornecedoresAtivos = data.fornecedores.filter((f) => f.status === "ativo").length

    // Calcular KPIs de transferências
    const totalTransferencias = data.transferencias.reduce((sum, t) => sum + (t.valor || 0), 0)

    // Calcular KPIs de pagamentos
    const totalPagamentos = data.pagamentos.reduce((sum, p) => sum + (p.valor || 0), 0)

    return {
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
        total: totalClientes,
        ativos: clientesAtivos,
        inativos: totalClientes - clientesAtivos,
        transacoes: totalClientes,
      },
      fornecedores: {
        total: totalFornecedores,
        ativos: fornecedoresAtivos,
        inativos: totalFornecedores - fornecedoresAtivos,
        transacoes: totalFornecedores,
      },
      transferencias: {
        total: totalTransferencias,
        quantidade: data.transferencias.length,
        media: data.transferencias.length > 0 ? totalTransferencias / data.transferencias.length : 0,
        transacoes: data.transferencias.length,
      },
      pagamentos: {
        total: totalPagamentos,
        quantidade: data.pagamentos.length,
        media: data.pagamentos.length > 0 ? totalPagamentos / data.pagamentos.length : 0,
        transacoes: data.pagamentos.length,
      },
    }
  } catch (error) {
    console.error("Erro ao calcular KPIs personalizados:", error)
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

    return Object.values(monthlyData)
  } catch (error) {
    console.error("Erro ao gerar dados do gráfico:", error)
    throw error
  }
}
