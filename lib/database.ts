import { createClient } from "@/lib/supabase/client"

// Initialize supabase client
const supabase = createClient()

// Tipos para as tabelas
export interface Usuario {
  id: string
  email: string
  nome: string
  telefone?: string
  empresa?: string
  plano: string
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface CaixaTransaction {
  id: string
  usuario_id: string
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  categoria?: string
  data_transacao: string
  created_at: string
  updated_at: string
}

export interface EstoqueItem {
  id: string
  usuario_id: string
  nome: string
  descricao?: string
  quantidade: number
  preco_unitario?: number
  categoria?: string
  codigo_barras?: string
  estoque_minimo: number
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Cliente {
  id: string
  usuario_id: string
  nome: string
  email?: string
  telefone?: string
  endereco?: string
  nif?: string
  empresa?: string
  ativo: boolean
  created_at: string
  updated_at: string
}

// Serviços para Caixa
export const caixaService = {
  async getAll() {
    const { data, error } = await supabase.from("caixa").select("*").order("data_transacao", { ascending: false })

    if (error) throw error
    return data as CaixaTransaction[]
  },

  async create(transaction: Omit<CaixaTransaction, "id" | "created_at" | "updated_at">) {
    const { data, error } = await supabase.from("caixa").insert(transaction).select().single()

    if (error) throw error
    return data as CaixaTransaction
  },

  async update(id: string, updates: Partial<CaixaTransaction>) {
    const { data, error } = await supabase
      .from("caixa")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    return data as CaixaTransaction
  },

  async delete(id: string) {
    const { error } = await supabase.from("caixa").delete().eq("id", id)

    if (error) throw error
  },

  async getSaldo() {
    const { data, error } = await supabase.from("caixa").select("valor, tipo")

    if (error) throw error

    const saldo = data.reduce((acc, transaction) => {
      return transaction.tipo === "entrada" ? acc + transaction.valor : acc - transaction.valor
    }, 0)

    return saldo
  },
}

// Serviços para Estoque
export const estoqueService = {
  async getAll() {
    const { data, error } = await supabase.from("estoque").select("*").eq("ativo", true).order("nome")

    if (error) throw error
    return data as EstoqueItem[]
  },

  async create(item: Omit<EstoqueItem, "id" | "created_at" | "updated_at">) {
    const { data, error } = await supabase.from("estoque").insert(item).select().single()

    if (error) throw error
    return data as EstoqueItem
  },

  async update(id: string, updates: Partial<EstoqueItem>) {
    const { data, error } = await supabase
      .from("estoque")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    return data as EstoqueItem
  },

  async delete(id: string) {
    const { error } = await supabase.from("estoque").update({ ativo: false }).eq("id", id)

    if (error) throw error
  },

  async getEstoqueBaixo() {
    const { data, error } = await supabase
      .from("estoque")
      .select("*")
      .filter("quantidade", "lte", "estoque_minimo")
      .eq("ativo", true)

    if (error) throw error
    return data as EstoqueItem[]
  },
}

// Serviços para Clientes
export const clienteService = {
  async getAll() {
    const { data, error } = await supabase.from("clientes").select("*").eq("ativo", true).order("nome")

    if (error) throw error
    return data as Cliente[]
  },

  async create(cliente: Omit<Cliente, "id" | "created_at" | "updated_at">) {
    const { data, error } = await supabase.from("clientes").insert(cliente).select().single()

    if (error) throw error
    return data as Cliente
  },

  async update(id: string, updates: Partial<Cliente>) {
    const { data, error } = await supabase
      .from("clientes")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    return data as Cliente
  },

  async delete(id: string) {
    const { error } = await supabase.from("clientes").update({ ativo: false }).eq("id", id)

    if (error) throw error
  },
}

// Serviço para autenticação
export const authService = {
  async signUp(email: string, password: string, userData: { nome: string; empresa?: string }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    })

    if (error) throw error
    return data
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getCurrentUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error) throw error
    return user
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw error
  },
}
