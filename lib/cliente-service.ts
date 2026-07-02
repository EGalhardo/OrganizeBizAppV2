import { createClient } from "@/lib/supabase"

export interface ClienteTransaction {
  id: string
  user_id: string
  cliente_id: string
  tipo: "Venda" | "Pagamento" | "Devolução"
  nome: string
  quantidade: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  entidade_devedora?: string
  anexo_url?: string
  observacoes?: string
  created_at: string
  updated_at: string
}

export interface ClienteBalance {
  id: string
  user_id: string
  cliente_id: string
  saldo_atual: number
  total_vendas: number
  total_pagamentos: number
  updated_at: string
  cliente?: {
    nome: string
    email: string
  }
}

export class ClienteService {
  private supabase = createClient()

  // Buscar todas as transações do usuário
  async getTransactions(filters?: {
    cliente_id?: string
    tipo?: string
    status_pagamento?: string
    data_inicio?: string
    data_fim?: string
  }) {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      let query = this.supabase
        .from("cliente_transactions")
        .select(`
          *,
          cliente:cliente_id (
            nome,
            email,
            contacto
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      // Aplicar filtros
      if (filters?.cliente_id) {
        query = query.eq("cliente_id", filters.cliente_id)
      }
      if (filters?.tipo) {
        query = query.eq("tipo", filters.tipo)
      }
      if (filters?.status_pagamento) {
        query = query.eq("status_pagamento", filters.status_pagamento)
      }
      if (filters?.data_inicio) {
        query = query.gte("created_at", filters.data_inicio)
      }
      if (filters?.data_fim) {
        query = query.lte("created_at", filters.data_fim)
      }

      const { data, error } = await query

      if (error) throw error
      return data as ClienteTransaction[]
    } catch (error) {
      console.error("Erro ao buscar transações:", error)
      throw error
    }
  }

  // Buscar saldos de todos os clientes
  async getClienteBalances() {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("cliente_balance")
        .select(`
          *,
          cliente:cliente_id (
            nome,
            email,
            contacto
          )
        `)
        .eq("user_id", user.id)
        .order("saldo_atual", { ascending: false })

      if (error) throw error
      return data as ClienteBalance[]
    } catch (error) {
      console.error("Erro ao buscar saldos:", error)
      throw error
    }
  }

  // Buscar clientes devedores (saldo positivo)
  async getClientesDevedores() {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("cliente_balance")
        .select(`
          *,
          cliente:cliente_id (
            nome,
            email,
            contacto
          )
        `)
        .eq("user_id", user.id)
        .gt("saldo_atual", 0)
        .order("saldo_atual", { ascending: false })

      if (error) throw error
      return data as ClienteBalance[]
    } catch (error) {
      console.error("Erro ao buscar devedores:", error)
      throw error
    }
  }

  // Buscar clientes pagos (saldo zero ou negativo)
  async getClientesPagos() {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("cliente_balance")
        .select(`
          *,
          cliente:cliente_id (
            nome,
            email,
            contacto
          )
        `)
        .eq("user_id", user.id)
        .lte("saldo_atual", 0)
        .order("updated_at", { ascending: false })

      if (error) throw error
      return data as ClienteBalance[]
    } catch (error) {
      console.error("Erro ao buscar pagos:", error)
      throw error
    }
  }

  // Calcular estatísticas gerais
  async getEstatisticas() {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      // Buscar totais de transações
      const { data: transacoes, error: transacoesError } = await this.supabase
        .from("cliente_transactions")
        .select("tipo, valor_total, status_pagamento")
        .eq("user_id", user.id)

      if (transacoesError) throw transacoesError

      // Buscar saldos
      const { data: saldos, error: saldosError } = await this.supabase
        .from("cliente_balance")
        .select("saldo_atual, total_vendas, total_pagamentos")
        .eq("user_id", user.id)

      if (saldosError) throw saldosError

      // Calcular estatísticas
      const totalVendas = transacoes?.filter((t) => t.tipo === "Venda").reduce((sum, t) => sum + t.valor_total, 0) || 0

      const totalPagamentos =
        transacoes?.filter((t) => t.tipo === "Pagamento").reduce((sum, t) => sum + t.valor_total, 0) || 0

      const totalDevedor = saldos?.filter((s) => s.saldo_atual > 0).reduce((sum, s) => sum + s.saldo_atual, 0) || 0

      const clientesDevedores = saldos?.filter((s) => s.saldo_atual > 0).length || 0
      const clientesPagos = saldos?.filter((s) => s.saldo_atual <= 0).length || 0

      return {
        totalVendas,
        totalPagamentos,
        totalDevedor,
        clientesDevedores,
        clientesPagos,
        totalClientes: saldos?.length || 0,
      }
    } catch (error) {
      console.error("Erro ao calcular estatísticas:", error)
      throw error
    }
  }

  // Deletar transação
  async deleteTransaction(id: string) {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { error } = await this.supabase.from("cliente_transactions").delete().eq("id", id).eq("user_id", user.id)

      if (error) throw error
      return true
    } catch (error) {
      console.error("Erro ao deletar transação:", error)
      throw error
    }
  }
}

export const clienteService = new ClienteService()
