"use client"

import type React from "react"
import { useState, useEffect, useMemo, useRef } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, TrendingUp, Target, Hash, CreditCard, CheckCircle, User, FileText, Search } from "lucide-react"
import type { CaixaTransaction } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"

interface CaixaTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<CaixaTransaction, "id" | "data">) => void
}

interface CaixaItem {
  id: string
  nome: string
  preco_unitario: number
}

interface Cliente {
  id: string
  nome: string
}

interface Fornecedor {
  id: string
  nome: string
}

interface EntidadeDevedora {
  nome: string
  tipo: "cliente" | "fornecedor" | "transacao"
  frequencia: number
}

export function CaixaTransactionDialog({ open, onOpenChange, onSubmit }: CaixaTransactionDialogProps) {
  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    precoUnitario: "",
    quantidade: "1",
    valorTotal: "",
    metodoPagamento: "",
    statusPagamento: "",
    entidadeDevedora: "",
    anexo: "",
  })

  const [caixaItems, setCaixaItems] = useState<CaixaItem[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([])
  const [entidadesDevedoras, setEntidadesDevedoras] = useState<EntidadeDevedora[]>([])
  const [nomeSearch, setNomeSearch] = useState("")
  const [entidadeSearch, setEntidadeSearch] = useState("")
  const [showNomeSuggestions, setShowNomeSuggestions] = useState(false)
  const [showEntidadeSuggestions, setShowEntidadeSuggestions] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{
    tipo?: string
    nome?: string
    quantidade?: string
    valorTotal?: string
    metodoPagamento?: string
    statusPagamento?: string
  }>({})
  const { toast } = useToast()

  const fetchData = async () => {
    setIsLoadingData(true)
    try {
      const supabase = createClient()

      // Buscar itens do caixa
      const { data: itemsData } = await supabase.from("caixa_items").select("id, nome, preco_unitario").order("nome")

      // Buscar clientes
      const { data: clientesData } = await supabase.from("clientes").select("id, nome").order("nome")

      // Buscar fornecedores
      const { data: fornecedoresData } = await supabase.from("fornecedores").select("id, nome").order("nome")

      // Buscar entidades devedoras das transações (com frequência)
      const { data: transacoesData } = await supabase
        .from("caixa_transactions")
        .select("entidade_devedora")
        .not("entidade_devedora", "is", null)
        .not("entidade_devedora", "eq", "")

      setCaixaItems(itemsData || [])
      setClientes(clientesData || [])
      setFornecedores(fornecedoresData || [])

      // Calcular frequência das entidades devedoras
      const entidadeFrequency: { [key: string]: number } = {}
      transacoesData?.forEach((t) => {
        if (t.entidade_devedora) {
          entidadeFrequency[t.entidade_devedora] = (entidadeFrequency[t.entidade_devedora] || 0) + 1
        }
      })

      const entidadesList: EntidadeDevedora[] = [
        ...(clientesData?.map((c) => ({
          nome: c.nome,
          tipo: "cliente" as const,
          frequencia: entidadeFrequency[c.nome] || 0,
        })) || []),
        ...(fornecedoresData?.map((f) => ({
          nome: f.nome,
          tipo: "fornecedor" as const,
          frequencia: entidadeFrequency[f.nome] || 0,
        })) || []),
        ...Object.entries(entidadeFrequency).map(([nome, freq]) => ({
          nome,
          tipo: "transacao" as const,
          frequencia: freq,
        })),
      ]

      // Remover duplicatas e ordenar por frequência
      const uniqueEntidades = entidadesList.reduce((acc, curr) => {
        const existing = acc.find((e) => e.nome === curr.nome)
        if (!existing) {
          acc.push(curr)
        } else if (curr.frequencia > existing.frequencia) {
          existing.frequencia = curr.frequencia
          existing.tipo = curr.tipo
        }
        return acc
      }, [] as EntidadeDevedora[])

      setEntidadesDevedoras(uniqueEntidades.sort((a, b) => b.frequencia - a.frequencia))
    } catch (error) {
      console.error("Erro ao buscar dados:", error)
    } finally {
      setIsLoadingData(false)
    }
  }

  const filteredCaixaItems = useMemo(() => {
    if (!nomeSearch) return caixaItems.slice(0, 10)
    return caixaItems.filter((item) => item.nome.toLowerCase().includes(nomeSearch.toLowerCase())).slice(0, 10)
  }, [caixaItems, nomeSearch])

  const filteredEntidades = useMemo(() => {
    if (!entidadeSearch) return entidadesDevedoras.slice(0, 10)
    return entidadesDevedoras
      .filter((entidade) => entidade.nome.toLowerCase().includes(entidadeSearch.toLowerCase()))
      .slice(0, 10)
  }, [entidadesDevedoras, entidadeSearch])

  useEffect(() => {
    const preco = Number.parseFloat(formData.precoUnitario) || 0
    const quantidade = Number.parseInt(formData.quantidade) || 0
    const total = preco * quantidade

    if (total > 0) {
      setFormData((prev) => ({ ...prev, valorTotal: total.toFixed(2) }))
    }
  }, [formData.precoUnitario, formData.quantidade])

  useEffect(() => {
    if (open) {
      fetchData()
      // Pré-selecionar valores mais usados
      setFormData((prev) => ({
        ...prev,
        tipo: "Receita", // Valor mais comum
        metodoPagamento: "Dinheiro", // Valor mais comum
        statusPagamento: "Pago", // Valor mais comum
        quantidade: "1",
      }))
    }
  }, [open])

  const nomeDropdownRef = useRef<HTMLDivElement>(null)
  const entidadeDropdownRef = useRef<HTMLDivElement>(null)

  const closeAllDropdowns = () => {
    setShowNomeSuggestions(false)
    setShowEntidadeSuggestions(false)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node

      if (nomeDropdownRef.current && !nomeDropdownRef.current.contains(target)) {
        setShowNomeSuggestions(false)
      }

      if (entidadeDropdownRef.current && !entidadeDropdownRef.current.contains(target)) {
        setShowEntidadeSuggestions(false)
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  const handleSelectCaixaItem = (item: CaixaItem) => {
    setFormData((prev) => ({
      ...prev,
      nome: item.nome,
      precoUnitario: item.preco_unitario.toString(),
    }))
    setNomeSearch(item.nome)
    setShowNomeSuggestions(false)
  }

  const handleSelectEntidade = (entidade: EntidadeDevedora) => {
    setFormData((prev) => ({ ...prev, entidadeDevedora: entidade.nome }))
    setEntidadeSearch(entidade.nome)
    setShowEntidadeSuggestions(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    let hasErrors = false
    const newErrors: {
      tipo?: string
      nome?: string
      quantidade?: string
      valorTotal?: string
      metodoPagamento?: string
      statusPagamento?: string
    } = {}

    if (!formData.tipo) {
      newErrors.tipo = "O tipo é obrigatório."
      hasErrors = true
    }
    if (!formData.nome) {
      newErrors.nome = "O nome é obrigatório."
      hasErrors = true
    }
    if (!formData.quantidade || Number.parseInt(formData.quantidade) <= 0) {
      newErrors.quantidade = "A quantidade deve ser um número positivo."
      hasErrors = true
    }
    if (!formData.valorTotal || Number.parseFloat(formData.valorTotal) <= 0) {
      newErrors.valorTotal = "O valor total deve ser um número positivo."
      hasErrors = true
    }
    if (!formData.metodoPagamento) {
      newErrors.metodoPagamento = "O método de pagamento é obrigatório."
      hasErrors = true
    }
    if (!formData.statusPagamento) {
      newErrors.statusPagamento = "O status de pagamento é obrigatório."
      hasErrors = true
    }

    if (hasErrors) {
      setErrors(newErrors)
      setIsLoading(false)
      toast({
        title: "Erro de Validação",
        description: "Por favor, corrija os erros no formulário.",
        variant: "destructive",
      })
      return
    }

    try {
      await onSubmit({
        tipo: formData.tipo as "Receita" | "Despesa",
        nome: formData.nome,
        quantidade: Number.parseInt(formData.quantidade),
        valorTotal: Number.parseFloat(formData.valorTotal),
        metodoPagamento: formData.metodoPagamento as "Dinheiro" | "Cartão" | "Digital",
        statusPagamento: formData.statusPagamento as "Pago" | "Não Pago",
        entidadeDevedora: formData.entidadeDevedora,
        anexo: formData.anexo || undefined,
      })
    } catch (error) {
      console.error("Erro ao registrar transação:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao registrar a transação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      tipo: "",
      nome: "",
      precoUnitario: "",
      quantidade: "1",
      valorTotal: "",
      metodoPagamento: "",
      statusPagamento: "",
      entidadeDevedora: "",
      anexo: "",
    })
    setNomeSearch("")
    setEntidadeSearch("")
    setShowNomeSuggestions(false)
    setShowEntidadeSuggestions(false)
    closeAllDropdowns()
    onOpenChange(false)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset form quando o diálogo fecha
      setFormData({
        tipo: "",
        nome: "",
        precoUnitario: "",
        quantidade: "1",
        valorTotal: "",
        metodoPagamento: "",
        statusPagamento: "",
        entidadeDevedora: "",
        anexo: "",
      })
      setNomeSearch("")
      setEntidadeSearch("")
      setShowNomeSuggestions(false)
      setShowEntidadeSuggestions(false)
      setErrors({})
      closeAllDropdowns()
    }
    onOpenChange(open)
  }

  useEffect(() => {
    if (!open) {
      setFormData({
        tipo: "",
        nome: "",
        precoUnitario: "",
        quantidade: "1",
        valorTotal: "",
        metodoPagamento: "",
        statusPagamento: "",
        entidadeDevedora: "",
        anexo: "",
      })
      setNomeSearch("")
      setEntidadeSearch("")
      setShowNomeSuggestions(false)
      setShowEntidadeSuggestions(false)
      setErrors({})
      closeAllDropdowns()
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Transação - Caixa</h2>
                  <p className="text-white/90 text-sm">Adicione uma nova transação financeira</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tipo */}
                <div className="space-y-3">
                  <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tipo
                  </Label>
                  <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Receita" className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          Receita
                        </div>
                      </SelectItem>
                      <SelectItem value="Despesa" className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          Despesa
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.tipo && <p className="text-red-500 text-sm mt-1">{errors.tipo}</p>}
                </div>

                <div className="space-y-3 relative" ref={nomeDropdownRef}>
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Nome
                  </Label>
                  <div className="relative">
                    <Input
                      id="nome"
                      value={nomeSearch}
                      onChange={(e) => {
                        setNomeSearch(e.target.value)
                        setFormData({ ...formData, nome: e.target.value, precoUnitario: "" })
                        setShowNomeSuggestions(true)
                        setShowEntidadeSuggestions(false)
                      }}
                      onFocus={() => {
                        setShowNomeSuggestions(true)
                        setShowEntidadeSuggestions(false)
                      }}
                      placeholder="Digite para buscar itens..."
                      required
                      className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pr-10"
                    />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>

                  {showNomeSuggestions && filteredCaixaItems.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-[60] bg-white border-2 border-gray-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                      {filteredCaixaItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleSelectCaixaItem(item)}
                          className="p-3 hover:bg-emerald-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium text-gray-800">{item.nome}</div>
                          <div className="text-sm text-gray-500">Kz {item.preco_unitario.toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome}</p>}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="precoUnitario" className="text-sm font-semibold text-gray-800">
                    Preço Unitário
                  </Label>
                  <div className="relative">
                    <Input
                      id="precoUnitario"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.precoUnitario}
                      onChange={(e) => setFormData({ ...formData, precoUnitario: e.target.value })}
                      placeholder="0.00"
                      className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Quantidade */}
                <div className="space-y-3">
                  <Label htmlFor="quantidade" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    Quantidade
                  </Label>
                  <Input
                    id="quantidade"
                    type="number"
                    min="1"
                    value={formData.quantidade}
                    onChange={(e) => setFormData({ ...formData, quantidade: e.target.value })}
                    placeholder="1"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                  {errors.quantidade && <p className="text-red-500 text-sm mt-1">{errors.quantidade}</p>}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-gray-800">
                    Valor Total (Automático)
                  </Label>
                  <div className="relative">
                    <Input
                      id="valorTotal"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valorTotal}
                      readOnly
                      placeholder="0.00"
                      required
                      className="h-12 border-2 border-emerald-200 bg-emerald-50/50 rounded-xl pl-4 pr-12 text-emerald-700 font-semibold"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                  {errors.valorTotal && <p className="text-red-500 text-sm mt-1">{errors.valorTotal}</p>}
                </div>

                {/* Método de Pagamento */}
                <div className="space-y-3">
                  <Label
                    htmlFor="metodoPagamento"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    Método de Pagamento
                  </Label>
                  <Select
                    value={formData.metodoPagamento}
                    onValueChange={(value) => setFormData({ ...formData, metodoPagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o método" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Dinheiro" className="hover:bg-yellow-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          Dinheiro
                        </div>
                      </SelectItem>
                      <SelectItem value="Cartão" className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          Cartão
                        </div>
                      </SelectItem>
                      <SelectItem value="Digital" className="hover:bg-purple-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          Digital
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.metodoPagamento && <p className="text-red-500 text-sm mt-1">{errors.metodoPagamento}</p>}
                </div>

                {/* Status do Pagamento */}
                <div className="space-y-3">
                  <Label
                    htmlFor="statusPagamento"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Status do Pagamento
                  </Label>
                  <Select
                    value={formData.statusPagamento}
                    onValueChange={(value) => setFormData({ ...formData, statusPagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Pago" className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          Pago
                        </div>
                      </SelectItem>
                      <SelectItem value="Não Pago" className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          Não Pago
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.statusPagamento && <p className="text-red-500 text-sm mt-1">{errors.statusPagamento}</p>}
                </div>

                <div className="md:col-span-2 space-y-3 relative" ref={entidadeDropdownRef}>
                  <Label
                    htmlFor="entidadeDevedora"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Entidade Devedora
                  </Label>
                  <div className="relative">
                    <Input
                      id="entidadeDevedora"
                      value={entidadeSearch}
                      onChange={(e) => {
                        setEntidadeSearch(e.target.value)
                        setFormData({ ...formData, entidadeDevedora: e.target.value })
                        setShowEntidadeSuggestions(true)
                        setShowNomeSuggestions(false)
                      }}
                      onFocus={() => {
                        setShowEntidadeSuggestions(true)
                        setShowNomeSuggestions(false)
                      }}
                      placeholder="Digite para buscar clientes, fornecedores..."
                      className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pr-10"
                    />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>

                  {showEntidadeSuggestions && filteredEntidades.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-[50] bg-white border-2 border-gray-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                      {filteredEntidades.map((entidade, index) => (
                        <div
                          key={index}
                          onClick={() => handleSelectEntidade(entidade)}
                          className="p-3 hover:bg-emerald-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex items-center justify-between">
                            <div className="font-medium text-gray-800">{entidade.nome}</div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  entidade.tipo === "cliente"
                                    ? "bg-blue-100 text-blue-700"
                                    : entidade.tipo === "fornecedor"
                                      ? "bg-purple-100 text-purple-700"
                                      : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {entidade.tipo === "cliente"
                                  ? "Cliente"
                                  : entidade.tipo === "fornecedor"
                                    ? "Fornecedor"
                                    : "Histórico"}
                              </span>
                              {entidade.frequencia > 0 && (
                                <span className="text-xs text-gray-500">({entidade.frequencia}x)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Anexo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Arquivo
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="anexo"
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (e) => {
                            setFormData({ ...formData, anexo: e.target?.result as string })
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("anexo")?.click()}
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl font-medium transition-all duration-200"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Escolher Arquivo
                    </Button>
                    {formData.anexo && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFormData({ ...formData, anexo: "" })}
                        className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                  {formData.anexo && (
                    <div className="text-sm text-emerald-600 font-medium flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Arquivo selecionado
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Footer com Botões Modernos */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                className="flex-1 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
                disabled={isLoading}
              >
                {isLoading ? "Registrando..." : "💰 Registrar Transação"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
