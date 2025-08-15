import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export interface CaixaTransactionData {
  id: string
  user_id: string
  tipo: "Receita" | "Despesa"
  nome: string
  quantidade: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  entidade_devedora?: string
  anexo_url?: string
  created_at: string
  updated_at: string
}

export class CaixaService {
  // Get all transactions for current user
  static async getTransactions(): Promise<CaixaTransactionData[]> {
    const { data, error } = await supabase
      .from("caixa_transactions")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      throw new Error(`Erro ao buscar transações: ${error.message}`)
    }

    return data || []
  }

  // Get transactions with filters
  static async getTransactionsFiltered(filters: {
    tipo?: "Receita" | "Despesa"
    status?: "Pago" | "Não Pago"
    startDate?: string
    endDate?: string
  }): Promise<CaixaTransactionData[]> {
    let query = supabase.from("caixa_transactions").select("*")

    if (filters.tipo) {
      query = query.eq("tipo", filters.tipo)
    }

    if (filters.status) {
      query = query.eq("status_pagamento", filters.status)
    }

    if (filters.startDate) {
      query = query.gte("created_at", filters.startDate)
    }

    if (filters.endDate) {
      query = query.lte("created_at", filters.endDate)
    }

    const { data, error } = await query.order("created_at", { ascending: false })

    if (error) {
      throw new Error(`Erro ao buscar transações: ${error.message}`)
    }

    return data || []
  }

  // Calculate balance and totals
  static async getBalanceSummary(): Promise<{
    totalReceitas: number
    totalDespesas: number
    saldoAtual: number
    transacoesPendentes: number
  }> {
    const { data, error } = await supabase.from("caixa_transactions").select("tipo, valor_total, status_pagamento")

    if (error) {
      throw new Error(`Erro ao calcular saldo: ${error.message}`)
    }

    const summary = data.reduce(
      (acc, transaction) => {
        if (transaction.tipo === "Receita") {
          acc.totalReceitas += transaction.valor_total
        } else {
          acc.totalDespesas += transaction.valor_total
        }

        if (transaction.status_pagamento === "Não Pago") {
          acc.transacoesPendentes += 1
        }

        return acc
      },
      {
        totalReceitas: 0,
        totalDespesas: 0,
        saldoAtual: 0,
        transacoesPendentes: 0,
      },
    )

    summary.saldoAtual = summary.totalReceitas - summary.totalDespesas

    return summary
  }

  // Delete transaction
  static async deleteTransaction(id: string): Promise<void> {
    const { error } = await supabase.from("caixa_transactions").delete().eq("id", id)

    if (error) {
      throw new Error(`Erro ao deletar transação: ${error.message}`)
    }
  }

  // Update transaction
  static async updateTransaction(
    id: string,
    updates: Partial<Omit<CaixaTransactionData, "id" | "user_id" | "created_at" | "updated_at">>,
  ): Promise<CaixaTransactionData> {
    const { data, error } = await supabase.from("caixa_transactions").update(updates).eq("id", id).select().single()

    if (error) {
      throw new Error(`Erro ao atualizar transação: ${error.message}`)
    }

    return data
  }
}
