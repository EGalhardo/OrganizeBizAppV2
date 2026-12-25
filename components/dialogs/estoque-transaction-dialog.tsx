"use client"

import { RemoverItemButton, useRemocaoOpcao } from "@/components/remover-item-button"
import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, Package, Target, Hash, FileText, CheckCircle, Camera } from "lucide-react"
import type { EstoqueTransaction } from "@/lib/types"
import { useModules } from "@/contexts/modules-context"

interface EstoqueTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<EstoqueTransaction, "id" | "data">) => void
}

const produtos = [
  { nome: "Arroz Branco (5kg)", preco: 1200 },
  { nome: "Feijão Preto (1kg)", preco: 800 },
  { nome: "Óleo de Palma (1L)", preco: 450 },
  { nome: "Farinha de Mandioca (2kg)", preco: 600 },
  { nome: "Açúcar Cristal (1kg)", preco: 350 },
  { nome: "Sal Refinado (1kg)", preco: 200 },
]

export function EstoqueTransactionDialog({ open, onOpenChange, onSubmit }: EstoqueTransactionDialogProps) {
  const { estoqueItems, eliminarItem } = useModules()

  // Produtos disponíveis: os cadastrados no módulo Estoque + a lista padrão (sem duplicados)
  const produtosDisponiveis = [
    ...estoqueItems.map((item) => ({ nome: item.nome, preco: item.precoUnitario })),
    ...produtos.filter((p) => !estoqueItems.some((item) => item.nome === p.nome)),
  ]

  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "",
    valorTotal: "",
    cliente: "",
    metodoPagamento: "",
    vendaAPrazo: false,
    anexo: "",
  })

  const [ocrEnabled, setOcrEnabled] = useState(false)
  const [showCamera, setShowCamera] = useState(false)

  useEffect(() => {
    if (formData.nome && formData.quantidade) {
      const produtoSelecionado = produtosDisponiveis.find((produto) => produto.nome === formData.nome)
      if (produtoSelecionado) {
        const quantidade = Number.parseInt(formData.quantidade) || 0
        const valorCalculado = produtoSelecionado.preco * quantidade
        setFormData((prev) => ({ ...prev, valorTotal: valorCalculado.toString() }))
      }
    }
  }, [formData.nome, formData.quantidade])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.tipo || !formData.nome || !formData.quantidade || !formData.valorTotal) {
      return
    }

    onSubmit({
      tipo: formData.tipo as "EntradaStock" | "SaidaStock",
      nome: formData.nome,
      quantidade: Number.parseInt(formData.quantidade),
      valorTotal: Number.parseFloat(formData.valorTotal),
      cliente: formData.cliente || undefined,
      metodoPagamento: (formData.metodoPagamento || undefined) as EstoqueTransaction["metodoPagamento"],
      vendaAPrazo: formData.vendaAPrazo || undefined,
      anexo: formData.anexo || undefined,
    })

    // Reset form
    setFormData({
      tipo: "",
      nome: "",
      quantidade: "",
      valorTotal: "",
      cliente: "",
      metodoPagamento: "",
      vendaAPrazo: false,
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
      cliente: "",
      metodoPagamento: "",
      vendaAPrazo: false,
      anexo: "",
    })
    onOpenChange(false)
  }

  const remocao = useRemocaoOpcao({
    itens: estoqueItems,
    onRemover: (id) => eliminarItem("Estoque", id),
    onLimpar: (n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f)),
    titulo: "produto",
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogTitle className="sr-only">Registrar Movimentação - Estoque</DialogTitle>
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Package className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Movimentação - Estoque</h2>
                  <p className="text-white/90 text-sm">Adicione entrada ou saída de produtos</p>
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
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem
                        value="EntradaStock"
                        className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          EntradaStock
                        </div>
                      </SelectItem>
                      <SelectItem value="SaidaStock" className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          SaidaStock
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Produto
                  </Label>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <Select value={formData.nome} onValueChange={(value) => setFormData({ ...formData, nome: value })}>
                                          <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                                            <SelectValue placeholder="Selecione o produto" />
                                          </SelectTrigger>
                                          <SelectContent className="rounded-xl border-2 shadow-xl">
                                            {produtosDisponiveis.map((produto) => (
                                              <SelectItem
                                                key={produto.nome}
                                                value={produto.nome}
                                                className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                                              >
                                                <div className="flex items-center justify-between w-full">
                                                  <span>{produto.nome}</span>
                                                  <span className="text-blue-600 font-semibold ml-2">Kz {produto.preco}</span>
                                                {remocao.lixeira(produto.nome)}
                                                </div>
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                    </div>
                    <RemoverItemButton
                      nome={formData.nome}
                      itens={estoqueItems}
                      onRemover={(id) => eliminarItem("Estoque", id)}
                      onLimpar={(n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f))}
                      titulo="produto"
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
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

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
                      className="h-12 border-2 border-gray-200 rounded-xl bg-gray-100 pl-4 pr-12 cursor-not-allowed"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Cliente (opcional — usado nas integrações de venda) */}
                <div className="space-y-3">
                  <Label htmlFor="cliente" className="text-sm font-semibold text-gray-800">
                    Cliente (opcional)
                  </Label>
                  <Input
                    id="cliente"
                    value={formData.cliente}
                    onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                    placeholder="Nome do cliente, se aplicável"
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                {/* Forma de Pagamento (opcional) */}
                <div className="space-y-3">
                  <Label htmlFor="metodoPagamento" className="text-sm font-semibold text-gray-800">
                    Forma de Pagamento (opcional)
                  </Label>
                  <Select
                    value={formData.metodoPagamento}
                    onValueChange={(value) => setFormData({ ...formData, metodoPagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione a forma de pagamento" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Dinheiro" className="hover:bg-yellow-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        Dinheiro
                      </SelectItem>
                      <SelectItem value="Cartão" className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        Cartão
                      </SelectItem>
                      <SelectItem value="Digital" className="hover:bg-purple-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        Digital
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Venda a prazo (usado na integração com Clientes) */}
                <div className="md:col-span-2 flex items-center gap-3">
                  <input
                    id="vendaAPrazo"
                    type="checkbox"
                    checked={formData.vendaAPrazo}
                    onChange={(e) => setFormData({ ...formData, vendaAPrazo: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="vendaAPrazo" className="text-sm font-semibold text-gray-800 cursor-pointer">
                    Venda a prazo (registar como Devedor no módulo Clientes)
                  </Label>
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
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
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
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 rounded-xl font-medium transition-all duration-200"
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
                    <div className="text-sm text-blue-600 font-medium flex items-center gap-2">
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
                className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                📦 Registrar Movimentação
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
      {remocao.modal}
    </Dialog>
  )
}
