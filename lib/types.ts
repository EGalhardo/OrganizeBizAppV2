import type { LucideIcon } from "lucide-react"
import { TypeIcon as type } from 'lucide-react'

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
  precoUnitario: number
  foto?: string | null
}

// Corrigido para refletir o que CaixaTransactionDialog coleta
export interface CaixaTransaction {
  id: string
  data: string
  tipo: "entrada" | "saida"
  categoria: string
  descricao: string
  quantidade: number
  valorUnitario: number
  valorTotal: number
  anexo?: string | null
}

// Corrigido para refletir o que EstoqueItemDialog coleta
export interface EstoqueItem {
  id: string
  nome: string
  precoUnitario: number
  foto?: string | null
}

// Corrigido para refletir o que EstoqueTransactionDialog coleta
export interface EstoqueTransaction {
  id: string
  data: string
  tipo: "entrada" | "saida"
  produto: string
  quantidade: number
  valorUnitario: number
  valorTotal: number
  anexo?: string | null
}

// Adicionado para refletir o que ClienteItemDialog coleta
export interface Cliente {
  id: string
  nome: string
  email?: string | null
  telefone?: string | null
  endereco?: string | null
  foto?: string | null
}

// Adicionado para refletir o que ClienteTransactionDialog coleta
export interface ClienteTransaction {
  id: string
  data: string
  cliente: string
  tipo: "venda" | "pagamento" | "devolucao"
  descricao: string
  quantidade: number
  valorUnitario: number
  valorTotal: number
  anexo?: string | null
}

// Adicionado para refletir o que FornecedorItemDialog coleta
export interface Fornecedor {
  id: string
  nome: string
  email?: string | null
  telefone?: string | null
  endereco?: string | null
  foto?: string | null
}

// Adicionado para refletir o que FornecedorTransactionDialog coleta
export interface FornecedorTransaction {
  id: string
  data: string
  fornecedor: string
  tipo: "compra" | "pagamento" | "devolucao"
  descricao: string
  quantidade: number
  valorUnitario: number
  valorTotal: number
  anexo?: string | null
}

// Adicionado para refletir o que PagamentoTransactionDialog coleta
export interface PagamentoTransaction {
  id: string
  data: string
  tipo: "entrada" | "saida"
  metodo: string
  valor: number
  descricao: string
  anexo?: string | null
}

// Adicionado para refletir o que TransferenciaTransactionDialog coleta
export interface TransferenciaTransaction {
  id: string
  data: string
  origem: string
  destino: string
  valor: number
  descricao: string
  anexo?: string | null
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
  descricao?: string
  dataHora: Date
  prioridade: "Baixa" | "Média" | "Alta"
  status: "Pendente" | "Concluída" | "Cancelada"
  tipo: "Lembrete" | "Reunião" | "Prazo" | "Outro"
}

export interface Meta {
  id: string
  created_at: string
  user_id?: string
  modulo: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Transferencias" | "Pagamentos"
  tipo: string // Specific type within module, e.g., "Receita", "Despesa", "TotalStock", "NovosClientes"
  periodo: "Diária" | "Semanal" | "Mensal" | "Anual"
  titulo: string
  descricao?: string
  valorMeta: number
  valorAtual: number
  dataInicio: Date
  dataFim?: Date
  status: "Ativa" | "Concluida" | "Pausada"
}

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

export type Trabalhador = {
  id: string
  nome: string
  cargo: string
  salario: number
  dataContratacao: string
  email?: string
  telefone?: string
}

export type Tarefa = {
  id: string
  titulo: string
  descricao?: string
  dataVencimento: string
  prioridade: "Baixa" | "Média" | "Alta"
  status: "Pendente" | "Em Progresso" | "Concluída"
  responsavel?: string
}

export type AIInteraction = {
  id: string
  user_id: string
  timestamp: string
  prompt: string
  response: string
  model_used: string
}

export type FAQ = {
  id: string
  pergunta: string
  resposta: string
  categoria: string
}

export type LegalDocument = {
  id: string
  titulo: string
  conteudo: string
  tipo: string // e.g., "Termos de Serviço", "Política de Privacidade"
  data_atualizacao: string
}

export type Contacto = {
  id: string
  nome: string
  email: string
  assunto: string
  mensagem: string
  data_envio: string
  status: "Pendente" | "Respondido" | "Arquivado"
}

export type ModuleConfig = {
  title: string
  icon: LucideIcon
  color: string
  bgColor: string
  borderColor: string
}
