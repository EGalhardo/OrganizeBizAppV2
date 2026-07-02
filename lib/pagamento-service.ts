import { createClient } from "@/lib/supabase"

export interface PagamentoData {
  id: string
  usuario_id: string
  data: string
  tipo: "Cliente" | "Fornecedor"
  nome: string
  quantidade: number
  valor_unitario: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  entidade_devedora?: string
  anexo?: string
  created_at: string
  updated_at: string
}

export interface PagamentoStats {
  totalPagamentos: number
  totalPago: number
  totalPendente: number
  pagamentosPorMetodo: {
    dinheiro: number
    cartao: number
    digital: number
  }
  pagamentosPorTipo: {
    cliente: number
    fornecedor: number
  }
}

export class PagamentoService {
  private supabase = createClient()

  async getAllPagamentos(userId: string): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching pagamentos:", error)
      throw error
    }

    return data || []
  }

  async getPagamentosByDateRange(userId: string, startDate: string, endDate: string): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .gte("data", startDate)
      .lte("data", endDate)
      .order("data", { ascending: false })

    if (error) {
      console.error("Error fetching pagamentos by date range:", error)
      throw error
    }

    return data || []
  }

  async getPagamentosByTipo(userId: string, tipo: "Cliente" | "Fornecedor"): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .eq("tipo", tipo)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching pagamentos by tipo:", error)
      throw error
    }

    return data || []
  }

  async getPagamentosByStatus(userId: string, status: "Pago" | "Não Pago"): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .eq("status_pagamento", status)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching pagamentos by status:", error)
      throw error
    }

    return data || []
  }

  async getPagamentoStats(userId: string): Promise<PagamentoStats> {
    const pagamentos = await this.getAllPagamentos(userId)

    const totalPagamentos = pagamentos.length
    const totalPago = pagamentos.filter((p) => p.status_pagamento === "Pago").reduce((sum, p) => sum + p.valor_total, 0)
    const totalPendente = pagamentos
      .filter((p) => p.status_pagamento === "Não Pago")
      .reduce((sum, p) => sum + p.valor_total, 0)

    const pagamentosPorMetodo = {
      dinheiro: pagamentos.filter((p) => p.metodo_pagamento === "Dinheiro").length,
      cartao: pagamentos.filter((p) => p.metodo_pagamento === "Cartão").length,
      digital: pagamentos.filter((p) => p.metodo_pagamento === "Digital").length,
    }

    const pagamentosPorTipo = {
      cliente: pagamentos.filter((p) => p.tipo === "Cliente").length,
      fornecedor: pagamentos.filter((p) => p.tipo === "Fornecedor").length,
    }

    return {
      totalPagamentos,
      totalPago,
      totalPendente,
      pagamentosPorMetodo,
      pagamentosPorTipo,
    }
  }

  async updatePagamentoStatus(pagamentoId: string, userId: string, newStatus: "Pago" | "Não Pago"): Promise<void> {
    const { error } = await this.supabase
      .from("pagamentos")
      .update({ status_pagamento: newStatus })
      .eq("id", pagamentoId)
      .eq("usuario_id", userId)

    if (error) {
      console.error("Error updating pagamento status:", error)
      throw error
    }
  }

  async deletePagamento(pagamentoId: string, userId: string): Promise<void> {
    const { error } = await this.supabase.from("pagamentos").delete().eq("id", pagamentoId).eq("usuario_id", userId)

    if (error) {
      console.error("Error deleting pagamento:", error)
      throw error
    }
  }

  async searchPagamentos(userId: string, searchTerm: string): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .or(`nome.ilike.%${searchTerm}%,entidade_devedora.ilike.%${searchTerm}%`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error searching pagamentos:", error)
      throw error
    }

    return data || []
  }

  // Bank reconciliation functionality
  async getUnreconciledPagamentos(userId: string): Promise<PagamentoData[]> {
    const { data, error } = await this.supabase
      .from("pagamentos")
      .select("*")
      .eq("usuario_id", userId)
      .eq("status_pagamento", "Pago")
      .is("reconciled_at", null)
      .order("data", { ascending: false })

    if (error) {
      console.error("Error fetching unreconciled pagamentos:", error)
      throw error
    }

    return data || []
  }

  async markAsReconciled(pagamentoIds: string[], userId: string): Promise<void> {
    const { error } = await this.supabase
      .from("pagamentos")
      .update({ reconciled_at: new Date().toISOString() })
      .in("id", pagamentoIds)
      .eq("usuario_id", userId)

    if (error) {
      console.error("Error marking pagamentos as reconciled:", error)
      throw error
    }
  }
}

export const pagamentoService = new PagamentoService()
