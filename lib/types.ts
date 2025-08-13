// Tipos existentes do sistema
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: "income" | "expense"
  category: string
  date: string
}

export interface Product {
  id: string
  name: string
  description?: string
  price: number
  quantity: number
  category?: string
  barcode?: string
  minStock: number
}

export interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string
  nif?: string
  company?: string
}

export interface Supplier {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string
  nif?: string
  company: string
}

export interface Payment {
  id: string
  description: string
  amount: number
  status: "pending" | "paid" | "cancelled"
  dueDate: string
  paymentDate?: string
  method?: string
}

export interface Budget {
  id: string
  customerId?: string
  budgetNumber: string
  title: string
  description?: string
  totalValue: number
  status: "draft" | "sent" | "approved" | "rejected"
  validityDate?: string
  items: BudgetItem[]
}

export interface BudgetItem {
  id: string
  budgetId: string
  productId?: string
  description: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface Worker {
  id: string
  name: string
  email?: string
  phone?: string
  position?: string
  salary?: number
  hireDate?: string
  active: boolean
}

export interface ScheduledTask {
  id: string
  title: string
  description?: string
  scheduledDate: string
  status: "pending" | "completed" | "cancelled"
  priority: "low" | "medium" | "high"
}

export interface Goal {
  id: string
  title: string
  description?: string
  targetValue: number
  currentValue: number
  startDate: string
  endDate: string
  status: "active" | "completed" | "cancelled"
}

// Tipos específicos do Supabase
export interface Database {
  public: {
    Tables: {
      usuarios: {
        Row: {
          id: string
          email: string
          nome: string
          telefone: string | null
          empresa: string | null
          plano: string
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          nome: string
          telefone?: string | null
          empresa?: string | null
          plano?: string
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          nome?: string
          telefone?: string | null
          empresa?: string | null
          plano?: string
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      caixa: {
        Row: {
          id: string
          usuario_id: string
          descricao: string
          valor: number
          tipo: "entrada" | "saida"
          categoria: string | null
          data_transacao: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          usuario_id: string
          descricao: string
          valor: number
          tipo: "entrada" | "saida"
          categoria?: string | null
          data_transacao: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          usuario_id?: string
          descricao?: string
          valor?: number
          tipo?: "entrada" | "saida"
          categoria?: string | null
          data_transacao?: string
          created_at?: string
          updated_at?: string
        }
      }
      estoque: {
        Row: {
          id: string
          usuario_id: string
          nome: string
          descricao: string | null
          quantidade: number
          preco_unitario: number | null
          categoria: string | null
          codigo_barras: string | null
          estoque_minimo: number
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          usuario_id: string
          nome: string
          descricao?: string | null
          quantidade?: number
          preco_unitario?: number | null
          categoria?: string | null
          codigo_barras?: string | null
          estoque_minimo?: number
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          usuario_id?: string
          nome?: string
          descricao?: string | null
          quantidade?: number
          preco_unitario?: number | null
          categoria?: string | null
          codigo_barras?: string | null
          estoque_minimo?: number
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      clientes: {
        Row: {
          id: string
          usuario_id: string
          nome: string
          email: string | null
          telefone: string | null
          endereco: string | null
          nif: string | null
          empresa: string | null
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          usuario_id: string
          nome: string
          email?: string | null
          telefone?: string | null
          endereco?: string | null
          nif?: string | null
          empresa?: string | null
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          usuario_id?: string
          nome?: string
          email?: string | null
          telefone?: string | null
          endereco?: string | null
          nif?: string | null
          empresa?: string | null
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

// Tipos de resposta da API
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// Tipos para formulários
export interface CaixaFormData {
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  categoria?: string
  data_transacao: string
}

export interface EstoqueFormData {
  nome: string
  descricao?: string
  quantidade: number
  preco_unitario?: number
  categoria?: string
  codigo_barras?: string
  estoque_minimo: number
}

export interface ClienteFormData {
  nome: string
  email?: string
  telefone?: string
  endereco?: string
  nif?: string
  empresa?: string
}

// Tipos para estatísticas
export interface DashboardStats {
  totalReceitas: number
  totalDespesas: number
  saldoAtual: number
  totalClientes: number
  totalProdutos: number
  produtosBaixoEstoque: number
  metasMes: number
  tarefasPendentes: number
}

// Tipos para filtros
export interface FilterOptions {
  dateRange?: {
    start: string
    end: string
  }
  category?: string
  status?: string
  type?: string
}

// Tipos para paginação
export interface PaginationOptions {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
