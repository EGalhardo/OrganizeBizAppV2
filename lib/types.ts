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
      assinaturas: {
        Row: {
          id: string
          user_id: string
          plan_id: string
          status: "active" | "expired" | "cancelled" | "pending"
          start_date: string
          end_date: string
          auto_renew: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_id: string
          status?: "active" | "expired" | "cancelled" | "pending"
          start_date: string
          end_date: string
          auto_renew?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan_id?: string
          status?: "active" | "expired" | "cancelled" | "pending"
          start_date?: string
          end_date?: string
          auto_renew?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      plano: {
        Row: {
          id: string
          name: string
          description: string | null
          price: number
          duration_months: number
          features: string[]
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price: number
          duration_months: number
          features?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          price?: number
          duration_months?: number
          features?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      billing_history: {
        Row: {
          id: string
          user_id: string
          subscription_id: string | null
          amount: number
          currency: string
          status: "pending" | "completed" | "failed" | "refunded"
          payment_method: string | null
          transaction_id: string | null
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subscription_id?: string
          amount: number
          currency: string
          status?: "pending" | "completed" | "failed" | "refunded"
          payment_method?: string
          transaction_id?: string
          description?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subscription_id?: string
          amount?: number
          currency?: string
          status?: "pending" | "completed" | "failed" | "refunded"
          payment_method?: string
          transaction_id?: string
          description?: string
          created_at?: string
        }
      }
      affiliates: {
        Row: {
          id: string
          user_id: string
          referral_code: string
          commission_rate: number
          total_referrals: number
          total_earnings: number
          status: "active" | "inactive" | "suspended"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          referral_code: string
          commission_rate: number
          total_referrals?: number
          total_earnings?: number
          status?: "active" | "inactive" | "suspended"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          referral_code?: string
          commission_rate?: number
          total_referrals?: number
          total_earnings?: number
          status?: "active" | "inactive" | "suspended"
          created_at?: string
          updated_at?: string
        }
      }
      affiliate_referrals: {
        Row: {
          id: string
          affiliate_id: string
          referred_user_id: string
          referral_code: string
          status: "pending" | "active" | "converted" | "cancelled"
          conversion_date?: string
          subscription_value?: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          affiliate_id: string
          referred_user_id: string
          referral_code: string
          status?: "pending" | "active" | "converted" | "cancelled"
          conversion_date?: string
          subscription_value?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          affiliate_id?: string
          referred_user_id?: string
          referral_code?: string
          status?: "pending" | "active" | "converted" | "cancelled"
          conversion_date?: string
          subscription_value?: number
          created_at?: string
          updated_at?: string
        }
      }
      affiliate_earnings: {
        Row: {
          id: string
          affiliate_id: string
          referral_id?: string
          earning_type: "referral_bonus" | "monthly_commission" | "conversion_bonus"
          amount: number
          description?: string
          status: "pending" | "paid" | "cancelled"
          earned_date: string
          paid_date?: string
          created_at: string
        }
        Insert: {
          id?: string
          affiliate_id: string
          referral_id?: string
          earning_type: "referral_bonus" | "monthly_commission" | "conversion_bonus"
          amount: number
          description?: string
          status?: "pending" | "paid" | "cancelled"
          earned_date: string
          paid_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          affiliate_id?: string
          referral_id?: string
          earning_type?: "referral_bonus" | "monthly_commission" | "conversion_bonus"
          amount?: number
          description?: string
          status?: "pending" | "paid" | "cancelled"
          earned_date?: string
          paid_date?: string
          created_at?: string
        }
      }
      orcamentos: {
        Row: {
          id: string
          numero_orcamento: string
          user_id: string
          cliente_nome: string
          cliente_email: string | null
          cliente_telefone: string | null
          cliente_endereco: string | null
          status: "rascunho" | "pendente" | "aprovado" | "rejeitado" | "convertido" | "expirado"
          subtotal: number
          desconto: number
          imposto: number
          total: number
          observacoes: string | null
          data_validade: string | null
          data_criacao: string
          data_atualizacao: string
          deleted_at: string | null
          created_by: string | null
          updated_by: string | null
          itens: OrcamentoItem[] | null
        }
        Insert: {
          id?: string
          numero_orcamento: string
          user_id: string
          cliente_nome: string
          cliente_email?: string
          cliente_telefone?: string
          cliente_endereco?: string
          status: "rascunho" | "pendente" | "aprovado" | "rejeitado" | "convertido" | "expirado"
          subtotal: number
          desconto: number
          imposto: number
          total: number
          observacoes?: string
          data_validade?: string
          data_criacao: string
          data_atualizacao: string
          deleted_at?: string
          created_by?: string
          updated_by?: string
          itens?: OrcamentoItem[]
        }
        Update: {
          id?: string
          numero_orcamento?: string
          user_id?: string
          cliente_nome?: string
          cliente_email?: string
          cliente_telefone?: string
          cliente_endereco?: string
          status?: "rascunho" | "pendente" | "aprovado" | "rejeitado" | "convertido" | "expirado"
          subtotal?: number
          desconto?: number
          imposto?: number
          total?: number
          observacoes?: string
          data_validade?: string
          data_criacao?: string
          data_atualizacao?: string
          deleted_at?: string
          created_by?: string
          updated_by?: string
          itens?: OrcamentoItem[]
        }
      }
      orcamento_itens: {
        Row: {
          id: string
          orcamento_id: string
          descricao: string
          quantidade: number
          preco_unitario: number
          subtotal: number
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          orcamento_id: string
          descricao: string
          quantidade: number
          preco_unitario: number
          subtotal: number
          ordem: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          orcamento_id?: string
          descricao?: string
          quantidade?: number
          preco_unitario?: number
          subtotal?: number
          ordem?: number
          created_at?: string
          updated_at?: string
        }
      }
      orcamento_historico: {
        Row: {
          id: string
          orcamento_id: string
          versao: number
          alteracao_tipo: string
          alteracao_descricao: string | null
          dados_anteriores: any | null
          dados_novos: any | null
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          orcamento_id: string
          versao: number
          alteracao_tipo: string
          alteracao_descricao?: string
          dados_anteriores?: any
          dados_novos?: any
          user_id?: string
          created_at?: string
        }
        Update: {
          id?: string
          orcamento_id?: string
          versao?: number
          alteracao_tipo?: string
          alteracao_descricao?: string
          dados_anteriores?: any
          dados_novos?: any
          user_id?: string
          created_at?: string
        }
      }
      orcamento_aprovacao: {
        Row: {
          id: string
          orcamento_id: string
          aprovador_id: string | null
          status_anterior: string | null
          status_novo: string | null
          comentario: string | null
          data_aprovacao: string
        }
        Insert: {
          id?: string
          orcamento_id: string
          aprovador_id?: string
          status_anterior?: string
          status_novo?: string
          comentario?: string
          data_aprovacao: string
        }
        Update: {
          id?: string
          orcamento_id?: string
          aprovador_id?: string
          status_anterior?: string
          status_novo?: string
          comentario?: string
          data_aprovacao?: string
        }
      }
      trabalhadores: {
        Row: {
          id: string
          user_id: string
          nome: string
          email: string
          telefone: string | null
          documento: string | null
          funcao_id: string | null
          funcao: Funcao | null
          status: "ativo" | "inativo" | "suspenso" | "demitido"
          data_admissao: string | null
          data_demissao: string | null
          salario: number | null
          observacoes: string | null
          foto_url: string | null
          endereco: string | null
          empresa_id: string | null
          created_by: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
          permissoes: TrabalhadorPermissao[] | null
        }
        Insert: {
          id?: string
          user_id: string
          nome: string
          email: string
          telefone?: string
          documento?: string
          funcao_id?: string
          funcao?: Funcao
          status: "ativo" | "inativo" | "suspenso" | "demitido"
          data_admissao?: string
          data_demissao?: string
          salario?: number
          observacoes?: string
          foto_url?: string
          endereco?: string
          empresa_id?: string
          created_by?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string
          permissoes?: TrabalhadorPermissao[]
        }
        Update: {
          id?: string
          user_id?: string
          nome?: string
          email?: string
          telefone?: string
          documento?: string
          funcao_id?: string
          funcao?: Funcao
          status?: "ativo" | "inativo" | "suspenso" | "demitido"
          data_admissao?: string
          data_demissao?: string
          salario?: number
          observacoes?: string
          foto_url?: string
          endereco?: string
          empresa_id?: string
          created_by?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string
          permissoes?: TrabalhadorPermissao[]
        }
      }
      funcoes: {
        Row: {
          id: string
          nome: string
          descricao: string | null
          nivel_acesso: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          descricao?: string
          nivel_acesso?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          descricao?: string
          nivel_acesso?: number
          created_at?: string
          updated_at?: string
        }
      }
      permissoes: {
        Row: {
          id: string
          modulo: string
          acao: string
          descricao: string | null
          created_at: string
        }
        Insert: {
          id?: string
          modulo: string
          acao: string
          descricao?: string
          created_at?: string
        }
        Update: {
          id?: string
          modulo?: string
          acao?: string
          descricao?: string
          created_at?: string
        }
      }
      trabalhador_permissoes: {
        Row: {
          id: string
          trabalhador_id: string
          permissao_id: string
          permissao: Permissao | null
          concedida: boolean
          concedida_por: string | null
          created_at: string
        }
        Insert: {
          id?: string
          trabalhador_id: string
          permissao_id: string
          permissao?: Permissao
          concedida: boolean
          concedida_por?: string
          created_at?: string
        }
        Update: {
          id?: string
          trabalhador_id?: string
          permissao_id?: string
          permissao?: Permissao
          concedida?: boolean
          concedida_por?: string
          created_at?: string
        }
      }
      trabalhador_historico: {
        Row: {
          id: string
          trabalhador_id: string
          campo_alterado: string
          valor_anterior: string | null
          valor_novo: string | null
          alterado_por: string | null
          created_at: string
        }
        Insert: {
          id?: string
          trabalhador_id: string
          campo_alterado: string
          valor_anterior?: string
          valor_novo?: string
          alterado_por?: string
          created_at?: string
        }
        Update: {
          id?: string
          trabalhador_id?: string
          campo_alterado?: string
          valor_anterior?: string
          valor_novo?: string
          alterado_por?: string
          created_at?: string
        }
      }
      convites: {
        Row: {
          id: string
          email: string
          nome: string
          funcao_nome: string | null
          token: string
          empresa_id: string
          empresa_nome: string
          status: "pendente" | "aceito" | "expirado" | "cancelado"
          expires_at: string
          accepted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          nome: string
          funcao_nome?: string
          token: string
          empresa_id: string
          empresa_nome: string
          status: "pendente" | "aceito" | "expirado" | "cancelado"
          expires_at: string
          accepted_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          nome?: string
          funcao_nome?: string
          token?: string
          empresa_id?: string
          empresa_nome?: string
          status?: "pendente" | "aceito" | "expirado" | "cancelado"
          expires_at?: string
          accepted_at?: string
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

export interface OrcamentoFormData {
  cliente_nome: string
  cliente_email?: string
  cliente_telefone?: string
  cliente_endereco?: string
  observacoes?: string
  data_validade?: string
  desconto?: number
  imposto?: number
  itens: {
    descricao: string
    quantidade: number
    preco_unitario: number
  }[]
}

export interface TrabalhadorFormData {
  nome: string
  email: string
  telefone?: string
  documento?: string
  funcao_id?: string
  status: "ativo" | "inativo" | "suspenso" | "demitido"
  data_admissao?: string
  salario?: number
  observacoes?: string
  endereco?: string
  permissoes?: string[]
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

export interface SubscriptionStats {
  currentPlan?: Plan
  subscription?: Subscription
  daysUntilExpiry: number
  totalPaid: number
  lastPayment?: BillingHistory
  isExpired: boolean
  isExpiringSoon: boolean
}

export interface AffiliateStats {
  totalReferrals: number
  activeReferrals: number
  convertedReferrals: number
  totalEarnings: number
  pendingEarnings: number
  paidEarnings: number
  conversionRate: number
  monthlyEarnings: number
  lastMonthEarnings: number
  earningsGrowth: number
}

export interface OrcamentoStats {
  totalOrcamentos: number
  valorTotal: number
  orcamentosAprovados: number
  orcamentosPendentes: number
  orcamentosRejeitados: number
  taxaConversao: number
  valorMedioOrcamento: number
  crescimentoMensal: number
}

export interface TrabalhadorStats {
  totalTrabalhadores: number
  trabalhadoresAtivos: number
  trabalhadoresInativos: number
  novasAdmissoes: number
  demissoesMes: number
  custoFolhaPagamento: number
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

// Tipos específicos do sistema de assinaturas
export interface Plan {
  id: string
  name: string
  description?: string
  price: number
  duration_months: number
  features: string[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan_id: string
  plan?: Plan
  status: "active" | "expired" | "cancelled" | "pending"
  start_date: string
  end_date: string
  auto_renew: boolean
  created_at: string
  updated_at: string
}

export interface BillingHistory {
  id: string
  user_id: string
  subscription_id?: string
  subscription?: Subscription
  amount: number
  currency: string
  status: "pending" | "completed" | "failed" | "refunded"
  payment_method?: string
  transaction_id?: string
  description?: string
  created_at: string
}

// Tipos específicos do sistema de afiliados
export interface Affiliate {
  id: string
  user_id: string
  referral_code: string
  commission_rate: number
  total_referrals: number
  total_earnings: number
  status: "active" | "inactive" | "suspended"
  created_at: string
  updated_at: string
}

export interface AffiliateReferral {
  id: string
  affiliate_id: string
  referred_user_id: string
  referral_code: string
  status: "pending" | "active" | "converted" | "cancelled"
  conversion_date?: string
  subscription_value?: number
  created_at: string
  updated_at: string
}

export interface AffiliateEarning {
  id: string
  affiliate_id: string
  referral_id?: string
  earning_type: "referral_bonus" | "monthly_commission" | "conversion_bonus"
  amount: number
  description?: string
  status: "pending" | "paid" | "cancelled"
  earned_date: string
  paid_date?: string
  created_at: string
}

export interface AffiliateChartData {
  month: string
  referrals: number
  earnings: number
  conversions: number
}

// Tipos específicos para sistema de orçamentos
export interface Orcamento {
  id: string
  numero_orcamento: string
  user_id: string
  cliente_nome: string
  cliente_email?: string
  cliente_telefone?: string
  cliente_endereco?: string
  status: "rascunho" | "pendente" | "aprovado" | "rejeitado" | "convertido" | "expirado"
  subtotal: number
  desconto: number
  imposto: number
  total: number
  observacoes?: string
  data_validade?: string
  data_criacao: string
  data_atualizacao: string
  deleted_at?: string
  created_by?: string
  updated_by?: string
  itens?: OrcamentoItem[]
}

export interface OrcamentoItem {
  id: string
  orcamento_id: string
  descricao: string
  quantidade: number
  preco_unitario: number
  subtotal: number
  ordem: number
  created_at: string
  updated_at: string
}

export interface OrcamentoHistorico {
  id: string
  orcamento_id: string
  versao: number
  alteracao_tipo: string
  alteracao_descricao?: string
  dados_anteriores?: any
  dados_novos?: any
  user_id?: string
  created_at: string
}

export interface OrcamentoAprovacao {
  id: string
  orcamento_id: string
  aprovador_id?: string
  status_anterior?: string
  status_novo?: string
  comentario?: string
  data_aprovacao: string
}

// Tipos específicos do sistema de gestão de trabalhadores
export interface Funcao {
  id: string
  nome: string
  descricao?: string
  nivel_acesso?: number
  created_at: string
  updated_at: string
}

export interface Permissao {
  id: string
  modulo: string
  acao: string
  descricao?: string
  created_at: string
}

export interface Trabalhador {
  id: string
  user_id?: string
  nome: string
  email: string
  telefone?: string
  documento?: string
  funcao_id?: string
  funcao?: Funcao
  status: "ativo" | "inativo" | "suspenso" | "demitido"
  data_admissao?: string
  salario?: number
  observacoes?: string
  foto_url?: string
  endereco?: string
  empresa_id?: string
  created_by?: string
  deleted_at?: string
  created_at: string
  updated_at: string
}

export interface TrabalhadorPermissao {
  id: string
  trabalhador_id: string
  permissao_id: string
  permissao?: Permissao
  concedida: boolean
  concedida_por?: string
  created_at: string
}

export interface TrabalhadorHistorico {
  id: string
  trabalhador_id: string
  campo_alterado: string
  valor_anterior?: string
  valor_novo?: string
  alterado_por?: string
  created_at: string
}

// Tipos específicos para sistema de convites
export interface Convite {
  id: string
  email: string
  nome: string
  funcao_nome?: string
  token: string
  empresa_id: string
  empresa_nome: string
  status: "pendente" | "aceito" | "expirado" | "cancelado"
  expires_at: string
  accepted_at?: string
  created_at: string
  updated_at: string
}
