import { createClient } from "@/lib/supabase"

export interface FornecedorTransaction {
  id: string
  usuario_id: string
  fornecedor_id: string
  data: string
  tipo: "Compra" | "Pagamento"
  nome: string
  descricao?: string
  quantidade: number
  valor_unitario: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  anexo?: string
  created_at: string
  updated_at: string
}

export interface FornecedorBalance {
  fornecedor_id: string
  fornecedor_nome: string
  total_compras: number
  total_pagamentos: number
  saldo_devedor: number
  status: "Em Dia" | "Devedor"
}

export class FornecedorService {
  private supabase = createClient()

  async createTransaction(transaction: Omit<FornecedorTransaction, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase.from("fornecedor_transactions").insert(transaction).select().single()

    if (error) throw error
    return data
  }

  async getTransactions(
    userId: string,
    filters?: {
      fornecedor_id?: string
      tipo?: string
      status_pagamento?: string
      data_inicio?: string
      data_fim?: string
    },
  ) {
    let query = this.supabase
      .from("fornecedor_transactions")
      .select(`
        *,
        fornecedores (
          nome,
          empresa
        )
      `)
      .eq("usuario_id", userId)
      .order("data", { ascending: false })

    if (filters?.fornecedor_id) {
      query = query.eq("fornecedor_id", filters.fornecedor_id)
    }

    if (filters?.tipo) {
      query = query.eq("tipo", filters.tipo)
    }

    if (filters?.status_pagamento) {
      query = query.eq("status_pagamento", filters.status_pagamento)
    }

    if (filters?.data_inicio) {
      query = query.gte("data", filters.data_inicio)
    }

    if (filters?.data_fim) {
      query = query.lte("data", filters.data_fim)
    }

    const { data, error } = await query

    if (error) throw error
    return data
  }

  async getFornecedorBalance(userId: string): Promise<FornecedorBalance[]> {
    const { data, error } = await this.supabase
      .from("fornecedor_transactions")
      .select(`
        fornecedor_id,
        tipo,
        valor_total,
        status_pagamento,
        fornecedores (
          nome,
          empresa
        )
      `)
      .eq("usuario_id", userId)

    if (error) throw error

    // Group by fornecedor and calculate balances
    const balanceMap = new Map<string, FornecedorBalance>()

    data?.forEach((transaction: any) => {
      const fornecedorId = transaction.fornecedor_id
      const fornecedorNome = transaction.fornecedores?.nome || "Fornecedor Desconhecido"

      if (!balanceMap.has(fornecedorId)) {
        balanceMap.set(fornecedorId, {
          fornecedor_id: fornecedorId,
          fornecedor_nome: fornecedorNome,
          total_compras: 0,
          total_pagamentos: 0,
          saldo_devedor: 0,
          status: "Em Dia",
        })
      }

      const balance = balanceMap.get(fornecedorId)!

      if (transaction.tipo === "Compra" && transaction.status_pagamento === "Não Pago") {
        balance.total_compras += transaction.valor_total
      } else if (transaction.tipo === "Pagamento" && transaction.status_pagamento === "Pago") {
        balance.total_pagamentos += transaction.valor_total
      }

      balance.saldo_devedor = balance.total_compras - balance.total_pagamentos
      balance.status = balance.saldo_devedor > 0 ? "Devedor" : "Em Dia"
    })

    return Array.from(balanceMap.values())
  }

  async getContasAPagar(userId: string) {
    const { data, error } = await this.supabase
      .from("fornecedor_transactions")
      .select(`
        *,
        fornecedores (
          nome,
          empresa,
          telefone,
          email
        )
      `)
      .eq("usuario_id", userId)
      .eq("tipo", "Compra")
      .eq("status_pagamento", "Não Pago")
      .order("data", { ascending: true })

    if (error) throw error
    return data
  }

  async updateTransactionStatus(transactionId: string, status: "Pago" | "Não Pago") {
    const { data, error } = await this.supabase
      .from("fornecedor_transactions")
      .update({ status_pagamento: status })
      .eq("id", transactionId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async deleteTransaction(transactionId: string) {
    const { error } = await this.supabase.from("fornecedor_transactions").delete().eq("id", transactionId)

    if (error) throw error
  }

  async getFornecedorStats(userId: string) {
    const { data, error } = await this.supabase
      .from("fornecedor_transactions")
      .select("tipo, valor_total, status_pagamento")
      .eq("usuario_id", userId)

    if (error) throw error

    const stats = {
      total_compras: 0,
      total_pagamentos: 0,
      contas_pendentes: 0,
      valor_pendente: 0,
    }

    data?.forEach((transaction: any) => {
      if (transaction.tipo === "Compra") {
        stats.total_compras += transaction.valor_total
        if (transaction.status_pagamento === "Não Pago") {
          stats.contas_pendentes += 1
          stats.valor_pendente += transaction.valor_total
        }
      } else if (transaction.tipo === "Pagamento" && transaction.status_pagamento === "Pago") {
        stats.total_pagamentos += transaction.valor_total
      }
    })

    return stats
  }
}

export const fornecedorService = new FornecedorService()
