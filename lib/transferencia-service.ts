import { createClient } from "@/lib/supabase"

export interface TransferenciaTransaction {
  id: string
  usuario_id: string
  data: string
  tipo:
    | "Depósito na Conta"
    | "Conta Banco-Caixa"
    | "Conta Empresa-Salários"
    | "Aplicação Financeira"
    | "Empréstimo-Trabalhador"
  nome: string
  descricao?: string
  quantidade: number
  valor_unitario?: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  entidade_destinataria?: string
  conta_origem?: string
  conta_destino?: string
  numero_referencia?: string
  anexo?: string
  created_at: string
  updated_at: string
}

export interface TransferenciaStats {
  totalTransferencias: number
  valorTotalTransferido: number
  transferenciasCompletas: number
  transferenciasPendentes: number
  transferenciasHoje: number
  valorTransferidoHoje: number
}

export class TransferenciaService {
  private supabase = createClient()

  async getTransferencias(filters?: {
    startDate?: string
    endDate?: string
    tipo?: string
    status?: string
    limit?: number
  }): Promise<TransferenciaTransaction[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      let query = this.supabase
        .from("transferencias")
        .select("*")
        .eq("usuario_id", user.id)
        .order("created_at", { ascending: false })

      if (filters?.startDate) {
        query = query.gte("data", filters.startDate)
      }
      if (filters?.endDate) {
        query = query.lte("data", filters.endDate)
      }
      if (filters?.tipo) {
        query = query.eq("tipo", filters.tipo)
      }
      if (filters?.status) {
        query = query.eq("status_pagamento", filters.status)
      }
      if (filters?.limit) {
        query = query.limit(filters.limit)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Erro ao buscar transferências:", error)
      throw error
    }
  }

  async getTransferenciaById(id: string): Promise<TransferenciaTransaction | null> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("transferencias")
        .select("*")
        .eq("id", id)
        .eq("usuario_id", user.id)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Erro ao buscar transferência:", error)
      throw error
    }
  }

  async getTransferenciaStats(): Promise<TransferenciaStats> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase.from("transferencias").select("*").eq("usuario_id", user.id)

      if (error) throw error

      const transferencias = data || []
      const hoje = new Date().toISOString().split("T")[0]

      const stats: TransferenciaStats = {
        totalTransferencias: transferencias.length,
        valorTotalTransferido: transferencias.reduce((sum, t) => sum + (t.valor_total || 0), 0),
        transferenciasCompletas: transferencias.filter((t) => t.status_pagamento === "Pago").length,
        transferenciasPendentes: transferencias.filter((t) => t.status_pagamento === "Não Pago").length,
        transferenciasHoje: transferencias.filter((t) => t.data === hoje).length,
        valorTransferidoHoje: transferencias
          .filter((t) => t.data === hoje)
          .reduce((sum, t) => sum + (t.valor_total || 0), 0),
      }

      return stats
    } catch (error) {
      console.error("Erro ao calcular estatísticas:", error)
      throw error
    }
  }

  async updateTransferenciaStatus(id: string, status: "Pago" | "Não Pago"): Promise<void> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { error } = await this.supabase
        .from("transferencias")
        .update({ status_pagamento: status })
        .eq("id", id)
        .eq("usuario_id", user.id)

      if (error) throw error
    } catch (error) {
      console.error("Erro ao atualizar status da transferência:", error)
      throw error
    }
  }

  async deleteTransferencia(id: string): Promise<void> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { error } = await this.supabase.from("transferencias").delete().eq("id", id).eq("usuario_id", user.id)

      if (error) throw error
    } catch (error) {
      console.error("Erro ao deletar transferência:", error)
      throw error
    }
  }

  async getTransferenciasByTipo(tipo: string): Promise<TransferenciaTransaction[]> {
    return this.getTransferencias({ tipo })
  }

  async getPendingTransferencias(): Promise<TransferenciaTransaction[]> {
    return this.getTransferencias({ status: "Não Pago" })
  }

  async getRecentTransferencias(limit = 10): Promise<TransferenciaTransaction[]> {
    return this.getTransferencias({ limit })
  }

  async validateTransferBalance(valor: number): Promise<{ valid: boolean; currentBalance: number; message?: string }> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      // Calcular saldo atual do caixa
      const { data: caixaData, error } = await this.supabase
        .from("caixa_transactions")
        .select("tipo, valor_total")
        .eq("usuario_id", user.id)

      if (error) throw error

      const currentBalance = (caixaData || []).reduce((sum, transaction) => {
        return sum + (transaction.tipo === "Receita" ? transaction.valor_total : -transaction.valor_total)
      }, 0)

      const valid = currentBalance >= valor

      return {
        valid,
        currentBalance,
        message: valid ? undefined : `Saldo insuficiente. Saldo atual: ${currentBalance.toFixed(2)} Kz`,
      }
    } catch (error) {
      console.error("Erro ao validar saldo:", error)
      return { valid: false, currentBalance: 0, message: "Erro ao validar saldo" }
    }
  }
}

export const transferenciaService = new TransferenciaService()
