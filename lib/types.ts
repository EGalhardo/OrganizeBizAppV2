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

export interface Indicado {
  id: string
  nome: string
  foto?: string
  status: "ativo" | "pendente" | "inativo"
  dataIndicacao: Date
}

export interface RendimentoMensalIndicado extends Indicado {
  statusAssinatura: "Ativo" | "Inativo"
  valorMensalGerado: number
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
  precoUnitario: number
  foto?: string
}

// Corrigido para refletir o que CaixaTransactionDialog coleta
export interface CaixaTransaction {
  id: string
  data: string
  tipo: "Receita" | "Despesa"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  anexo?: string
}

// Corrigido para refletir o que EstoqueItemDialog coleta
export interface EstoqueItem {
  id: string
  nome: string
  precoUnitario: number
  foto?: string
}

// Corrigido para refletir o que EstoqueTransactionDialog coleta
export interface EstoqueTransaction {
  id: string
  data: string
  tipo: "EntradaStock" | "SaidaStock"
  nome: string
  quantidade: number
  valorTotal: number
  anexo?: string
}

// Adicionado para refletir o que ClienteItemDialog coleta
export interface ClienteItem {
  id: string
  nome: string
  contacto: string
  nif: string
  foto?: string
}

// Adicionado para refletir o que ClienteTransactionDialog coleta
export interface ClienteTransaction {
  id: string
  data: string
  tipo: "Venda" | "Pagamento" | "Devolução"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  anexo?: string
}

// Adicionado para refletir o que FornecedorItemDialog coleta
export interface FornecedorItem {
  id: string
  nome: string
  contacto: string
  nif: string
  foto?: string
}

// Adicionado para refletir o que FornecedorTransactionDialog coleta
export interface FornecedorTransaction {
  id: string
  data: string
  tipo: "Compra" | "Pagamento"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  anexo?: string
}

// Adicionado para refletir o que PagamentoTransactionDialog coleta
export interface PagamentoTransaction {
  id: string
  data: string
  tipo: "Cliente" | "Fornecedor"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  anexo?: string
}

// Adicionado para refletir o que TransferenciaTransactionDialog coleta
export interface TransferenciaTransaction {
  id: string
  data: string
  tipo:
    | "Depósito na Conta"
    | "Conta Banco-Caixa"
    | "Conta Empresa-Salários"
    | "Aplicação Financeira"
    | "Empréstimo-Trabalhador"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: "Dinheiro" | "Cartão" | "Digital"
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  anexo?: string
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
  status: "Ativa" | "Concluida" | "Pausada"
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
