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

export interface CaixaItem {
  id: string
  nome: string
  precoUnitario: number
  quantidade: number
  total: number
}

export interface CaixaTransaction {
  id: string
  tipo: "entrada" | "saida"
  valor: number
  descricao: string
  data: Date
  categoria: string
  metodoPagamento?: string
  itens?: CaixaItem[]
}

export interface EstoqueItem {
  id: string
  nome: string
  quantidade: number
  unidade: string
  precoCusto: number
  precoVenda: number
  dataEntrada: Date
  fornecedor: string
  localizacao: string
  observacoes?: string
}

export interface EstoqueTransaction {
  id: string
  tipo: "entrada" | "saida" | "ajuste"
  itemId: string
  quantidade: number
  data: Date
  motivo: string
  observacoes?: string
}

export interface Cliente {
  id: string
  nome: string
  email: string
  telefone: string
  endereco: string
  dataCadastro: Date
  observacoes?: string
}

export interface Fornecedor {
  id: string
  nome: string
  contacto: string
  email: string
  telefone: string
  endereco: string
  dataCadastro: Date
  observacoes?: string
}

export interface Pagamento {
  id: string
  clienteId: string
  valor: number
  data: Date
  metodo: string
  status: "pendente" | "pago" | "cancelado"
  referencia: string
  observacoes?: string
}

export interface Transferencia {
  id: string
  origem: string
  destino: string
  valor: number
  data: Date
  descricao: string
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
  dataVencimento: Date
  prioridade: "baixa" | "media" | "alta"
  status: "pendente" | "em progresso" | "concluida" | "cancelada"
  responsavel: string
  dataCriacao: Date
}

export interface Meta {
  id: string
  titulo: string
  descricao: string
  valorAlvo: number
  valorAtual: number
  dataInicio: Date
  dataFim: Date
  status: "em progresso" | "concluida" | "atrasada" | "cancelada"
}
