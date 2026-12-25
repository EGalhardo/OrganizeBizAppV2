"use client"

import { RemoverItemButton, useRemocaoOpcao } from "@/components/remover-item-button"
import { useModules } from "@/contexts/modules-context"
import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, CreditCard, Target, Hash, CheckCircle, User, FileText, Camera } from "lucide-react"
import type { PagamentoTransaction } from "@/lib/types"

interface PagamentoTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<PagamentoTransaction, "id" | "data">) => void
}

export function PagamentoTransactionDialog({ open, onOpenChange, onSubmit }: PagamentoTransactionDialogProps) {
  const { clienteItems, fornecedorItems, eliminarItem } = useModules()
  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "",
    valorTotal: "",
    metodoPagamento: "",
    statusPagamento: "",
    entidadeDevedora: "Empresa",
    anexo: "",
  })
  // Itens cadastrados que correspondem ao tipo escolhido (só estes podem ser removidos aqui)
  const itensDoTipo = formData.tipo === "Cliente" ? clienteItems : formData.tipo === "Fornecedor" ? fornecedorItems : []
  const moduloDoTipo = formData.tipo === "Fornecedor" ? "Fornecedores" : "Clientes"

  const [ocrEnabled, setOcrEnabled] = useState(false)
  const [showCamera, setShowCamera] = useState(false)

  const getNomeOptions = () => {
    switch (formData.tipo) {
      case "Fornecedor":
        return [
          ...new Set([
            ...fornecedorItems.map((i) => i.nome),
            "UN (Fornecedor)",
            "FTR (Fornecedor)",
            "NCR (Fornecedor)",
            "HTC (Fornecedor)",
          ]),
        ]
      case "Cliente":
        return [
          ...new Set([
            ...clienteItems.map((i) => i.nome),
            "João Pedro (Cliente)",
            "Afonso Nuno (Cliente)",
            "Patrícia Alves (Cliente)",
            "Carla Afonso (Cliente)",
          ]),
        ]
      case "Trabalhador":
        return [
          "Ana Lopes (RH)",
          "Nuno Alves (Contabilidade)",
          "Sérgio Silva (Gerente)",
          "Cátia Antunes (Caixa)",
          "Alexandre (Garçon)",
          "Sónia (Auxiliar de Limpeza)",
        ]
      case "Serviços Públicos":
        return [
          "Energia",
          "Água",
          "Saúde",
          "Alimentação",
          "Habitação",
          "Transporte / Carro",
          "Educação",
          "Seguro",
          "Impostos e Taxas",
          "Outros",
        ]
      case "Despesas de Capital":
        return [
          "Imóveis e Construções",
          "Máquinas e Equipamentos",
          "Veículos",
          "Infraestrutura Tecnológica",
          "Mobiliário e Instalações",
          "Projetos e Desenvolvimento",
          "Melhorias de Ativos Existentes",
        ]
      default:
        return []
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
      !formData.statusPagamento
    ) {
      return
    }

    onSubmit({
      tipo: formData.tipo as "Cliente" | "Fornecedor" | "Trabalhador" | "Serviços Públicos" | "Despesas de Capital",
      nome: formData.nome,
      quantidade: Number.parseInt(formData.quantidade),
      valorTotal: Number.parseFloat(formData.valorTotal),
      metodoPagamento: formData.metodoPagamento as PagamentoTransaction["metodoPagamento"],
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
      entidadeDevedora: "Empresa",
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
      entidadeDevedora: "Empresa",
      anexo: "",
    })
    onOpenChange(false)
  }

  const remocao = useRemocaoOpcao({
    itens: itensDoTipo,
    onRemover: (id) => eliminarItem(moduloDoTipo, id),
    onLimpar: (n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f)),
    titulo: formData.tipo === "Fornecedor" ? "fornecedor" : "cliente",
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogTitle className="sr-only">Registrar Pagamento</DialogTitle>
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
                    onValueChange={(value) => setFormData({ ...formData, tipo: value, nome: "" })}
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
                      <SelectItem
                        value="Trabalhador"
                        className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          Trabalhador
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Serviços Públicos"
                        className="hover:bg-green-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          Serviços Públicos
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Despesas de Capital"
                        className="hover:bg-purple-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          Despesas de Capital
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Nome */}
                <div className="space-y-3">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Nome
                  </Label>
<div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                                        <Select
                      value={formData.nome}
                      onValueChange={(value) => setFormData({ ...formData, nome: value })}
                      disabled={!formData.tipo}
                    >
                      <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                        <SelectValue placeholder={formData.tipo ? "Selecione uma opção" : "Primeiro selecione o tipo"} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-2 shadow-xl">
                        {getNomeOptions().map((option) => (
                          <SelectItem
                            key={option}
                            value={option}
                            className="hover:bg-teal-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                              {option}
                            {remocao.lixeira(option)}
                              </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    </div>
                    <RemoverItemButton
                      nome={formData.nome}
                      itens={itensDoTipo}
                      onRemover={(id) => eliminarItem(moduloDoTipo, id)}
                      onLimpar={(n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f))}
                      titulo={formData.tipo === "Fornecedor" ? "fornecedor" : "cliente"}
                    />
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
                      className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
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
                      <SelectItem value="Multicaixa Express" className="hover:bg-indigo-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                          Multicaixa Express
                        </div>
                      </SelectItem>
                      <SelectItem value="Banco Digital" className="hover:bg-teal-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Banco Digital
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

                {/* Entidade Devedora */}
                <div className="md:col-span-2 space-y-3">
                  <Label
                    htmlFor="entidadeDevedora"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Entidade Devedora
                  </Label>
                  <Input
                    id="entidadeDevedora"
                    value={formData.entidadeDevedora}
                    onChange={(e) => setFormData({ ...formData, entidadeDevedora: e.target.value })}
                    placeholder="Empresa"
                    className="h-12 border-2 border-gray-200 focus:border-teal-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                {/* Anexo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Arquivo
                  </Label>

                  <div className="flex items-center justify-between mb-3">
                    <div></div>
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">OCR</span>
                      <button
                        type="button"
                        onClick={() => setOcrEnabled(!ocrEnabled)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                          ocrEnabled ? "bg-green-500" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            ocrEnabled ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {ocrEnabled && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCamera(!showCamera)}
                      className="w-full h-12 border-2 border-green-200 hover:border-green-300 hover:bg-green-50 rounded-xl font-medium transition-all duration-200 mb-3"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Escanear Documento
                    </Button>
                  )}

                  {ocrEnabled && showCamera && (
                    <div className="w-full h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Preview da câmera aparecerá aqui</p>
                      </div>
                    </div>
                  )}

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
      {remocao.modal}
    </Dialog>
  )
}
