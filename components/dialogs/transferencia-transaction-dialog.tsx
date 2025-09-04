"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, ArrowUpDown, Target, Hash, CheckCircle, User, FileText, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { TransferenciaTransaction } from "@/lib/types"

interface TransferenciaTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<TransferenciaTransaction, "id" | "data">) => void
}

export function TransferenciaTransactionDialog({ open, onOpenChange, onSubmit }: TransferenciaTransactionDialogProps) {
  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "1",
    valorUnitario: "",
    valorTotal: "",
    metodoPagamento: "",
    statusPagamento: "",
    entidadeDevedora: "",
    anexo: "",
  })

  const [saldoDisponivel, setSaldoDisponivel] = useState(0)
  const [metodoPagamentoPadrao, setMetodoPagamentoPadrao] = useState("")
  const [contasSugeridas, setContasSugeridas] = useState<string[]>([])
  const [showContasSugestoes, setShowContasSugestoes] = useState(false)
  const [modelosDescricao] = useState([
    "Transferência para conta bancária",
    "Depósito em conta corrente",
    "Aplicação em investimento",
    "Empréstimo para funcionário",
    "Pagamento de salários",
  ])
  const [showModelosSugestoes, setShowModelosSugestoes] = useState(false)

  useEffect(() => {
    if (open) {
      fetchSaldoDisponivel()
      fetchMetodoPagamentoPadrao()
      fetchContasCadastradas()
    }
  }, [open])

  useEffect(() => {
    const quantidade = Number.parseFloat(formData.quantidade) || 0
    const valorUnitario = Number.parseFloat(formData.valorUnitario) || 0
    const valorTotal = quantidade * valorUnitario

    if (valorTotal > 0) {
      setFormData((prev) => ({ ...prev, valorTotal: valorTotal.toFixed(2) }))
    }
  }, [formData.quantidade, formData.valorUnitario])

  const fetchSaldoDisponivel = async () => {
    try {
      const supabase = createClient()
      const { data: receitas } = await supabase.from("caixa_transactions").select("valor_total").eq("tipo", "Receita")

      const { data: despesas } = await supabase.from("caixa_transactions").select("valor_total").eq("tipo", "Despesa")

      const totalReceitas = receitas?.reduce((sum, item) => sum + (item.valor_total || 0), 0) || 0
      const totalDespesas = despesas?.reduce((sum, item) => sum + (item.valor_total || 0), 0) || 0

      setSaldoDisponivel(totalReceitas - totalDespesas)
    } catch (error) {
      console.log("[v0] Erro ao buscar saldo:", error)
    }
  }

  const fetchMetodoPagamentoPadrao = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("transferencias")
        .select("metodo_pagamento")
        .order("created_at", { ascending: false })
        .limit(10)

      if (data && data.length > 0) {
        const metodoCounts = data.reduce((acc: Record<string, number>, item) => {
          acc[item.metodo_pagamento] = (acc[item.metodo_pagamento] || 0) + 1
          return acc
        }, {})

        const metodoMaisUsado = Object.entries(metodoCounts).sort(([, a], [, b]) => b - a)[0]?.[0]

        if (metodoMaisUsado) {
          setMetodoPagamentoPadrao(metodoMaisUsado)
          setFormData((prev) => ({ ...prev, metodoPagamento: metodoMaisUsado }))
        }
      }
    } catch (error) {
      console.log("[v0] Erro ao buscar método padrão:", error)
    }
  }

  const fetchContasCadastradas = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("transferencias")
        .select("entidade_destinataria")
        .not("entidade_destinataria", "is", null)
        .order("created_at", { ascending: false })
        .limit(20)

      if (data) {
        const contas = [...new Set(data.map((item) => item.entidade_destinataria))]
        setContasSugeridas(contas)
      }
    } catch (error) {
      console.log("[v0] Erro ao buscar contas:", error)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !formData.tipo ||
      !formData.nome ||
      !formData.quantidade ||
      !formData.valorTotal ||
      !formData.metodoPagamento ||
      !formData.statusPagamento ||
      !formData.anexo
    ) {
      toast.error("Todos os campos são obrigatórios, incluindo o comprovante")
      return
    }

    const valorTotal = Number.parseFloat(formData.valorTotal)
    if (valorTotal > saldoDisponivel) {
      toast.error(`Saldo insuficiente. Disponível: Kz ${saldoDisponivel.toFixed(2)}`)
      return
    }

    onSubmit({
      tipo: formData.tipo as
        | "Depósito"
        | "Conta Banco"
        | "Conta Empresa"
        | "Aplicação Financeira"
        | "Empréstimo Trabalhador",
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
      quantidade: "1",
      valorUnitario: "",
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
      quantidade: "1",
      valorUnitario: "",
      valorTotal: "",
      metodoPagamento: metodoPagamentoPadrao,
      statusPagamento: "",
      entidadeDevedora: "",
      anexo: "",
    })
    onOpenChange(false)
  }

  const valorTotal = Number.parseFloat(formData.valorTotal) || 0
  const saldoInsuficiente = valorTotal > saldoDisponivel

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <ArrowUpDown className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Transferência</h2>
                  <p className="text-white/90 text-sm">Saldo disponível: Kz {saldoDisponivel.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tipo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tipo de Transferência
                  </Label>
                  <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo de transferência" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Depósito" className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Depósito
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Conta Banco"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Conta Banco
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Conta Empresa"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Conta Empresa
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Aplicação Financeira"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Aplicação Financeira
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Empréstimo Trabalhador"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Empréstimo Trabalhador
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Descrição com modelos rápidos */}
                <div className="md:col-span-2 space-y-3 relative">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Descrição
                  </Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    onFocus={() => setShowModelosSugestoes(true)}
                    onBlur={() => setTimeout(() => setShowModelosSugestoes(false), 200)}
                    placeholder="Digite a descrição da transferência"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                  {showModelosSugestoes && (
                    <div className="absolute top-full left-0 right-0 bg-white border-2 border-gray-200 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto">
                      {modelosDescricao
                        .filter((modelo) => modelo.toLowerCase().includes(formData.nome.toLowerCase()))
                        .map((modelo, index) => (
                          <div
                            key={index}
                            className="p-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            onClick={() => {
                              setFormData({ ...formData, nome: modelo })
                              setShowModelosSugestoes(false)
                            }}
                          >
                            <span className="text-sm text-gray-700">{modelo}</span>
                          </div>
                        ))}
                    </div>
                  )}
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
                    className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valorUnitario" className="text-sm font-semibold text-gray-800">
                    Valor Unitário
                  </Label>
                  <div className="relative">
                    <Input
                      id="valorUnitario"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valorUnitario}
                      onChange={(e) => setFormData({ ...formData, valorUnitario: e.target.value })}
                      placeholder="0.00"
                      required
                      className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Valor Total calculado automaticamente */}
                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-gray-800">
                    Valor Total (Calculado)
                  </Label>
                  <div className="relative">
                    <Input
                      id="valorTotal"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valorTotal}
                      readOnly
                      className={`h-12 border-2 focus:ring-0 rounded-xl transition-colors pl-4 pr-12 ${
                        saldoInsuficiente
                          ? "border-red-300 bg-red-50 text-red-700"
                          : "border-gray-200 bg-gray-100 text-gray-700"
                      }`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                    {saldoInsuficiente && (
                      <div className="absolute -bottom-6 left-0 flex items-center gap-1 text-red-600 text-xs">
                        <AlertTriangle className="w-3 h-3" />
                        Saldo insuficiente
                      </div>
                    )}
                  </div>
                </div>

                {/* Método de Transferência */}
                <div className="space-y-3">
                  <Label
                    htmlFor="metodoPagamento"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    Método de Pagamento
                  </Label>
                  <Select
                    value={formData.metodoPagamento}
                    onValueChange={(value) => setFormData({ ...formData, metodoPagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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

                {/* Status da Transferência */}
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
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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

                {/* Entidade Destinatária com sugestões */}
                <div className="md:col-span-2 space-y-3 relative">
                  <Label
                    htmlFor="entidadeDevedora"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Entidade Destinatária
                  </Label>
                  <Input
                    id="entidadeDevedora"
                    value={formData.entidadeDevedora}
                    onChange={(e) => setFormData({ ...formData, entidadeDevedora: e.target.value })}
                    onFocus={() => setShowContasSugestoes(true)}
                    onBlur={() => setTimeout(() => setShowContasSugestoes(false), 200)}
                    placeholder="Digite a entidade destinatária (ex: Empresa)"
                    className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                  {showContasSugestoes && contasSugeridas.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-white border-2 border-gray-200 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto">
                      {contasSugeridas
                        .filter((conta) => conta.toLowerCase().includes(formData.entidadeDevedora.toLowerCase()))
                        .map((conta, index) => (
                          <div
                            key={index}
                            className="p-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            onClick={() => {
                              setFormData({ ...formData, entidadeDevedora: conta })
                              setShowContasSugestoes(false)
                            }}
                          >
                            <span className="text-sm text-gray-700">{conta}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Anexo obrigatório */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Anexar Comprovante <span className="text-red-500">*</span>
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
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("anexo")?.click()}
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 rounded-xl font-medium transition-all duration-200"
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
                    <div className="text-sm text-indigo-600 font-medium flex items-center gap-2">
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
                disabled={saldoInsuficiente}
                className={`flex-1 h-12 rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] ${
                  saldoInsuficiente
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-indigo-500 to-indigo-600 hover:opacity-90 text-white"
                }`}
              >
                🔄 Registrar Transferência
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
