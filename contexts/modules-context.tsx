"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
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
} from "@/lib/types"
import { metasIniciais } from "@/lib/metas-iniciais"
import {
  dataHoje,
  novoId,
  regrasCaixa,
  regrasClientes,
  regrasEstoque,
  regrasFornecedores,
  regrasPagamentos,
  regrasTransferencias,
  verificarEAtualizarMetas,
  reverterMetas,
  type EstadoModulos,
  type ModuloRegisto,
  type RegistoDerivado,
} from "@/lib/automation"

const STORAGE_KEY = "organizebiz-modulos-v1"

/** Resumo devolvido ao registar uma transação (para feedback ao utilizador). */
export interface ResumoRegisto {
  integracoes: string[]
  metasAtualizadas: string[]
}

/** Módulos que suportam cadastro de itens (base das integrações automáticas). */
export type ModuloItem = "Caixa" | "Estoque" | "Clientes" | "Fornecedores"

interface ModulesState {
  caixaItems: CaixaItem[]
  estoqueItems: EstoqueItem[]
  clienteItems: ClienteItem[]
  fornecedorItems: FornecedorItem[]
  caixaTransactions: CaixaTransaction[]
  estoqueTransactions: EstoqueTransaction[]
  clienteTransactions: ClienteTransaction[]
  fornecedorTransactions: FornecedorTransaction[]
  pagamentoTransactions: PagamentoTransaction[]
  transferenciaTransactions: TransferenciaTransaction[]
  metas: Meta[]
}

interface ModulesContextType extends ModulesState {
  // Cadastro de itens (base das correspondências das regras de integração)
  addCaixaItem: (data: Omit<CaixaItem, "id">) => void
  addEstoqueItem: (data: Omit<EstoqueItem, "id">) => void
  addClienteItem: (data: Omit<ClienteItem, "id">) => void
  addFornecedorItem: (data: Omit<FornecedorItem, "id">) => void
  // Metas
  addMeta: (meta: Meta) => void
  updateMeta: (id: string, dados: Partial<Meta>) => void
  deleteMeta: (id: string) => void
  // Registro de transações — aplicam as regras de integração e atualizam metas
  registarCaixaTransacao: (data: Omit<CaixaTransaction, "id" | "data">) => ResumoRegisto
  registarEstoqueTransacao: (data: Omit<EstoqueTransaction, "id" | "data">) => ResumoRegisto
  registarClienteTransacao: (data: Omit<ClienteTransaction, "id" | "data">) => ResumoRegisto
  registarFornecedorTransacao: (data: Omit<FornecedorTransaction, "id" | "data">) => ResumoRegisto
  registarPagamentoTransacao: (data: Omit<PagamentoTransaction, "id" | "data">) => ResumoRegisto
  registarTransferenciaTransacao: (data: Omit<TransferenciaTransaction, "id" | "data">) => ResumoRegisto
  // Eliminação de registos (transações e itens cadastrados)
  eliminarTransacao: (modulo: ModuloRegisto, id: string) => void
  eliminarItem: (modulo: ModuloItem, id: string) => void
}

const estadoInicial: ModulesState = {
  caixaItems: [],
  estoqueItems: [],
  clienteItems: [],
  fornecedorItems: [],
  caixaTransactions: [],
  estoqueTransactions: [],
  clienteTransactions: [],
  fornecedorTransactions: [],
  pagamentoTransactions: [],
  transferenciaTransactions: [],
  metas: metasIniciais,
}

const ModulesContext = createContext<ModulesContextType | undefined>(undefined)

/** Reconstrói as datas das metas vindas do localStorage (JSON guarda-as como strings). */
function reviverMeta(m: Meta): Meta {
  return {
    ...m,
    dataInicio: new Date(m.dataInicio),
    dataFim: new Date(m.dataFim),
  }
}

type ChaveTransacoes =
  | "caixaTransactions"
  | "estoqueTransactions"
  | "clienteTransactions"
  | "fornecedorTransactions"
  | "pagamentoTransactions"
  | "transferenciaTransactions"

const CHAVE_TRANSACOES: Record<ModuloRegisto, ChaveTransacoes> = {
  Caixa: "caixaTransactions",
  Estoque: "estoqueTransactions",
  Clientes: "clienteTransactions",
  Fornecedores: "fornecedorTransactions",
  Pagamentos: "pagamentoTransactions",
  Transferencias: "transferenciaTransactions",
}

interface RegistoGuardado {
  id: string
  origemId?: string
  metasIds?: string[]
  valorTotal: number
}

/**
 * Elimina um registo e a sua família (registo de origem + registos gerados automaticamente),
 * revertendo a contribuição de cada um nas metas que atualizou.
 */
function eliminarComFamilia(prev: ModulesState, modulo: ModuloRegisto, id: string): ModulesState {
  const modulos = Object.keys(CHAVE_TRANSACOES) as ModuloRegisto[]
  const todos = modulos.flatMap((m) =>
    (prev[CHAVE_TRANSACOES[m]] as RegistoGuardado[]).map((t) => ({ modulo: m, t })),
  )
  const alvo = todos.find((r) => r.t.id === id && r.modulo === modulo) ?? todos.find((r) => r.t.id === id)
  if (!alvo) return prev

  const raiz = alvo.t.origemId ?? alvo.t.id
  const familia = new Set<string>([raiz])
  for (const r of todos) {
    if (r.t.origemId === raiz) familia.add(r.t.id)
  }

  let metas = prev.metas
  for (const r of todos) {
    if (familia.has(r.t.id)) metas = reverterMetas(metas, r.t.metasIds ?? [], r.t.valorTotal ?? 0)
  }

  const novo: ModulesState = { ...prev, metas }
  for (const m of modulos) {
    const chave = CHAVE_TRANSACOES[m]
    ;(novo as unknown as Record<string, unknown>)[chave] = (prev[chave] as RegistoGuardado[]).filter(
      (t) => !familia.has(t.id),
    )
  }
  return novo
}

/** Acrescenta um registo ao array do módulo respetivo. */
function adicionarRegistos(
  prev: ModulesState,
  modulo: ModuloRegisto,
  transacao: unknown,
  derivados: RegistoDerivado[],
  metas: Meta[],
): ModulesState {
  const novo: ModulesState = { ...prev, metas }
  const juntar = (m: ModuloRegisto, t: unknown) => {
    switch (m) {
      case "Caixa":
        novo.caixaTransactions = [...novo.caixaTransactions, t as CaixaTransaction]
        break
      case "Estoque":
        novo.estoqueTransactions = [...novo.estoqueTransactions, t as EstoqueTransaction]
        break
      case "Clientes":
        novo.clienteTransactions = [...novo.clienteTransactions, t as ClienteTransaction]
        break
      case "Fornecedores":
        novo.fornecedorTransactions = [...novo.fornecedorTransactions, t as FornecedorTransaction]
        break
      case "Pagamentos":
        novo.pagamentoTransactions = [...novo.pagamentoTransactions, t as PagamentoTransaction]
        break
      case "Transferencias":
        novo.transferenciaTransactions = [...novo.transferenciaTransactions, t as TransferenciaTransaction]
        break
    }
  }
  juntar(modulo, transacao)
  for (const d of derivados) {
    juntar(d.modulo, d.transacao)
  }
  return novo
}

export function ModulesProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<ModulesState>(estadoInicial)
  const [carregado, setCarregado] = useState(false)

  // Carregar dados guardados (localStorage) depois da montagem
  useEffect(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY)
      if (guardado) {
        const dados = JSON.parse(guardado) as Partial<ModulesState>
        setEstado({
          ...estadoInicial,
          ...dados,
          metas: Array.isArray(dados.metas) ? dados.metas.map(reviverMeta) : metasIniciais,
        })
      }
    } catch (error) {
      console.error("Erro ao carregar os módulos do localStorage:", error)
    }
    setCarregado(true)
  }, [])

  // Guardar sempre que os dados mudarem (só depois de carregar, para não apagar dados)
  useEffect(() => {
    if (!carregado) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado))
    } catch (error) {
      console.error("Erro ao guardar os módulos no localStorage:", error)
    }
  }, [estado, carregado])

  // ------------------------------------------------------------------
  // Registro de transações com automação (integrações + metas)
  // ------------------------------------------------------------------
  function registar(modulo: ModuloRegisto, transacao: { valorTotal: number; data?: string }): ResumoRegisto {
    const estadoAtual: EstadoModulos = {
      caixaItems: estado.caixaItems,
      estoqueItems: estado.estoqueItems,
      clienteItems: estado.clienteItems,
      fornecedorItems: estado.fornecedorItems,
      fornecedorTransactions: estado.fornecedorTransactions,
    }

    // 1) Aplicar regras de integração do módulo de origem
    let derivados: RegistoDerivado[] = []
    switch (modulo) {
      case "Caixa":
        derivados = regrasCaixa(transacao as CaixaTransaction, estadoAtual)
        break
      case "Estoque":
        derivados = regrasEstoque(transacao as EstoqueTransaction, estadoAtual)
        break
      case "Clientes":
        derivados = regrasClientes(transacao as ClienteTransaction, estadoAtual)
        break
      case "Fornecedores":
        derivados = regrasFornecedores(transacao as FornecedorTransaction, estadoAtual)
        break
      case "Pagamentos":
        derivados = regrasPagamentos(transacao as PagamentoTransaction, estadoAtual)
        break
      case "Transferencias":
        derivados = regrasTransferencias(transacao as TransferenciaTransaction, estadoAtual)
        break
    }

    // 2) Verificar e atualizar metas — para o registo original e para cada registo derivado
    let metas = estado.metas
    const metasAtualizadas: string[] = []
    const aplicarMetas = (m: ModuloRegisto, t: { valorTotal: number; data?: string }): string[] => {
      const resultado = verificarEAtualizarMetas(metas, m, t)
      metas = resultado.metas
      metasAtualizadas.push(...resultado.metasAtualizadas)
      return resultado.idsAtualizados
    }
    const idsOrigem = aplicarMetas(modulo, transacao)
    const idOrigem = (transacao as unknown as { id: string }).id
    const derivadosLigados = derivados.map((d) => {
      const t = d.transacao as { valorTotal: number; data?: string; dataTransferencia?: string }
      const idsDerivado = aplicarMetas(d.modulo, { valorTotal: t.valorTotal, data: t.dataTransferencia || t.data })
      return {
        ...d,
        transacao: { ...(d.transacao as object), origemId: idOrigem, metasIds: idsDerivado },
      } as RegistoDerivado
    })
    const transacaoLigada = { ...(transacao as object), metasIds: idsOrigem }

    // 3) Guardar o registo original + derivados (ligados à origem) + metas atualizadas
    setEstado((prev) => adicionarRegistos(prev, modulo, transacaoLigada, derivadosLigados, metas))

    return {
      integracoes: derivados.map((d) => d.descricao),
      metasAtualizadas: Array.from(new Set(metasAtualizadas)),
    }
  }

  const valor: ModulesContextType = {
    ...estado,

    addCaixaItem: (data) =>
      setEstado((prev) => ({ ...prev, caixaItems: [...prev.caixaItems, { ...data, id: novoId("CIT") }] })),
    addEstoqueItem: (data) =>
      setEstado((prev) => ({ ...prev, estoqueItems: [...prev.estoqueItems, { ...data, id: novoId("EIT") }] })),
    addClienteItem: (data) =>
      setEstado((prev) => ({ ...prev, clienteItems: [...prev.clienteItems, { ...data, id: novoId("CLIT") }] })),
    addFornecedorItem: (data) =>
      setEstado((prev) => ({ ...prev, fornecedorItems: [...prev.fornecedorItems, { ...data, id: novoId("FIT") }] })),

    addMeta: (meta) => setEstado((prev) => ({ ...prev, metas: [...prev.metas, meta] })),
    updateMeta: (id, dados) =>
      setEstado((prev) => ({
        ...prev,
        metas: prev.metas.map((m) => (m.id === id ? { ...m, ...dados } : m)),
      })),
    deleteMeta: (id) =>
      setEstado((prev) => ({ ...prev, metas: prev.metas.filter((m) => m.id !== id) })),

    registarCaixaTransacao: (data) =>
      registar("Caixa", { ...data, id: novoId("CAI"), data: dataHoje(), categoria: data.categoria || "Caixa" } as CaixaTransaction),
    registarEstoqueTransacao: (data) =>
      registar("Estoque", { ...data, id: novoId("EST"), data: dataHoje(), categoria: data.categoria || "Estoque" } as EstoqueTransaction),
    registarClienteTransacao: (data) =>
      registar("Clientes", { ...data, id: novoId("CLI"), data: dataHoje(), categoria: data.categoria || "Clientes" } as ClienteTransaction),
    registarFornecedorTransacao: (data) =>
      registar("Fornecedores", { ...data, id: novoId("FOR"), data: dataHoje(), categoria: data.categoria || "Fornecedores" } as FornecedorTransaction),
    registarPagamentoTransacao: (data) =>
      registar("Pagamentos", { ...data, id: novoId("PAG"), data: dataHoje(), categoria: data.categoria || "Pagamentos" } as PagamentoTransaction),
    registarTransferenciaTransacao: (data) =>
      registar("Transferencias", {
        ...data,
        id: novoId("TRF"),
        data: dataHoje(),
        categoria: data.categoria || "Transferências",
      } as TransferenciaTransaction),

    eliminarTransacao: (modulo, id) => setEstado((prev) => eliminarComFamilia(prev, modulo, id)),

    eliminarItem: (modulo, id) =>
      setEstado((prev) => {
        switch (modulo) {
          case "Caixa":
            return { ...prev, caixaItems: prev.caixaItems.filter((i) => i.id !== id) }
          case "Estoque":
            return { ...prev, estoqueItems: prev.estoqueItems.filter((i) => i.id !== id) }
          case "Clientes":
            return { ...prev, clienteItems: prev.clienteItems.filter((i) => i.id !== id) }
          case "Fornecedores":
            return { ...prev, fornecedorItems: prev.fornecedorItems.filter((i) => i.id !== id) }
          default:
            return prev
        }
      }),
  }

  return <ModulesContext.Provider value={valor}>{children}</ModulesContext.Provider>
}

export function useModules() {
  const contexto = useContext(ModulesContext)
  if (!contexto) {
    throw new Error("useModules tem de ser usado dentro de <ModulesProvider>")
  }
  return contexto
}
