"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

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

interface OrcamentoContextType {
  orcamentos: Orcamento[]
  addOrcamento: (orcamento: Omit<Orcamento, "id">) => void
  updateOrcamento: (id: string, orcamento: Partial<Orcamento>) => void
  deleteOrcamento: (id: string) => void
  getOrcamento: (id: string) => Orcamento | undefined
}

const OrcamentoContext = createContext<OrcamentoContextType | undefined>(undefined)

export function OrcamentoProvider({ children }: { children: ReactNode }) {
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])

  useEffect(() => {
    if (typeof window === "undefined") return
    
    const savedOrcamentos = localStorage.getItem("orcamentos")
    if (savedOrcamentos) {
      try {
        const parsed = JSON.parse(savedOrcamentos) as Array<Record<string, unknown>>
        // Convert date strings back to Date objects with type safety
        const orcamentosWithDates = parsed.map((orc) => ({
          id: String(orc.id),
          cliente: String(orc.cliente),
          telefone: orc.telefone ? String(orc.telefone) : undefined,
          dataCriacao: new Date(String(orc.dataCriacao)),
          validade: new Date(String(orc.validade)),
          total: Number(orc.total),
          status: orc.status as Orcamento["status"],
          itens: Array.isArray(orc.itens) ? orc.itens : [],
          subtotal: Number(orc.subtotal),
          desconto: Number(orc.desconto),
          observacoes: orc.observacoes ? String(orc.observacoes) : undefined,
        }))
        setOrcamentos(orcamentosWithDates)
      } catch (error) {
        console.error("Error loading orcamentos from localStorage:", error)
      }
    } else {
      const defaultOrcamentos: Orcamento[] = [
        {
          id: "ORC001",
          cliente: "João Silva",
          dataCriacao: new Date("2024-07-10"),
          validade: new Date("2024-07-20"),
          total: 7000,
          status: "enviado",
          itens: [{ id: "I001", nome: "Funge com Galinha Rija", quantidade: 2, preco: 3500, total: 7000 }],
          subtotal: 7000,
          desconto: 0,
          observacoes: "Orçamento para almoço de negócios.",
        },
        {
          id: "ORC002",
          cliente: "Maria Santos",
          dataCriacao: new Date("2024-07-12"),
          validade: new Date("2024-07-20"),
          total: 1200000,
          status: "aprovado",
          itens: [{ id: "I003", nome: "iPhone 15 Pro", quantidade: 1, preco: 1200000, total: 1200000 }],
          subtotal: 1200000,
          desconto: 0,
          observacoes: "Proposta para compra de novo smartphone.",
        },
      ]
      setOrcamentos(defaultOrcamentos)
    }
  }, [])

  useEffect(() => {
    if (orcamentos.length > 0) {
      localStorage.setItem("orcamentos", JSON.stringify(orcamentos))
    }
  }, [orcamentos])

  const addOrcamento = (orcamentoData: Omit<Orcamento, "id">) => {
    const newOrcamento: Orcamento = {
      ...orcamentoData,
      id: `ORC${Date.now()}`, // Generate unique ID
    }
    setOrcamentos((prev) => [newOrcamento, ...prev])
  }

  const updateOrcamento = (id: string, updates: Partial<Orcamento>) => {
    setOrcamentos((prev) => prev.map((orc) => (orc.id === id ? { ...orc, ...updates } : orc)))
  }

  const deleteOrcamento = (id: string) => {
    setOrcamentos((prev) => prev.filter((orc) => orc.id !== id))
  }

  const getOrcamento = (id: string) => {
    return orcamentos.find((orc) => orc.id === id)
  }

  return (
    <OrcamentoContext.Provider
      value={{
        orcamentos,
        addOrcamento,
        updateOrcamento,
        deleteOrcamento,
        getOrcamento,
      }}
    >
      {children}
    </OrcamentoContext.Provider>
  )
}

export function useOrcamento() {
  const context = useContext(OrcamentoContext)
  if (context === undefined) {
    throw new Error("useOrcamento must be used within an OrcamentoProvider")
  }
  return context
}
