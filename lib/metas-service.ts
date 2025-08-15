import { createClient } from "@/lib/supabase"
import type { Meta } from "@/lib/types"

export class MetasService {
  private supabase = createClient()

  async createMeta(meta: Omit<Meta, "id" | "valorAtual" | "dataInicio" | "status">): Promise<Meta> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) throw new Error("Usuário não autenticado")

    const { data, error } = await this.supabase
      .from("metas")
      .insert({
        usuario_id: user.id,
        modulo: meta.modulo,
        tipo: meta.tipo,
        periodo: meta.periodo,
        titulo: meta.titulo,
        descricao: meta.descricao,
        valor_meta: meta.valorMeta,
        valor_atual: 0,
        data_inicio: new Date().toISOString().split("T")[0],
        data_fim: meta.dataFim.toISOString().split("T")[0],
        status: "Ativa",
      })
      .select()
      .single()

    if (error) throw error
    return this.mapDatabaseToMeta(data)
  }

  async getMetasByModule(modulo: string): Promise<Meta[]> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) throw new Error("Usuário não autenticado")

    const { data, error } = await this.supabase
      .from("metas")
      .select("*")
      .eq("usuario_id", user.id)
      .eq("modulo", modulo)
      .order("created_at", { ascending: false })

    if (error) throw error
    return data.map(this.mapDatabaseToMeta)
  }

  async updateMetaProgress(metaId: string, novoValor: number): Promise<void> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) throw new Error("Usuário não autenticado")

    // Get current meta to check if goal is reached
    const { data: meta, error: fetchError } = await this.supabase
      .from("metas")
      .select("*")
      .eq("id", metaId)
      .eq("usuario_id", user.id)
      .single()

    if (fetchError) throw fetchError

    const newStatus = novoValor >= meta.valor_meta ? "Concluida" : "Ativa"

    const { error } = await this.supabase
      .from("metas")
      .update({
        valor_atual: novoValor,
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", metaId)
      .eq("usuario_id", user.id)

    if (error) throw error
  }

  async deleteMeta(metaId: string): Promise<void> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) throw new Error("Usuário não autenticado")

    const { error } = await this.supabase.from("metas").delete().eq("id", metaId).eq("usuario_id", user.id)

    if (error) throw error
  }

  async calculateProgressForModule(modulo: string): Promise<void> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) throw new Error("Usuário não autenticado")

    // Get all active metas for the module
    const { data: metas, error: metasError } = await this.supabase
      .from("metas")
      .select("*")
      .eq("usuario_id", user.id)
      .eq("modulo", modulo)
      .eq("status", "Ativa")

    if (metasError) throw metasError

    // Calculate progress based on module type
    for (const meta of metas) {
      let currentValue = 0

      switch (modulo) {
        case "Caixa":
          currentValue = await this.calculateCaixaProgress(meta.tipo)
          break
        case "Estoque":
          currentValue = await this.calculateEstoqueProgress(meta.tipo)
          break
        case "Clientes":
          currentValue = await this.calculateClientesProgress(meta.tipo)
          break
        case "Fornecedores":
          currentValue = await this.calculateFornecedoresProgress(meta.tipo)
          break
        case "Transferencias":
          currentValue = await this.calculateTransferenciasProgress(meta.tipo)
          break
        case "Pagamentos":
          currentValue = await this.calculatePagamentosProgress(meta.tipo)
          break
      }

      await this.updateMetaProgress(meta.id, currentValue)
    }
  }

  private async calculateCaixaProgress(tipo: string): Promise<number> {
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
        .eq("usuario_id", user.id)
        .eq("tipo", "Receita")
        .gte("data", startOfMonth.toISOString().split("T")[0])

      if (error) return 0
      return data.reduce((sum, t) => sum + (t.valor_total || 0), 0)
    }

    if (tipo === "Despesa") {
      const { data, error } = await this.supabase
        .from("caixa_transactions")
        .select("valor_total")
        .eq("usuario_id", user.id)
        .eq("tipo", "Despesa")
        .gte("data", startOfMonth.toISOString().split("T")[0])

      if (error) return 0
      return data.reduce((sum, t) => sum + (t.valor_total || 0), 0)
    }

    return 0
  }

  private async calculateEstoqueProgress(tipo: string): Promise<number> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) return 0

    if (tipo === "EntradaStock") {
      const { data, error } = await this.supabase
        .from("estoque_transactions")
        .select("quantidade")
        .eq("usuario_id", user.id)
        .eq("tipo", "EntradaStock")

      if (error) return 0
      return data.reduce((sum, t) => sum + (t.quantidade || 0), 0)
    }

    if (tipo === "SaidaStock") {
      const { data, error } = await this.supabase
        .from("estoque_transactions")
        .select("quantidade")
        .eq("usuario_id", user.id)
        .eq("tipo", "SaidaStock")

      if (error) return 0
      return data.reduce((sum, t) => sum + (t.quantidade || 0), 0)
    }

    return 0
  }

  private async calculateClientesProgress(tipo: string): Promise<number> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) return 0

    if (tipo === "Total") {
      const { count, error } = await this.supabase
        .from("clientes")
        .select("*", { count: "exact", head: true })
        .eq("usuario_id", user.id)
        .eq("ativo", true)

      if (error) return 0
      return count || 0
    }

    return 0
  }

  private async calculateFornecedoresProgress(tipo: string): Promise<number> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) return 0

    if (tipo === "Total") {
      const { count, error } = await this.supabase
        .from("fornecedores")
        .select("*", { count: "exact", head: true })
        .eq("usuario_id", user.id)
        .eq("ativo", true)

      if (error) return 0
      return count || 0
    }

    return 0
  }

  private async calculateTransferenciasProgress(tipo: string): Promise<number> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) return 0

    const startOfMonth = new Date()
    startOfMonth.setDate(1)

    const { data, error } = await this.supabase
      .from("transferencias")
      .select("valor")
      .eq("usuario_id", user.id)
      .gte("data", startOfMonth.toISOString().split("T")[0])

    if (error) return 0
    return data.reduce((sum, t) => sum + (t.valor || 0), 0)
  }

  private async calculatePagamentosProgress(tipo: string): Promise<number> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()
    if (!user) return 0

    const startOfMonth = new Date()
    startOfMonth.setDate(1)

    let query = this.supabase
      .from("pagamentos")
      .select("valor")
      .eq("usuario_id", user.id)
      .gte("data", startOfMonth.toISOString().split("T")[0])

    if (tipo !== "Total") {
      query = query.eq("metodo_pagamento", tipo)
    }

    const { data, error } = await query
    if (error) return 0
    return data.reduce((sum, t) => sum + (t.valor || 0), 0)
  }

  private mapDatabaseToMeta(data: any): Meta {
    return {
      id: data.id,
      modulo: data.modulo,
      tipo: data.tipo,
      periodo: data.periodo,
      titulo: data.titulo,
      descricao: data.descricao,
      valorMeta: data.valor_meta,
      valorAtual: data.valor_atual,
      dataInicio: new Date(data.data_inicio),
      dataFim: new Date(data.data_fim),
      status: data.status,
    }
  }
}

export const metasService = new MetasService()
