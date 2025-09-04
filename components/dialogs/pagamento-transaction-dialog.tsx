"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, CreditCard, Target, Hash, CheckCircle, User, FileText, AlertTriangle } from "lucide-react"
import type { PagamentoTransaction } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"

interface PagamentoTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<PagamentoTransaction, "id" | "data">) => void
}

export function PagamentoTransactionDialog({ open, onOpenChange, onSubmit }: PagamentoTransactionDialogProps) {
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

  const [clientes, setClientes] = useState<any[]>([])
  const [fornecedores, setFornecedores] = useState<any[]>([])
  const [nomeDropdownOpen, setNomeDropdownOpen] = useState(false)
  const [nomeSearch, setNomeSearch] = useState("")
  const [saldoDisponivel, setSaldoDisponivel] = useState<number>(0)
  const [metodoPagamentoPadrao, setMetodoPagamentoPadrao] = useState("")

  const fetchClientes = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("clientes").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setClientes(data || [])
    } catch (error) {
      console.error("[v0] Erro ao buscar clientes:", error)
    }
  }

  const fetchFornecedores = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("fornecedores").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setFornecedores(data || [])
    } catch (error) {
      console.error("[v0] Erro ao buscar fornecedores:", error)
    }
  }

  const verificarSaldoDisponivel = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("caixa_transactions").select("tipo, valor_total")

      if (error) throw error

      const receitas = data?.filter((t) => t.tipo === "Receita").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0
      const despesas = data?.filter((t) => t.tipo === "Despesa").reduce((sum, t) => sum + (t.valor_total || 0), 0) || 0

      setSaldoDisponivel(receitas - despesas)
    } catch (error) {
      console.error("[v0] Erro ao verificar saldo:", error)
    }
  }

  const buscarMetodoPagamentoPadrao = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("pagamentos").select("metodo_pagamento")

      if (error) throw error

      const contagem = data?.reduce((acc: any, item) => {
        acc[item.metodo_pagamento] = (acc[item.metodo_pagamento] || 0) + 1
        return acc
      }, {})

      const maisUsado = Object.entries(contagem || {}).sort(([, a]: any, [, b]: any) => b - a)[0]?.[0]
      if (maisUsado) {
        setMetodoPagamentoPadrao(maisUsado)
        setFormData((prev) => ({ ...prev, metodoPagamento: maisUsado }))
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar método padrão:", error)
    }
  }

  useEffect(() => {
    if (open) {
      fetchClientes()
      fetchFornecedores()
      verificarSaldoDisponivel()
      buscarMetodoPagamentoPadrao()
    }
  }, [open])

  useEffect(() => {
    const preco = Number.parseFloat(formData.precoUnitario) || 0
    const quantidade = Number.parseInt(formData.quantidade) || 0
    const total = preco * quantidade

    if (total > 0) {
      setFormData((prev) => ({ ...prev, valorTotal: total.toFixed(2) }))
    }
  }, [formData.precoUnitario, formData.quantidade])

  const getNomesDisponiveis = () => {
    if (formData.tipo === "Cliente") {
      return clientes.filter((cliente) => cliente.nome.toLowerCase().includes(nomeSearch.toLowerCase()))
    } else if (formData.tipo === "Fornecedor") {
      return fornecedores.filter((fornecedor) => fornecedor.nome.toLowerCase().includes(nomeSearch.toLowerCase()))
    }
    return []
  }

  const validarSaldo = () => {
    const valorTotal = Number.parseFloat(formData.valorTotal) || 0
    if (valorTotal > saldoDisponivel) {
      toast({
        title: "Saldo Insuficiente",
        description: `Saldo disponível: Kz ${saldoDisponivel.toFixed(2)}. Valor solicitado: Kz ${valorTotal.toFixed(2)}`,
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !formData.tipo ||
      !formData.nome ||
      !formData.quantidade ||
      !formData.valorTotal ||
      !formData.metodoPagamento ||
      !formData.statusPagamento
    ) {
      return
    }

    if (!validarSaldo()) {
      return
    }

    onSubmit({
      tipo: formData.tipo as "Cliente" | "Fornecedor",
      nome: formData.nome,
      quantidade: Number.parseInt(formData.quantidade),
      valorTotal: Number.parseFloat(formData.valorTotal),
      metodoPagamento: formData.metodoPagamento as "Dinheiro" | "Cartão" | "Digital",
      statusPagamento: formData.statusPagamento as "Pago" | "Não Pago",
      entidadeDevedora: formData.entidadeDevedora,
      anexo: formData.anexo || undefined,
    })

    // Reset form
    setFormData({
      tipo: "",
      nome: "",
      precoUnitario: "",
      quantidade: "1",
      valorTotal: "",
      metodoPagamento: metodoPagamentoPadrao,
      statusPagamento: "",
      entidadeDevedora: "",
      anexo: "",
    })

    onOpenChange(false)
  }

  const handleCancel = () => {
    setFormData({
      tipo: "",
      nome: "",
      precoUnitario: "",
      quantidade: "1",
      valorTotal: "",
      metodoPagamento: metodoPagamentoPadrao,
      statusPagamento: "",
      entidadeDevedora: "",
      anexo: "",
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <CreditCard className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Pagamento</h2>
                  <p className="text-white/90 text-sm">Adicione um novo pagamento ao sistema</p>
                  <p className="text-white/80 text-xs mt-1">Saldo disponível: Kz {saldoDisponivel.toFixed(2)}</p>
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
                  <Select
                    value={formData.tipo}
                    onValueChange={(value) => {
                      setFormData({ ...formData, tipo: value, nome: "" })
                      setNomeSearch("")
                    }}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Cliente" className="hover:bg-teal-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Cliente
                        </div>
                      </SelectItem>
                      <SelectItem value="Fornecedor" className="hover:bg-cyan-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                          Fornecedor
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Nome
                  </Label>
                  <div className="relative">
                    <Input
                      value={nomeSearch}
                      onChange={(e) => {
                        setNomeSearch(e.target.value)
                        setNomeDropdownOpen(true)
                      }}
                      onFocus={() => setNomeDropdownOpen(true)}
                      placeholder={
                        formData.tipo ? `Buscar ${formData.tipo.toLowerCase()}...` : "Selecione o tipo primeiro"
                      }
                      disabled={!formData.tipo}
                      className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                    />

                    {nomeDropdownOpen && formData.tipo && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto">
                        {getNomesDisponiveis().length > 0 ? (
                          getNomesDisponiveis().map((item) => (
                            <div
                              key={item.id}
                              className="p-3 hover:bg-teal-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                              onClick={() => {
                                setFormData({ ...formData, nome: item.nome })
                                setNomeSearch(item.nome)
                                setNomeDropdownOpen(false)
                              }}
                            >
                              <div className="font-medium">{item.nome}</div>
                              <div className="text-sm text-gray-500">{item.contacto}</div>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-gray-500 text-center">
                            {formData.tipo
                              ? `Nenhum ${formData.tipo.toLowerCase()} encontrado`
                              : "Selecione o tipo primeiro"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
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
                      required
                      className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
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
                    className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    Valor Total
                    {Number.parseFloat(formData.valorTotal) > saldoDisponivel && (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </Label>
                  <div className="relative">
                    <Input
                      id="valorTotal"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valorTotal}
                      onChange={(e) => setFormData({ ...formData, valorTotal: e.target.value })}
                      placeholder="0.00"
                      required
                      className={`h-12 border-2 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12 ${
                        Number.parseFloat(formData.valorTotal) > saldoDisponivel
                          ? "border-red-300 focus:border-red-500"
                          : "border-gray-200 focus:border-teal-500"
                      }`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                  {Number.parseFloat(formData.valorTotal) > saldoDisponivel && (
                    <p className="text-red-500 text-xs">Valor excede o saldo disponível</p>
                  )}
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
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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
                </div>

                <div className="md:col-span-2 space-y-3">
                  <Label
                    htmlFor="entidadeDevedora"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Entidade Devedora
                  </Label>
                  <Select
                    value={formData.entidadeDevedora}
                    onValueChange={(value) => setFormData({ ...formData, entidadeDevedora: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione a entidade devedora" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Empresa" className="hover:bg-teal-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Empresa
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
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
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-teal-300 hover:bg-teal-50 rounded-xl font-medium transition-all duration-200"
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
                    <div className="text-sm text-teal-600 font-medium flex items-center gap-2">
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
                className="flex-1 h-12 bg-gradient-to-r from-teal-500 to-cyan-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                💳 Registrar Pagamento
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
