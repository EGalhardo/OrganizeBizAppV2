"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Upload, X, ArrowUpDown, Target, Hash, CheckCircle, User, FileText } from 'lucide-react'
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
    quantidade: "",
    valorTotal: "",
    metodoPagamento: "",
    statusPagamento: "",
    entidadeDevedora: "",
    anexo: "",
  })

  const [fromAccount, setFromAccount] = useState("")
  const [toAccount, setToAccount] = useState("")
  const [amount, setAmount] = useState("")
  const [transferDate, setTransferDate] = useState("")
  const [description, setDescription] = useState("")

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

    onSubmit({
      tipo: formData.tipo as
        | "Depósito na Conta"
        | "Conta Banco-Caixa"
        | "Conta Empresa-Salários"
        | "Aplicação Financeira"
        | "Empréstimo-Trabalhador",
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
      quantidade: "",
      valorTotal: "",
      metodoPagamento: "",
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
      quantidade: "",
      valorTotal: "",
      metodoPagamento: "",
      statusPagamento: "",
      entidadeDevedora: "",
      anexo: "",
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Registrar Transferência</DialogTitle>
          <DialogDescription>
            Adicione uma nova transferência financeira
          </DialogDescription>
        </DialogHeader>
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
                  <p className="text-white/90 text-sm">Adicione uma nova transferência financeira</p>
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
                      <SelectItem
                        value="Depósito na Conta"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Depósito na Conta
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Conta Banco-Caixa"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Conta Banco-Caixa
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Conta Empresa-Salários"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Conta Empresa-Salários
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
                        value="Empréstimo-Trabalhador"
                        className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Empréstimo-Trabalhador
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Nome */}
                <div className="space-y-3">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Descrição
                  </Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Digite a descrição da transferência"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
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

                {/* Valor Total */}
                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-gray-800">
                    Valor Total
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
                      className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Método de Transferência */}
                <div className="space-y-3">
                  <Label
                    htmlFor="metodoPagamento"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    Método de Transferência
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
                    Status da Transferência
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
                          Concluída
                        </div>
                      </SelectItem>
                      <SelectItem value="Não Pago" className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          Pendente
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Entidade Destinatária */}
                <div className="md:col-span-2 space-y-3">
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
                    placeholder="Digite a entidade destinatária"
                    className="h-12 border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                {/* Anexo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Comprovante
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

                {/* From Account */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="fromAccount" className="text-right">
                    De (Conta)
                  </Label>
                  <Select onValueChange={setFromAccount} value={fromAccount}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione a conta de origem" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="corrente">Conta Corrente</SelectItem>
                      <SelectItem value="poupanca">Conta Poupança</SelectItem>
                      <SelectItem value="investimento">Conta de Investimento</SelectItem>
                      <SelectItem value="caixa">Caixa Físico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* To Account */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="toAccount" className="text-right">
                    Para (Conta)
                  </Label>
                  <Select onValueChange={setToAccount} value={toAccount}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione a conta de destino" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="corrente">Conta Corrente</SelectItem>
                      <SelectItem value="poupanca">Conta Poupança</SelectItem>
                      <SelectItem value="investimento">Conta de Investimento</SelectItem>
                      <SelectItem value="caixa">Caixa Físico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Valor (R$)
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="col-span-3"
                  />
                </div>

                {/* Transfer Date */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="transferDate" className="text-right">
                    Data
                  </Label>
                  <Input
                    id="transferDate"
                    type="date"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                    className="col-span-3"
                  />
                </div>

                {/* Description */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Descrição
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="col-span-3"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Footer com Botões Modernos */}
          <DialogFooter className="p-6 bg-gray-50/50 border-t border-gray-100">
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
                className="flex-1 h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                🔄 Registrar Transferência
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
