import { createClient } from "@/lib/supabase"

export interface AnalysisData {
  totalReceitas: number
  totalDespesas: number
  saldoAtual: number
  totalClientes: number
  clientesPagos: number
  clientesDevedores: number
  totalFornecedores: number
  fornecedoresPagos: number
  fornecedoresNaoPagos: number
  totalEstoque: number
  valorTotalEstoque: number
  produtosBaixoEstoque: number
  totalTransferencias: number
  transferenciasEnviadas: number
  transferenciasRecebidas: number
  totalPagamentos: number
  pagamentosProcessados: number
  pagamentosPendentes: number
}

export interface ChartDataPoint {
  name: string
  value: number
  [key: string]: any
}

export interface DateRange {
  startDate: string
  endDate: string
}

class AnaliseService {
  private supabase = createClient()

  async getAnalysisData(dateRange?: DateRange): Promise<AnalysisData> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const [caixaData, clienteData, fornecedorData, estoqueData, transferenciasData, pagamentosData] =
        await Promise.all([
          this.getCaixaAnalysis(user.id, dateRange),
          this.getClienteAnalysis(user.id, dateRange),
          this.getFornecedorAnalysis(user.id, dateRange),
          this.getEstoqueAnalysis(user.id),
          this.getTransferenciasAnalysis(user.id, dateRange),
          this.getPagamentosAnalysis(user.id, dateRange),
        ])

      return {
        ...caixaData,
        ...clienteData,
        ...fornecedorData,
        ...estoqueData,
        ...transferenciasData,
        ...pagamentosData,
      }
    } catch (error) {
      console.error("Erro ao carregar dados de análise:", error)
      throw error
    }
  }

  private async getCaixaAnalysis(userId: string, dateRange?: DateRange) {
    let query = this.supabase.from("caixa_transactions").select("tipo, valor_total").eq("user_id", userId)

    if (dateRange) {
      query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
    }

    const { data, error } = await query

    if (error) throw error

    const receitas = data?.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + Number(t.valor_total), 0) || 0
    const despesas = data?.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + Number(t.valor_total), 0) || 0

    return {
      totalReceitas: receitas,
      totalDespesas: despesas,
      saldoAtual: receitas - despesas,
    }
  }

  private async getClienteAnalysis(userId: string, dateRange?: DateRange) {
    // Buscar total de clientes
    const { data: clientes, error: clientesError } = await this.supabase
      .from("clientes")
      .select("id")
      .eq("user_id", userId)
      .eq("ativo", true)

    if (clientesError) throw clientesError

    // Buscar transações de clientes
    let query = this.supabase.from("cliente_transactions").select("status_pagamento").eq("user_id", userId)

    if (dateRange) {
      query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
    }

    const { data: transacoes, error: transacoesError } = await query

    if (transacoesError) throw transacoesError

    const pagos = transacoes?.filter((t) => t.status_pagamento === "Pago").length || 0
    const devedores = transacoes?.filter((t) => t.status_pagamento === "Não Pago").length || 0

    return {
      totalClientes: clientes?.length || 0,
      clientesPagos: pagos,
      clientesDevedores: devedores,
    }
  }

  private async getFornecedorAnalysis(userId: string, dateRange?: DateRange) {
    // Buscar total de fornecedores
    const { data: fornecedores, error: fornecedoresError } = await this.supabase
      .from("fornecedores")
      .select("id")
      .eq("user_id", userId)
      .eq("ativo", true)

    if (fornecedoresError) throw fornecedoresError

    // Buscar transações de fornecedores
    let query = this.supabase.from("fornecedor_transactions").select("status_pagamento").eq("user_id", userId)

    if (dateRange) {
      query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
    }

    const { data: transacoes, error: transacoesError } = await query

    if (transacoesError) throw transacoesError

    const pagos = transacoes?.filter((t) => t.status_pagamento === "Pago").length || 0
    const naoPagos = transacoes?.filter((t) => t.status_pagamento === "Não Pago").length || 0

    return {
      totalFornecedores: fornecedores?.length || 0,
      fornecedoresPagos: pagos,
      fornecedoresNaoPagos: naoPagos,
    }
  }

  private async getEstoqueAnalysis(userId: string) {
    const { data: estoque, error } = await this.supabase
      .from("estoque_items")
      .select("quantidade_atual, preco_unitario, estoque_minimo")
      .eq("user_id", userId)
      .eq("ativo", true)

    if (error) throw error

    const totalItens = estoque?.length || 0
    const valorTotal =
      estoque?.reduce((sum, item) => sum + Number(item.quantidade_atual) * Number(item.preco_unitario), 0) || 0
    const baixoEstoque =
      estoque?.filter((item) => Number(item.quantidade_atual) <= Number(item.estoque_minimo)).length || 0

    return {
      totalEstoque: totalItens,
      valorTotalEstoque: valorTotal,
      produtosBaixoEstoque: baixoEstoque,
    }
  }

  private async getTransferenciasAnalysis(userId: string, dateRange?: DateRange) {
    let query = this.supabase.from("transferencias").select("tipo").eq("user_id", userId)

    if (dateRange) {
      query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
    }

    const { data, error } = await query

    if (error) throw error

    const enviadas = data?.filter((t) => t.tipo === "Enviada").length || 0
    const recebidas = data?.filter((t) => t.tipo === "Recebida").length || 0

    return {
      totalTransferencias: data?.length || 0,
      transferenciasEnviadas: enviadas,
      transferenciasRecebidas: recebidas,
    }
  }

  private async getPagamentosAnalysis(userId: string, dateRange?: DateRange) {
    let query = this.supabase.from("pagamentos").select("status").eq("user_id", userId)

    if (dateRange) {
      query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
    }

    const { data, error } = await query

    if (error) throw error

    const processados = data?.filter((p) => p.status === "Processado").length || 0
    const pendentes = data?.filter((p) => p.status === "Pendente").length || 0

    return {
      totalPagamentos: data?.length || 0,
      pagamentosProcessados: processados,
      pagamentosPendentes: pendentes,
    }
  }

  async getCaixaChartData(dateRange?: DateRange): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      let query = this.supabase
        .from("caixa_transactions")
        .select("data, tipo, valor_total")
        .eq("user_id", user.id)
        .order("data", { ascending: true })

      if (dateRange) {
        query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
      }

      const { data, error } = await query

      if (error) throw error

      // Agrupar por mês
      const monthlyData = data?.reduce((acc: any, transaction) => {
        const month = new Date(transaction.data).toLocaleDateString("pt-BR", { month: "short" })
        if (!acc[month]) {
          acc[month] = { name: month, receitas: 0, despesas: 0 }
        }

        if (transaction.tipo === "Receita") {
          acc[month].receitas += Number(transaction.valor_total)
        } else {
          acc[month].despesas += Number(transaction.valor_total)
        }

        return acc
      }, {})

      return Object.values(monthlyData || {}) as ChartDataPoint[]
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de caixa:", error)
      return []
    }
  }

  async getEstoqueChartData(): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("estoque_items")
        .select("nome, quantidade_atual")
        .eq("user_id", user.id)
        .eq("ativo", true)
        .limit(10)

      if (error) throw error

      return (
        data?.map((item) => ({
          name: item.nome,
          value: Number(item.quantidade_atual),
        })) || []
      )
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de estoque:", error)
      return []
    }
  }

  async getClientesChartData(): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("cliente_transactions")
        .select("status_pagamento")
        .eq("user_id", user.id)

      if (error) throw error

      const pagos = data?.filter((t) => t.status_pagamento === "Pago").length || 0
      const devedores = data?.filter((t) => t.status_pagamento === "Não Pago").length || 0

      return [
        { name: "Pagos", value: pagos, fill: "#10b981" },
        { name: "Devedores", value: devedores, fill: "#ef4444" },
      ]
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de clientes:", error)
      return []
    }
  }

  async getFornecedoresChartData(): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("fornecedor_transactions")
        .select("status_pagamento")
        .eq("user_id", user.id)

      if (error) throw error

      const pagos = data?.filter((t) => t.status_pagamento === "Pago").length || 0
      const naoPagos = data?.filter((t) => t.status_pagamento === "Não Pago").length || 0

      return [
        { name: "Pagos", value: pagos, fill: "#10b981" },
        { name: "Não Pagos", value: naoPagos, fill: "#ef4444" },
      ]
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de fornecedores:", error)
      return []
    }
  }

  async getTransferenciasChartData(dateRange?: DateRange): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      let query = this.supabase
        .from("transferencias")
        .select("data, tipo, valor")
        .eq("user_id", user.id)
        .order("data", { ascending: true })

      if (dateRange) {
        query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
      }

      const { data, error } = await query

      if (error) throw error

      // Agrupar por dia da semana
      const weeklyData = data?.reduce((acc: any, transfer) => {
        const day = new Date(transfer.data).toLocaleDateString("pt-BR", { weekday: "short" })
        if (!acc[day]) {
          acc[day] = { name: day, enviadas: 0, recebidas: 0 }
        }

        if (transfer.tipo === "Enviada") {
          acc[day].enviadas += Number(transfer.valor)
        } else {
          acc[day].recebidas += Number(transfer.valor)
        }

        return acc
      }, {})

      return Object.values(weeklyData || {}) as ChartDataPoint[]
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de transferências:", error)
      return []
    }
  }

  async getPagamentosChartData(dateRange?: DateRange): Promise<ChartDataPoint[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      let query = this.supabase
        .from("pagamentos")
        .select("data, metodo_pagamento, valor")
        .eq("user_id", user.id)
        .order("data", { ascending: true })

      if (dateRange) {
        query = query.gte("data", dateRange.startDate).lte("data", dateRange.endDate)
      }

      const { data, error } = await query

      if (error) throw error

      // Agrupar por método de pagamento
      const methodData = data?.reduce((acc: any, payment) => {
        const method = payment.metodo_pagamento
        if (!acc[method]) {
          acc[method] = { name: method, value: 0 }
        }
        acc[method].value += Number(payment.valor)
        return acc
      }, {})

      return Object.values(methodData || {}) as ChartDataPoint[]
    } catch (error) {
      console.error("Erro ao carregar dados do gráfico de pagamentos:", error)
      return []
    }
  }
}

export const analiseService = new AnaliseService()
