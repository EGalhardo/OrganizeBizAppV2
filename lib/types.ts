import type { LucideIcon } from "lucide-react"

export interface OrcamentoItem {
  id: string
  nome: string
  quantidade: number
  precoUnitario: number
  total: number
}

export interface Orcamento {
  id: string
  cliente: string
  data: string
  validade: string
  status: "Pendente" | "Aprovado" | "Rejeitado"
  itens: OrcamentoItem[]
  total: number
  observacoes?: string
}

export interface Afiliado {
  id: string
  userId: string
  linkAfiliado: string
  status: "ativo" | "inativo"
}

export interface Indicacao {
  id: string
  afiliadoId: string
  indicadoUserId: string
  dataRegistro: Date
  assinaturaAtiva: boolean
  dataUltimaRenovacao?: Date
}

export interface GanhoAfiliado {
  id: string
  afiliadoId: string
  valor: number
  descricao: string
  dataGanho: Date
}

// Corrigido para refletir o que CaixaItemDialog coleta
export interface CaixaItem {
  id: string
  nome: string
  descricao?: string
  valorInicial: number
  dataCriacao: string
}

// Corrigido para refletir o que CaixaTransactionDialog coleta
export interface CaixaTransaction {
  id: string
  tipo: "Receita" | "Despesa"
  valorTotal: number
  descricao?: string
  data: string
  categoria: string
  metodoPagamento?: string
}

// Corrigido para refletir o que EstoqueItemDialog coleta
export interface EstoqueItem {
  id: string
  nome: string
  descricao?: string
  quantidade: number
  unidadeMedida: string
  precoCusto: number
  precoVenda: number
  dataEntrada: string
}

// Corrigido para refletir o que EstoqueTransactionDialog coleta
export interface EstoqueTransaction {
  id: string
  tipo: "EntradaStock" | "SaidaStock"
  produtoId: string
  quantidade: number
  data: string
  observacoes?: string
}

// Adicionado para refletir o que ClienteItemDialog coleta
export interface ClienteItem {
  id: string
  nome: string
  email?: string
  telefone?: string
  endereco?: string
  dataCadastro: string
}

// Adicionado para refletir o que ClienteTransactionDialog coleta
export interface ClienteTransaction {
  id: string
  clienteId: string
  valorTotal: number
  data: string
  tipoServico: string
  statusPagamento: "Pago" | "Não Pago"
  observacoes?: string
}

// Adicionado para refletir o que FornecedorItemDialog coleta
export interface FornecedorItem {
  id: string
  nome: string
  contacto?: string
  email?: string
  endereco?: string
  dataCadastro: string
}

// Adicionado para refletir o que FornecedorTransactionDialog coleta
export interface FornecedorTransaction {
  id: string
  fornecedorId: string
  valorTotal: number
  data: string
  tipoServico: string
  statusPagamento: "Pago" | "Não Pago"
  observacoes?: string
}

// Adicionado para refletir o que PagamentoTransactionDialog coleta
export interface PagamentoTransaction {
  id: string
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  data: string
  descricao?: string
}

// Adicionado para refletir o que TransferenciaTransactionDialog coleta
export interface TransferenciaTransaction {
  id: string
  valorTotal: number
  origem: string
  destino: string
  data: string
  statusPagamento: "Pago" | "Não Pago"
  observacoes?: string
}

export interface Usuario {
  id: string
  nome: string
  email: string
  cargo: string
  dataCadastro: Date
  ativo: boolean
}

export interface Agendamento {
  id: string
  cliente: string
  servico: string
  data: Date
  hora: string
  status: "pendente" | "confirmado" | "cancelado" | "concluido"
  observacoes?: string
}

export interface TarefaAgendada {
  id: string
  titulo: string
  descricao: string
  data: string
  hora: string
  status: "Pendente" | "Concluída" | "Cancelada"
  prioridade: "Baixa" | "Média" | "Alta"
}

export interface Meta {
  id: string
  modulo: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Pagamentos" | "Transferencias"
  tipo: string
  periodo: "Mensal" | "Semanal" | "Diária"
  titulo: string
  descricao?: string
  valorMeta: number
  valorAtual?: number // Adicionado para exibir o progresso
  dataInicio: Date
  dataFim: Date
  status: "Em Progresso" | "Concluída" | "Atrasada"
}

// New interfaces for Balance and Balance History
export interface Balance {
  id: string
  userId: string
  currentBalance: number
  initialBalance: number
}

export interface BalanceHistoryEntry {
  id: string
  userId: string
  userName: string
  timestamp: Date
  oldBalance: number
  newBalance: number
}

export type NavLink = {
  title: string
  href: string
  icon: LucideIcon
  color?: string
  isBeta?: boolean
}

export type Message = {
  id: string
  sender: string
  subject: string
  body: string
  date: string
  read: boolean
}

export type Report = {
  id: string
  title: string
  date: string
  type: "financeiro" | "estoque" | "vendas"
  status: "gerado" | "pendente"
  fileUrl: string
}

export type Invoice = {
  id: string
  invoiceNumber: string
  clientName: string
  issueDate: string
  dueDate: string
  totalAmount: number
  status: "paid" | "pending" | "overdue"
  items: { description: string; quantity: number; unitPrice: number; total: number }[]
}
