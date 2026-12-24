import type { LucideIcon } from "lucide-react"

export interface OrcamentoItem {
  id: string
  nome: string
  quantidade: number
  preco: number
  total: number
}

export interface Orcamento {
  id: string
  cliente: string
  telefone?: string
  dataCriacao: Date
  validade: Date
  total: number
  status: "rascunho" | "enviado" | "aprovado" | "rejeitado" | "expirado"
  itens: OrcamentoItem[]
  subtotal: number
  desconto: number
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

// Método/Forma de pagamento suportado pelos módulos
export type MetodoPagamento =
  | "Dinheiro"
  | "Cartão"
  | "Digital"
  | "Transferência Interna"
  | "Multicaixa Express"
  | "Banco Digital"

// Corrigido para refletir o que CaixaTransactionDialog coleta
export interface CaixaTransaction {
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: "Receita" | "Despesa"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: MetodoPagamento
  statusPagamento: "Pago" | "Não Pago" | "Efetuada" | "Recebida" | "Devedor"
  entidadeDevedora: string
  categoria?: string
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
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: "EntradaStock" | "SaidaStock"
  nome: string
  quantidade: number
  valorTotal: number
  cliente?: string
  metodoPagamento?: MetodoPagamento
  vendaAPrazo?: boolean
  categoria?: string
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
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: "Venda" | "Pagamento" | "Devolução"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: MetodoPagamento
  statusPagamento: "Pago" | "Não Pago" | "Devedor"
  entidadeDevedora: string
  categoria?: string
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
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: "Compra" | "Pagamento"
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: MetodoPagamento
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  categoria?: string
  anexo?: string
}

// Adicionado para refletir o que PagamentoTransactionDialog coleta
export interface PagamentoTransaction {
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: string
  nome: string
  descricao?: string
  quantidade: number
  valorTotal: number
  metodoPagamento: MetodoPagamento
  statusPagamento: "Pago" | "Não Pago"
  entidadeDevedora: string
  categoria?: string
  anexo?: string
}

// Adicionado para refletir o que TransferenciaTransactionDialog coleta
export interface TransferenciaTransaction {
  origemId?: string // id do registo de origem (quando gerado automaticamente)
  metasIds?: string[] // metas atualizadas por este registo
  id: string
  data: string
  tipo: string
  nome: string
  quantidade: number
  valorTotal: number
  metodoPagamento: MetodoPagamento
  statusPagamento: "Pago" | "Não Pago" | "Feita"
  entidadeDevedora: string
  operacaoBancaria?: string
  contaOrigem?: string
  contaDestino?: string
  dataTransferencia?: string
  motivo?: string
  categoria?: string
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
  id: number
  employee: string
  department: string
  time: string
  description: string
  priority: "high" | "medium" | "low"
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
  content: string
  date: string
  time: string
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
