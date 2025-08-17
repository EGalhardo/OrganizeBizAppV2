"use server"

import { createServerClient } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

// Tipos para as ações
interface CaixaItemData {
  nome: string
  preco_unitario: number
  categoria?: string
  foto?: string
}

interface CaixaTransactionData {
  tipo: "Receita" | "Despesa"
  nome: string
  descricao?: string
  quantidade: number
  valor_unitario?: number
  valor_total: number
  metodo_pagamento: "Dinheiro" | "Cartão" | "Digital"
  status_pagamento: "Pago" | "Não Pago"
  entidade_devedora?: string
  categoria?: string
  anexo?: string
}

// Ações para Caixa Items
export async function createCaixaItem(formData: FormData) {
  const supabase = createServerClient()

  // Verificar autenticação
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  // Extrair dados do formulário
  const itemData: CaixaItemData = {
    nome: formData.get("nome") as string,
    preco_unitario: Number.parseFloat(formData.get("preco_unitario") as string),
    categoria: (formData.get("categoria") as string) || undefined,
    foto: (formData.get("foto") as string) || undefined,
  }

  // Validar dados obrigatórios
  if (!itemData.nome || !itemData.preco_unitario) {
    throw new Error("Nome e preço unitário são obrigatórios")
  }

  try {
    const { data, error } = await supabase
      .from("caixa_items")
      .insert([
        {
          ...itemData,
          usuario_id: user.id,
        },
      ])
      .select()
      .single()

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao criar item de caixa:", error)
    return { success: false, error: error.message }
  }
}

export async function updateCaixaItem(id: string, formData: FormData) {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  const itemData: Partial<CaixaItemData> = {
    nome: formData.get("nome") as string,
    preco_unitario: Number.parseFloat(formData.get("preco_unitario") as string),
    categoria: (formData.get("categoria") as string) || undefined,
    foto: (formData.get("foto") as string) || undefined,
  }

  try {
    const { data, error } = await supabase
      .from("caixa_items")
      .update(itemData)
      .eq("id", id)
      .eq("usuario_id", user.id)
      .select()
      .single()

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao atualizar item de caixa:", error)
    return { success: false, error: error.message }
  }
}

export async function deleteCaixaItem(id: string) {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  try {
    const { error } = await supabase.from("caixa_items").delete().eq("id", id).eq("usuario_id", user.id)

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true }
  } catch (error: any) {
    console.error("Erro ao deletar item de caixa:", error)
    return { success: false, error: error.message }
  }
}

// Ações para Caixa Transactions
export async function createCaixaTransaction(formData: FormData) {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  const transactionData: CaixaTransactionData = {
    tipo: formData.get("tipo") as "Receita" | "Despesa",
    nome: formData.get("nome") as string,
    descricao: (formData.get("descricao") as string) || undefined,
    quantidade: Number.parseInt(formData.get("quantidade") as string) || 1,
    valor_unitario: Number.parseFloat(formData.get("valor_unitario") as string) || undefined,
    valor_total: Number.parseFloat(formData.get("valor_total") as string),
    metodo_pagamento: formData.get("metodo_pagamento") as "Dinheiro" | "Cartão" | "Digital",
    status_pagamento: formData.get("status_pagamento") as "Pago" | "Não Pago",
    entidade_devedora: (formData.get("entidade_devedora") as string) || undefined,
    categoria: (formData.get("categoria") as string) || undefined,
    anexo: (formData.get("anexo") as string) || undefined,
  }

  // Validar dados obrigatórios
  if (
    !transactionData.tipo ||
    !transactionData.nome ||
    !transactionData.valor_total ||
    !transactionData.metodo_pagamento
  ) {
    throw new Error("Campos obrigatórios não preenchidos")
  }

  try {
    const { data, error } = await supabase
      .from("caixa_transactions")
      .insert([
        {
          ...transactionData,
          usuario_id: user.id,
        },
      ])
      .select()
      .single()

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao criar transação de caixa:", error)
    return { success: false, error: error.message }
  }
}

export async function updateCaixaTransaction(id: string, formData: FormData) {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  const transactionData: Partial<CaixaTransactionData> = {
    tipo: formData.get("tipo") as "Receita" | "Despesa",
    nome: formData.get("nome") as string,
    descricao: (formData.get("descricao") as string) || undefined,
    quantidade: Number.parseInt(formData.get("quantidade") as string) || 1,
    valor_unitario: Number.parseFloat(formData.get("valor_unitario") as string) || undefined,
    valor_total: Number.parseFloat(formData.get("valor_total") as string),
    metodo_pagamento: formData.get("metodo_pagamento") as "Dinheiro" | "Cartão" | "Digital",
    status_pagamento: formData.get("status_pagamento") as "Pago" | "Não Pago",
    entidade_devedora: (formData.get("entidade_devedora") as string) || undefined,
    categoria: (formData.get("categoria") as string) || undefined,
    anexo: (formData.get("anexo") as string) || undefined,
  }

  try {
    const { data, error } = await supabase
      .from("caixa_transactions")
      .update(transactionData)
      .eq("id", id)
      .eq("usuario_id", user.id)
      .select()
      .single()

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao atualizar transação de caixa:", error)
    return { success: false, error: error.message }
  }
}

export async function deleteCaixaTransaction(id: string) {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  try {
    const { error } = await supabase.from("caixa_transactions").delete().eq("id", id).eq("usuario_id", user.id)

    if (error) throw error

    revalidatePath("/caixa")
    return { success: true }
  } catch (error: any) {
    console.error("Erro ao deletar transação de caixa:", error)
    return { success: false, error: error.message }
  }
}

// Função para obter estatísticas do caixa
export async function getCaixaStats() {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  try {
    const { data: transactions, error } = await supabase
      .from("caixa_transactions")
      .select("tipo, valor_total, status_pagamento")
      .eq("usuario_id", user.id)

    if (error) throw error

    const stats = transactions.reduce(
      (acc, transaction) => {
        if (transaction.status_pagamento === "Pago") {
          if (transaction.tipo === "Receita") {
            acc.totalReceitas += transaction.valor_total
          } else {
            acc.totalDespesas += transaction.valor_total
          }
        } else {
          acc.pendentes += transaction.valor_total
        }
        return acc
      },
      { totalReceitas: 0, totalDespesas: 0, pendentes: 0 },
    )

    stats.saldoAtual = stats.totalReceitas - stats.totalDespesas

    return { success: true, data: stats }
  } catch (error: any) {
    console.error("Erro ao obter estatísticas do caixa:", error)
    return { success: false, error: error.message }
  }
}

// Função para obter todas as transações de caixa
export async function getCaixaTransactions() {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  try {
    const { data, error } = await supabase
      .from("caixa_transactions")
      .select("*")
      .eq("usuario_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao obter transações de caixa:", error)
    return { success: false, error: error.message }
  }
}

// Função para obter todos os itens de caixa
export async function getCaixaItems() {
  const supabase = createServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/login")
  }

  try {
    const { data, error } = await supabase
      .from("caixa_items")
      .select("*")
      .eq("usuario_id", user.id)
      .eq("ativo", true)
      .order("nome")

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    console.error("Erro ao obter itens de caixa:", error)
    return { success: false, error: error.message }
  }
}
