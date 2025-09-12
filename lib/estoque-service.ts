import { supabase } from "./supabase"
import { automationEngine } from "./automation-engine"

export interface EstoqueTransaction {
  id: string
  user_id: string
  tipo: "EntradaStock" | "SaidaStock"
  nome: string
  quantidade: number
  valor_total: number
  valor_unitario: number
  anexo_url?: string
  observacoes?: string
  created_at: string
  updated_at: string
}

export interface EstoqueSummary {
  produto: string
  estoque_atual: number
  preco_medio: number
  total_movimentacoes: number
  ultima_movimentacao: string
}

export interface EstoqueBaixo {
  produto: string
  estoque_atual: number
  preco_medio: number
  ultima_movimentacao: string
}

export class EstoqueService {
  // Buscar todas as transações do usuário
  static async getTransactions(
    userId: string,
    filters?: {
      tipo?: "EntradaStock" | "SaidaStock"
      produto?: string
      dataInicio?: string
      dataFim?: string
    },
  ): Promise<EstoqueTransaction[]> {
    let query = supabase
      .from("estoque_transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (filters?.tipo) {
      query = query.eq("tipo", filters.tipo)
    }

    if (filters?.produto) {
      query = query.ilike("nome", `%${filters.produto}%`)
    }

    if (filters?.dataInicio) {
      query = query.gte("created_at", filters.dataInicio)
    }

    if (filters?.dataFim) {
      query = query.lte("created_at", filters.dataFim)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Erro ao buscar transações: ${error.message}`)
    }

    return data || []
  }

  // Buscar resumo do estoque por produto
  static async getEstoqueSummary(userId: string): Promise<EstoqueSummary[]> {
    const { data, error } = await supabase.from("estoque_summary").select("*").eq("user_id", userId).order("nome")

    if (error) {
      throw new Error(`Erro ao buscar resumo do estoque: ${error.message}`)
    }

    return (
      data?.map((item) => ({
        produto: item.nome,
        estoque_atual: item.estoque_atual,
        preco_medio: Number.parseFloat(item.preco_medio),
        total_movimentacoes: item.total_movimentacoes,
        ultima_movimentacao: item.ultima_movimentacao,
      })) || []
    )
  }

  // Buscar produtos com estoque baixo
  static async getEstoqueBaixo(userId: string): Promise<EstoqueBaixo[]> {
    const { data, error } = await supabase.rpc("get_estoque_baixo", { user_uuid: userId })

    if (error) {
      throw new Error(`Erro ao buscar estoque baixo: ${error.message}`)
    }

    return data || []
  }

  // Calcular valor total do estoque
  static async getValorTotalEstoque(userId: string): Promise<number> {
    const summary = await this.getEstoqueSummary(userId)

    return summary.reduce((total, item) => {
      return total + item.estoque_atual * item.preco_medio
    }, 0)
  }

  // Buscar produtos mais movimentados
  static async getProdutosMaisMovimentados(userId: string, limit = 10): Promise<EstoqueSummary[]> {
    const summary = await this.getEstoqueSummary(userId)

    return summary.sort((a, b) => b.total_movimentacoes - a.total_movimentacoes).slice(0, limit)
  }

  // Relatório de movimentações por período
  static async getRelatorioMovimentacoes(userId: string, dataInicio: string, dataFim: string) {
    const transactions = await this.getTransactions(userId, { dataInicio, dataFim })

    const entradas = transactions.filter((t) => t.tipo === "EntradaStock")
    const saidas = transactions.filter((t) => t.tipo === "SaidaStock")

    const totalEntradas = entradas.reduce((sum, t) => sum + t.valor_total, 0)
    const totalSaidas = saidas.reduce((sum, t) => sum + t.valor_total, 0)
    const quantidadeEntradas = entradas.reduce((sum, t) => sum + t.quantidade, 0)
    const quantidadeSaidas = saidas.reduce((sum, t) => sum + t.quantidade, 0)

    return {
      periodo: { inicio: dataInicio, fim: dataFim },
      entradas: {
        total: entradas.length,
        valor: totalEntradas,
        quantidade: quantidadeEntradas,
      },
      saidas: {
        total: saidas.length,
        valor: totalSaidas,
        quantidade: quantidadeSaidas,
      },
      saldo: {
        valor: totalEntradas - totalSaidas,
        quantidade: quantidadeEntradas - quantidadeSaidas,
      },
      transacoes: transactions,
    }
  }

  // Criar transação
  static async createTransaction(
    userId: string,
    transactionData: Omit<EstoqueTransaction, "id" | "user_id" | "created_at" | "updated_at">,
  ): Promise<EstoqueTransaction> {
    const { data, error } = await supabase
      .from("estoque_transactions")
      .insert([
        {
          ...transactionData,
          user_id: userId,
        },
      ])
      .select()
      .single()

    if (error) {
      throw new Error(`Erro ao criar transação: ${error.message}`)
    }

    try {
      await automationEngine.executeAutomation("estoque", "create", data.id, {
        produto: transactionData.nome,
        quantidade: transactionData.quantidade,
        tipo_movimentacao: transactionData.tipo === "EntradaStock" ? "entrada" : "saida",
        valor_unitario: transactionData.valor_unitario,
        valor_total: transactionData.valor_total,
        observacoes: transactionData.observacoes,
        data_transacao: new Date().toISOString(),
      })
    } catch (automationError) {
      console.error("[v0] Automation failed for estoque transaction creation:", automationError)
    }

    return data
  }

  // Deletar transação
  static async deleteTransaction(transactionId: string): Promise<void> {
    const { data: transactionToDelete } = await supabase
      .from("estoque_transactions")
      .select("*")
      .eq("id", transactionId)
      .single()

    const { error } = await supabase.from("estoque_transactions").delete().eq("id", transactionId)

    if (error) {
      throw new Error(`Erro ao deletar transação: ${error.message}`)
    }

    if (transactionToDelete) {
      try {
        await automationEngine.executeAutomation("estoque", "delete", transactionId, {
          produto: transactionToDelete.nome,
          quantidade: transactionToDelete.quantidade,
          tipo_movimentacao: transactionToDelete.tipo === "EntradaStock" ? "entrada" : "saida",
          valor_unitario: transactionToDelete.valor_unitario,
          valor_total: transactionToDelete.valor_total,
          observacoes: `Transação removida: ${transactionToDelete.nome}`,
        })
      } catch (automationError) {
        console.error("[v0] Automation failed for estoque transaction deletion:", automationError)
      }
    }
  }

  // Atualizar transação
  static async updateTransaction(transactionId: string, updates: Partial<EstoqueTransaction>): Promise<void> {
    const { data, error } = await supabase
      .from("estoque_transactions")
      .update(updates)
      .eq("id", transactionId)
      .select()
      .single()

    if (error) {
      throw new Error(`Erro ao atualizar transação: ${error.message}`)
    }

    if (data) {
      try {
        await automationEngine.executeAutomation("estoque", "update", transactionId, {
          produto: data.nome,
          quantidade: data.quantidade,
          tipo_movimentacao: data.tipo === "EntradaStock" ? "entrada" : "saida",
          valor_unitario: data.valor_unitario,
          valor_total: data.valor_total,
          observacoes: data.observacoes,
          data_transacao: new Date().toISOString(),
        })
      } catch (automationError) {
        console.error("[v0] Automation failed for estoque transaction update:", automationError)
      }
    }
  }
}
