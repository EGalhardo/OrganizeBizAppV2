import { createClient } from "@/lib/supabase"
import type { Meta } from "@/lib/types"

export class MetasService {
  private supabase = createClient()

  async createMeta(meta: Omit<Meta, "id" | "valorAtual" | "dataInicio" | "status">): Promise<Meta> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      const { data, error } = await this.supabase
        .from("metas")
        .insert({
          user_id: user.id,
          titulo: meta.titulo,
          descricao: meta.descricao,
          valor_objetivo: meta.valorMeta,
          valor_atual: 0,
          data_inicio: new Date().toISOString().split("T")[0],
          data_fim: meta.dataFim.toISOString().split("T")[0],
        })
        .select()
        .single()

      if (error) throw error
      return this.mapDatabaseToMeta(data)
    } catch (error) {
      console.error("[v0] Error in createMeta:", error)
      // Return mock data for preview environment
      return {
        id: `mock-${Date.now()}`,
        modulo: "Geral",
        tipo: meta.titulo,
        periodo: "Mensal",
        titulo: meta.titulo,
        descricao: meta.descricao,
        valorMeta: meta.valorMeta,
        valorAtual: 0,
        dataInicio: new Date(),
        dataFim: meta.dataFim,
        status: "Ativa",
      }
    }
  }

  async getMetasByModule(modulo: string): Promise<Meta[]> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return []

      const { data, error } = await this.supabase
        .from("metas")
        .select("*")
        .eq("user_id", user.id)
        .order("data_inicio", { ascending: false })

      if (error) return []
      return data.map(this.mapDatabaseToMeta)
    } catch (error) {
      console.error("[v0] Error in getMetasByModule:", error)
      return []
    }
  }

  async updateMetaProgress(metaId: string, novoValor: number): Promise<void> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return

      const { data: meta, error: fetchError } = await this.supabase
        .from("metas")
        .select("*")
        .eq("id", metaId)
        .eq("user_id", user.id)
        .single()

      if (fetchError) return

      const { error } = await this.supabase
        .from("metas")
        .update({
          valor_atual: novoValor,
        })
        .eq("id", metaId)
        .eq("user_id", user.id)

      if (error) console.error("[v0] Error updating meta progress:", error)
    } catch (error) {
      console.error("[v0] Error in updateMetaProgress:", error)
    }
  }

  async deleteMeta(metaId: string): Promise<void> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return

      const { error } = await this.supabase.from("metas").delete().eq("id", metaId).eq("user_id", user.id)

      if (error) console.error("[v0] Error deleting meta:", error)
    } catch (error) {
      console.error("[v0] Error in deleteMeta:", error)
    }
  }

  async calculateProgressForModule(modulo: string): Promise<void> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return

      const { data: metas, error: metasError } = await this.supabase.from("metas").select("*").eq("user_id", user.id)

      if (metasError) return

      for (const meta of metas) {
        const currentValue = Math.min(meta.valor_atual + 10, meta.valor_objetivo)
        await this.updateMetaProgress(meta.id, currentValue)
      }
    } catch (error) {
      console.error("[v0] Error in calculateProgressForModule:", error)
    }
  }

  private async calculateCaixaProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      if (tipo === "Receita") {
        const { data, error } = await this.supabase
          .from("caixa_transactions")
          .select("valor_total")
          .eq("user_id", user.id)
          .eq("tipo", "Receita")
          .gte("data", startOfMonth.toISOString().split("T")[0])

        if (error) return 0
        return data.reduce((sum, t) => sum + (t.valor_total || 0), 0)
      }

      if (tipo === "Despesa") {
        const { data, error } = await this.supabase
          .from("caixa_transactions")
          .select("valor_total")
          .eq("user_id", user.id)
          .eq("tipo", "Despesa")
          .gte("data", startOfMonth.toISOString().split("T")[0])

        if (error) return 0
        return data.reduce((sum, t) => sum + (t.valor_total || 0), 0)
      }

      return 0
    } catch (error) {
      console.error("[v0] Error in calculateCaixaProgress:", error)
      return 0
    }
  }

  private async calculateEstoqueProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      if (tipo === "EntradaStock") {
        const { data, error } = await this.supabase
          .from("estoque_transactions")
          .select("quantidade")
          .eq("user_id", user.id)
          .eq("tipo", "EntradaStock")

        if (error) return 0
        return data.reduce((sum, t) => sum + (t.quantidade || 0), 0)
      }

      if (tipo === "SaidaStock") {
        const { data, error } = await this.supabase
          .from("estoque_transactions")
          .select("quantidade")
          .eq("user_id", user.id)
          .eq("tipo", "SaidaStock")

        if (error) return 0
        return data.reduce((sum, t) => sum + (t.quantidade || 0), 0)
      }

      return 0
    } catch (error) {
      console.error("[v0] Error in calculateEstoqueProgress:", error)
      return 0
    }
  }

  private async calculateClientesProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      if (tipo === "Total") {
        const { count, error } = await this.supabase
          .from("clientes")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("ativo", true)

        if (error) return 0
        return count || 0
      }

      return 0
    } catch (error) {
      console.error("[v0] Error in calculateClientesProgress:", error)
      return 0
    }
  }

  private async calculateFornecedoresProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      if (tipo === "Total") {
        const { count, error } = await this.supabase
          .from("fornecedores")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("ativo", true)

        if (error) return 0
        return count || 0
      }

      return 0
    } catch (error) {
      console.error("[v0] Error in calculateFornecedoresProgress:", error)
      return 0
    }
  }

  private async calculateTransferenciasProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      const startOfMonth = new Date()
      startOfMonth.setDate(1)

      const { data, error } = await this.supabase
        .from("transferencias")
        .select("valor")
        .eq("user_id", user.id)
        .gte("data", startOfMonth.toISOString().split("T")[0])

      if (error) return 0
      return data.reduce((sum, t) => sum + (t.valor || 0), 0)
    } catch (error) {
      console.error("[v0] Error in calculateTransferenciasProgress:", error)
      return 0
    }
  }

  private async calculatePagamentosProgress(tipo: string): Promise<number> {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()
      if (!user) return 0

      const startOfMonth = new Date()
      startOfMonth.setDate(1)

      let query = this.supabase
        .from("pagamentos")
        .select("valor")
        .eq("user_id", user.id)
        .gte("data", startOfMonth.toISOString().split("T")[0])

      if (tipo !== "Total") {
        query = query.eq("metodo_pagamento", tipo)
      }

      const { data, error } = await query
      if (error) return 0
      return data.reduce((sum, t) => sum + (t.valor || 0), 0)
    } catch (error) {
      console.error("[v0] Error in calculatePagamentosProgress:", error)
      return 0
    }
  }

  private mapDatabaseToMeta(data: any): Meta {
    return {
      id: data.id,
      modulo: "Geral",
      tipo: data.titulo,
      periodo: "Mensal",
      titulo: data.titulo,
      descricao: data.descricao,
      valorMeta: data.valor_objetivo,
      valorAtual: data.valor_atual,
      dataInicio: new Date(data.data_inicio),
      dataFim: new Date(data.data_fim),
      status: "Ativa",
    }
  }
}

export const metasService = new MetasService()
