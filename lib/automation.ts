import type {
  CaixaItem,
  CaixaTransaction,
  ClienteItem,
  ClienteTransaction,
  EstoqueItem,
  EstoqueTransaction,
  FornecedorItem,
  FornecedorTransaction,
  Meta,
  PagamentoTransaction,
  TransferenciaTransaction,
} from "./types"

// ============================================================================
// MOTOR DE AUTOMAÇÃO — REGISTRO E AUTOMATIZAÇÃO DE MÓDULOS E METAS
// Funções puras: recebem o estado atual e devolvem os registos derivados
// (integrações entre módulos) e as metas atualizadas.
// ============================================================================

export type ModuloRegisto = "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Pagamentos" | "Transferencias"

export interface EstadoModulos {
  caixaItems: CaixaItem[]
  estoqueItems: EstoqueItem[]
  clienteItems: ClienteItem[]
  fornecedorItems: FornecedorItem[]
  fornecedorTransactions: FornecedorTransaction[]
}

export type RegistoDerivado =
  | { modulo: "Caixa"; transacao: CaixaTransaction; descricao: string }
  | { modulo: "Estoque"; transacao: EstoqueTransaction; descricao: string }
  | { modulo: "Clientes"; transacao: ClienteTransaction; descricao: string }
  | { modulo: "Fornecedores"; transacao: FornecedorTransaction; descricao: string }
  | { modulo: "Pagamentos"; transacao: PagamentoTransaction; descricao: string }
  | { modulo: "Transferencias"; transacao: TransferenciaTransaction; descricao: string }

// ----------------------------------------------------------------------------
// Utilitários
// ----------------------------------------------------------------------------

/** Minúsculas, sem acentos e sem espaços à volta — para comparar nomes. */
export function normalizar(texto: string): string {
  return (texto ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
}

/** Data de hoje no formato usado nos registos (pt-BR). */
export function dataHoje(): string {
  return new Date().toLocaleDateString("pt-BR")
}

let sequenciaId = 0
export function novoId(prefixo: string): string {
  sequenciaId += 1
  return `${prefixo}${Date.now()}-${sequenciaId}`
}

/** Converte "dd/mm/aaaa" ou "aaaa-mm-dd" num objeto Date. */
export function parseDataRegisto(data: string | undefined): Date {
  if (data) {
    const ptBr = data.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (ptBr) {
      return new Date(Number(ptBr[3]), Number(ptBr[2]) - 1, Number(ptBr[1]))
    }
    const iso = data.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
    if (iso) {
      return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    }
  }
  return new Date()
}

/** Diferença em dias (apenas datas, sem horas) entre a data do registo e a data da meta. */
export function diferencaEmDias(dataRegisto: Date, dataMeta: Date): number {
  const umDia = 24 * 60 * 60 * 1000
  const d1 = Date.UTC(dataRegisto.getFullYear(), dataRegisto.getMonth(), dataRegisto.getDate())
  const d2 = Date.UTC(dataMeta.getFullYear(), dataMeta.getMonth(), dataMeta.getDate())
  return Math.round((d1 - d2) / umDia)
}

/** Indica se o método de pagamento envolve transferência bancária / Multicaixa / banco digital. */
export function metodoEnvolveTransferencia(metodo: string | undefined): boolean {
  const m = normalizar(metodo ?? "")
  return (
    m === "digital" ||
    m.includes("transfer") ||
    m.includes("multicaixa") ||
    m.includes("banco")
  )
}

/** Indica se o nome indica uma transferência interna (ex.: "Conta Empresa → Conta Pessoal"). */
export function indicaTransferenciaInterna(nome: string): boolean {
  const n = normalizar(nome)
  return n.includes("transferencia") || n.includes("→") || /conta\s+.+\s+conta/.test(n)
}

// ----------------------------------------------------------------------------
// Correspondências com registos existentes
// ----------------------------------------------------------------------------

function produtoExiste(nome: string, estado: EstadoModulos): EstoqueItem | undefined {
  return estado.estoqueItems.find((i) => normalizar(i.nome) === normalizar(nome))
}

function clienteExiste(nome: string, estado: EstadoModulos): ClienteItem | undefined {
  if (!nome || !nome.trim()) return undefined
  return estado.clienteItems.find((i) => normalizar(i.nome) === normalizar(nome))
}

function fornecedorExiste(nome: string, estado: EstadoModulos): FornecedorItem | undefined {
  if (!nome || !nome.trim()) return undefined
  return estado.fornecedorItems.find((i) => normalizar(i.nome) === normalizar(nome))
}

// ----------------------------------------------------------------------------
// REGRAS DE INTEGRAÇÃO ENTRE MÓDULOS
// ----------------------------------------------------------------------------

/** MÓDULO CAIXA — regras 1 a 6 */
export function regrasCaixa(t: CaixaTransaction, estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const data = t.data || dataHoje()

  // REGRA 1 — Integração com o Módulo Estoque (Receita + produto existente no Estoque)
  if (t.tipo === "Receita" && produtoExiste(t.nome, estado)) {
    derivados.push({
      modulo: "Estoque",
      descricao: `Estoque: registada saída de stock de "${t.nome}"`,
      transacao: {
        id: novoId("EST"),
        data,
        tipo: "SaidaStock",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        categoria: "Estoque",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 2 — Integração com o Módulo Clientes (Receita + Entidade Devedora = cliente existente → Pagamento)
  if (t.tipo === "Receita" && clienteExiste(t.entidadeDevedora, estado)) {
    derivados.push({
      modulo: "Clientes",
      descricao: `Clientes: registado pagamento do cliente "${t.entidadeDevedora}"`,
      transacao: {
        id: novoId("CLI"),
        data,
        tipo: "Pagamento",
        nome: t.entidadeDevedora,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Clientes",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 3 — Integração com o Módulo Clientes (Despesa + categoria venda a prazo + cliente na Entidade Devedora)
  const categoriaVendaAPrazo = normalizar(t.categoria ?? "").includes("venda a prazo")
  if (t.tipo === "Despesa" && categoriaVendaAPrazo && t.entidadeDevedora.trim() !== "") {
    derivados.push({
      modulo: "Clientes",
      descricao: `Clientes: registada venda a prazo (Devedor) para "${t.entidadeDevedora}"`,
      transacao: {
        id: novoId("CLI"),
        data,
        tipo: "Venda",
        nome: t.entidadeDevedora,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Devedor",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Clientes",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 4 — Integração com o Módulo Fornecedores (Despesa + Entidade Devedora = fornecedor existente → Pagamento)
  if (t.tipo === "Despesa" && fornecedorExiste(t.entidadeDevedora, estado)) {
    derivados.push({
      modulo: "Fornecedores",
      descricao: `Fornecedores: registado pagamento a "${t.nome}"`,
      transacao: {
        id: novoId("FOR"),
        data,
        tipo: "Pagamento",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Fornecedores",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 5 — Integração com o Módulo Pagamentos (Despesa + Status = Pago)
  if (t.tipo === "Despesa" && t.statusPagamento === "Pago") {
    derivados.push({
      modulo: "Pagamentos",
      descricao: `Pagamentos: registado pagamento de "${t.nome}"`,
      transacao: {
        id: novoId("PAG"),
        data,
        tipo: t.nome,
        nome: t.entidadeDevedora,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Pagamentos",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 6 — Integração com o Módulo Transferências (Despesa + Nome indica transferência interna)
  if (t.tipo === "Despesa" && indicaTransferenciaInterna(t.nome)) {
    derivados.push({
      modulo: "Transferencias",
      descricao: `Transferências: registada transferência interna "${t.nome}"`,
      transacao: {
        id: novoId("TRF"),
        data,
        tipo: t.nome,
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Feita",
        entidadeDevedora: t.entidadeDevedora,
        operacaoBancaria: t.nome,
        categoria: "Transferências",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

/** MÓDULO ESTOQUE — regras 1 a 3 */
export function regrasEstoque(t: EstoqueTransaction, estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const data = t.data || dataHoje()

  // REGRA 1 — Integração com o Módulo Fornecedores (EntradaStock + compra registada com fornecedor)
  if (t.tipo === "EntradaStock") {
    const compra = estado.fornecedorTransactions.find(
      (c) => c.tipo === "Compra" && normalizar(c.nome) === normalizar(t.nome),
    )
    const fornecedor = fornecedorExiste(t.nome, estado)
    if (compra || fornecedor) {
      derivados.push({
        modulo: "Fornecedores",
        descricao: `Fornecedores: registada compra de "${t.nome}"`,
        transacao: {
          id: novoId("FOR"),
          data,
          tipo: "Compra",
          nome: t.nome,
          quantidade: t.quantidade,
          valorTotal: t.valorTotal,
          metodoPagamento: compra?.metodoPagamento ?? t.metodoPagamento ?? "Dinheiro",
          statusPagamento: compra?.statusPagamento ?? "Não Pago",
          entidadeDevedora: compra?.entidadeDevedora ?? fornecedor?.nome ?? "Empresa",
          categoria: "Fornecedores",
          anexo: t.anexo,
        },
      })
    }
  }

  // REGRA 2 — Integração com o Módulo Caixa (SaidaStock → Receita)
  if (t.tipo === "SaidaStock") {
    derivados.push({
      modulo: "Caixa",
      descricao: `Caixa: registada receita da saída de stock de "${t.nome}"`,
      transacao: {
        id: novoId("CAI"),
        data,
        tipo: "Receita",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento ?? "Dinheiro",
        statusPagamento: "Pago",
        entidadeDevedora: t.cliente ?? "",
        categoria: "Caixa",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 3 — Integração com o Módulo Clientes (Saída associada a cliente com venda a prazo)
  if (t.tipo === "SaidaStock" && (t.cliente ?? "").trim() !== "" && t.vendaAPrazo) {
    derivados.push({
      modulo: "Clientes",
      descricao: `Clientes: registada venda a prazo (Devedor) para "${t.cliente}"`,
      transacao: {
        id: novoId("CLI"),
        data,
        tipo: "Venda",
        nome: t.cliente as string,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento ?? "Dinheiro",
        statusPagamento: "Devedor",
        entidadeDevedora: t.cliente as string,
        categoria: "Clientes",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

/** MÓDULO CLIENTES — regras 1 a 3 */
export function regrasClientes(t: ClienteTransaction, estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const data = t.data || dataHoje()

  // REGRA 1 — Integração com o Módulo Caixa (Pagamento → Receita)
  if (t.tipo === "Pagamento") {
    derivados.push({
      modulo: "Caixa",
      descricao: `Caixa: registada receita do pagamento de "${t.nome}"`,
      transacao: {
        id: novoId("CAI"),
        data,
        tipo: "Receita",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.nome,
        categoria: "Caixa",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 2 — Integração com o Módulo Caixa (Venda a prazo + Devedor → Despesa)
  if (t.tipo === "Venda" && t.statusPagamento === "Devedor") {
    derivados.push({
      modulo: "Caixa",
      descricao: `Caixa: registado crédito a receber de "${t.nome}"`,
      transacao: {
        id: novoId("CAI"),
        data,
        tipo: "Despesa",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Devedor",
        entidadeDevedora: t.nome,
        categoria: "Caixa",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 3 — Integração com o Módulo Estoque (venda de produto associada ao cliente)
  if (t.tipo === "Venda" && produtoExiste(t.nome, estado)) {
    derivados.push({
      modulo: "Estoque",
      descricao: `Estoque: registada saída de stock de "${t.nome}"`,
      transacao: {
        id: novoId("EST"),
        data,
        tipo: "SaidaStock",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        categoria: "Estoque",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

/** MÓDULO FORNECEDORES — regras 1 a 4 */
export function regrasFornecedores(t: FornecedorTransaction, estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const data = t.data || dataHoje()

  // REGRA 1 — Integração com o Módulo Estoque (Compra → EntradaStock)
  if (t.tipo === "Compra") {
    derivados.push({
      modulo: "Estoque",
      descricao: `Estoque: registada entrada de stock de "${t.nome}"`,
      transacao: {
        id: novoId("EST"),
        data,
        tipo: "EntradaStock",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        categoria: "Estoque",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 2 — Integração com o Módulo Caixa (Pagamento → Despesa)
  if (t.tipo === "Pagamento") {
    derivados.push({
      modulo: "Caixa",
      descricao: `Caixa: registada despesa do pagamento a "${t.nome}"`,
      transacao: {
        id: novoId("CAI"),
        data,
        tipo: "Despesa",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Fornecedores",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 3 — Integração com o Módulo Pagamentos (Status = Pago, em Compra ou Pagamento)
  if (t.statusPagamento === "Pago") {
    derivados.push({
      modulo: "Pagamentos",
      descricao: `Pagamentos: registada saída financeira para "${t.nome}"`,
      transacao: {
        id: novoId("PAG"),
        data,
        tipo: "Fornecedor",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Pagamentos",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 4 — Integração com o Módulo Transferências (pagamento via transferência bancária)
  if (metodoEnvolveTransferencia(t.metodoPagamento)) {
    derivados.push({
      modulo: "Transferencias",
      descricao: `Transferências: registado pagamento ao fornecedor "${t.nome}"`,
      transacao: {
        id: novoId("TRF"),
        data,
        tipo: "Pagamento ao Fornecedor",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Feita",
        entidadeDevedora: t.entidadeDevedora,
        operacaoBancaria: `Caixa → ${t.nome}`,
        categoria: "Transferências",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

/** MÓDULO PAGAMENTOS — regras 1 a 3 */
export function regrasPagamentos(t: PagamentoTransaction, _estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const data = t.data || dataHoje()
  const descricaoPagamento = t.descricao || t.nome

  // REGRA 1 — Integração com o Módulo Caixa (novo pagamento → Despesa)
  derivados.push({
    modulo: "Caixa",
    descricao: `Caixa: registada despesa do pagamento "${descricaoPagamento}"`,
    transacao: {
      id: novoId("CAI"),
      data,
      tipo: "Despesa",
      nome: descricaoPagamento,
      quantidade: t.quantidade,
      valorTotal: t.valorTotal,
      metodoPagamento: t.metodoPagamento,
      statusPagamento: "Pago",
      entidadeDevedora: t.entidadeDevedora,
      categoria: "Pagamentos",
      anexo: t.anexo,
    },
  })

  // REGRA 2 — Integração com o Módulo Fornecedores (Categoria = Fornecedor)
  if (normalizar(t.tipo) === "fornecedor") {
    derivados.push({
      modulo: "Fornecedores",
      descricao: `Fornecedores: registado pagamento a "${t.nome}"`,
      transacao: {
        id: novoId("FOR"),
        data,
        tipo: "Pagamento",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Fornecedores",
        anexo: t.anexo,
      },
    })
  }

  // REGRA 3 — Integração com o Módulo Transferências (pagamento via transferência)
  if (metodoEnvolveTransferencia(t.metodoPagamento)) {
    derivados.push({
      modulo: "Transferencias",
      descricao: `Transferências: registada operação bancária "${descricaoPagamento}"`,
      transacao: {
        id: novoId("TRF"),
        data,
        tipo: "Operação Bancária",
        nome: t.nome,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Feita",
        entidadeDevedora: t.entidadeDevedora,
        operacaoBancaria: `Pagamento ${descricaoPagamento}`,
        categoria: "Transferências",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

/** MÓDULO TRANSFERÊNCIAS — regras 1 e 2 (a regra 3 é tratada na atualização de metas) */
export function regrasTransferencias(t: TransferenciaTransaction, estado: EstadoModulos): RegistoDerivado[] {
  const derivados: RegistoDerivado[] = []
  const dataRegisto = t.dataTransferencia || t.data || dataHoje()
  const contaDestino = t.contaDestino || t.nome
  const contaOrigem = t.contaOrigem || t.entidadeDevedora

  // REGRA 1 — Integração com o Módulo Caixa (duas movimentações: saída e entrada)
  derivados.push({
    modulo: "Caixa",
    descricao: `Caixa: registada saída para "${contaDestino}"`,
    transacao: {
      id: novoId("CAI"),
      data: dataRegisto,
      tipo: "Despesa",
      nome: `Transferência para ${contaDestino}`,
      quantidade: 1,
      valorTotal: t.valorTotal,
      metodoPagamento: "Transferência Interna",
      statusPagamento: "Efetuada",
      entidadeDevedora: t.entidadeDevedora,
      categoria: "Transferências",
      anexo: t.anexo,
    },
  })
  derivados.push({
    modulo: "Caixa",
    descricao: `Caixa: registada entrada de "${contaOrigem}"`,
    transacao: {
      id: novoId("CAI"),
      data: dataRegisto,
      tipo: "Receita",
      nome: `Transferência recebida de ${contaOrigem}`,
      quantidade: 1,
      valorTotal: t.valorTotal,
      metodoPagamento: "Transferência Interna",
      statusPagamento: "Recebida",
      entidadeDevedora: t.entidadeDevedora,
      categoria: "Transferências",
      anexo: t.anexo,
    },
  })

  // REGRA 2 — Integração com o Módulo Pagamentos (transferência com objetivo de pagamento)
  const temObjetivoPagamento =
    (t.motivo ?? "").trim() !== "" || fornecedorExiste(t.entidadeDevedora, estado) !== undefined
  if (temObjetivoPagamento) {
    derivados.push({
      modulo: "Pagamentos",
      descricao: `Pagamentos: registado pagamento via transferência para "${t.nome}"`,
      transacao: {
        id: novoId("PAG"),
        data: dataRegisto,
        tipo: "Transferência",
        nome: t.nome,
        descricao: `Pagamento via transferência – ${t.motivo || t.tipo}`,
        quantidade: t.quantidade,
        valorTotal: t.valorTotal,
        metodoPagamento: t.metodoPagamento,
        statusPagamento: "Pago",
        entidadeDevedora: t.entidadeDevedora,
        categoria: "Pagamentos",
        anexo: t.anexo,
      },
    })
  }

  return derivados
}

// ----------------------------------------------------------------------------
// VERIFICAÇÃO E ATUALIZAÇÃO DE METAS
// ----------------------------------------------------------------------------

/** Tipos de meta que um registo pode atualizar, consoante o módulo (2.º critério do algoritmo). */
export function tiposDeMetaDoRegisto(modulo: ModuloRegisto, transacao: unknown): string[] {
  const t = transacao as {
    tipo?: string
    statusPagamento?: string
    metodoPagamento?: string
  }
  const tipos: string[] = []
  if (t.tipo) tipos.push(t.tipo)
  switch (modulo) {
    case "Caixa":
      tipos.push("Saldo Total")
      break
    case "Estoque":
      tipos.push("TotalStock")
      break
    case "Clientes":
      if (t.statusPagamento === "Devedor") tipos.push("Devedor")
      if (t.statusPagamento === "Pago") tipos.push("Não Devedor")
      tipos.push("Total")
      break
    case "Fornecedores":
      if (t.statusPagamento === "Pago") tipos.push("Pago")
      if (t.statusPagamento === "Não Pago") tipos.push("Não Pago")
      tipos.push("Total")
      break
    case "Pagamentos": {
      const m = normalizar(t.metodoPagamento ?? "")
      if (m === "dinheiro") tipos.push("Dinheiro")
      else if (m.startsWith("cartao")) tipos.push("Cartão de Crédito")
      else if (m === "digital") tipos.push("Pagamento Digital")
      tipos.push("Total")
      break
    }
    case "Transferencias":
      if (t.statusPagamento === "Pago") tipos.push("Pago")
      if (t.statusPagamento === "Não Pago") tipos.push("Não Pago")
      tipos.push("Total", "Transferências Internas")
      break
  }
  return tipos
}

/** Partes de texto para notificar o utilizador sobre as automações aplicadas. */
export function partesAutomacao(resumo: { integracoes: string[]; metasAtualizadas: string[] }): string[] {
  return [
    ...resumo.integracoes,
    ...(resumo.metasAtualizadas.length > 0 ? [`Metas atualizadas: ${resumo.metasAtualizadas.join(", ")}`] : []),
  ]
}

/** Verifica se a diferença em dias está dentro do período definido na meta. */
export function dentroDoPeriodo(periodo: Meta["periodo"], diferencaDias: number): boolean {
  if (periodo === "Diária") return diferencaDias === 0
  if (periodo === "Semanal") return diferencaDias >= 0 && diferencaDias <= 6
  // Mensal
  return diferencaDias >= 0 && diferencaDias <= 29
}

/**
 * Verifica e atualiza as metas de um módulo sempre que um novo registo é criado.
 * Critérios: meta pertence ao módulo; tipo da meta corresponde ao tipo do registo;
 * diferença em dias entre a data do registo e a data da meta dentro do período
 * (Diária = 0 dias; Semanal = 0 a 6; Mensal = 0 a 29).
 * Se corresponder: incrementa o valor atual com o valor total do registo;
 * o progresso é a percentagem do valor atual em relação ao valor da meta
 * (ou 0 se o valor da meta for zero ou menor, evitando divisão por zero).
 */
export function verificarEAtualizarMetas(
  metas: Meta[],
  modulo: ModuloRegisto,
  transacao: { valorTotal: number; data?: string; dataTransferencia?: string },
): { metas: Meta[]; metasAtualizadas: string[]; idsAtualizados: string[] } {
  const dataRegisto = parseDataRegisto(transacao.dataTransferencia || transacao.data)
  const tiposCorrespondencia = tiposDeMetaDoRegisto(modulo, transacao)
  const metasAtualizadas: string[] = []
  const idsAtualizados: string[] = []

  const novasMetas = metas.map((meta) => {
    // 1.º critério — a meta pertence ao módulo
    if (normalizar(meta.modulo) !== normalizar(modulo)) return meta
    // 2.º critério — o tipo da meta corresponde ao tipo do registo
    const tipoCorresponde = tiposCorrespondencia.some((tc) => normalizar(tc) === normalizar(meta.tipo))
    if (!tipoCorresponde) return meta
    // Diferença em dias entre a data do registo e a data da meta (data de início)
    const diferenca = diferencaEmDias(dataRegisto, new Date(meta.dataInicio))
    if (!dentroDoPeriodo(meta.periodo, diferenca)) return meta

    // Incrementa o valor atual com o valor total do registo
    const valorAtual = (meta.valorAtual ?? 0) + (transacao.valorTotal || 0)
    // Progresso: percentagem do valor atual em relação ao valor da meta
    const progresso = meta.valorMeta > 0 ? (valorAtual / meta.valorMeta) * 100 : 0
    metasAtualizadas.push(meta.titulo)
    idsAtualizados.push(meta.id)

    return {
      ...meta,
      valorAtual,
      // Status da meta atualizado com base no progresso acumulado
      status: (progresso >= 100 ? "Concluida" : meta.status) as Meta["status"],
    }
  })

  return { metas: novasMetas, metasAtualizadas, idsAtualizados }
}

/** Desfaz a contribuição de um registo eliminado nas metas que ele tinha atualizado. */
export function reverterMetas(metas: Meta[], ids: string[], valor: number): Meta[] {
  if (ids.length === 0) return metas
  return metas.map((meta) => {
    if (!ids.includes(meta.id)) return meta
    const valorAtual = Math.max(0, (meta.valorAtual ?? 0) - (valor || 0))
    const progresso = meta.valorMeta > 0 ? (valorAtual / meta.valorMeta) * 100 : 0
    const status = (progresso < 100 && meta.status === "Concluida" ? "Ativa" : meta.status) as Meta["status"]
    return { ...meta, valorAtual, status }
  })
}
