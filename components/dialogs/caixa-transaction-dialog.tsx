"use client"

import { RemoverItemButton, useRemocaoOpcao } from "@/components/remover-item-button"
import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Upload,
  X,
  TrendingUp,
  Target,
  Hash,
  CreditCard,
  CheckCircle,
  User,
  FileText,
  Camera,
  Scan,
} from "lucide-react"
import type { CaixaTransaction } from "@/lib/types"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"

interface CaixaTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<CaixaTransaction, "id" | "data">) => void
}

const pratos = [
  { nome: "Muamba de Galinha", preco: 2500 },
  { nome: "Calulu de Peixe", preco: 3000 },
  { nome: "Funge com Carne", preco: 2200 },
  { nome: "Cachupa", preco: 1800 },
  { nome: "Mufete de Cacuso", preco: 3500 },
]

export function CaixaTransactionDialog({ open, onOpenChange, onSubmit }: CaixaTransactionDialogProps) {
  const { estoqueItems, caixaItems, eliminarItem } = useModules()

  // Nome do registo: pratos da lista + produtos cadastrados no Estoque (permite a integração Caixa → Estoque)
  const opcoesNome = [
    ...pratos,
    ...caixaItems
      .filter((item) => !pratos.some((prato) => prato.nome === item.nome))
      .map((item) => ({ nome: item.nome, preco: item.precoUnitario })),
    ...estoqueItems
      .filter(
        (item) =>
          !pratos.some((prato) => prato.nome === item.nome) && !caixaItems.some((c) => c.nome === item.nome),
      )
      .map((item) => ({ nome: item.nome, preco: item.precoUnitario })),
  ]

  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "",
    valorTotal: "",
    metodoPagamento: "",
    statusPagamento: "",
    entidadeDevedora: "",
    categoria: "Caixa",
    anexo: "",
  })

  const [ocrEnabled, setOcrEnabled] = useState(false)
  const [showCamera, setShowCamera] = useState(false)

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

  const handleOcrScan = () => {
    if (ocrEnabled) {
      setShowCamera(true)
      toast({
        title: "OCR Ativado",
        description: "Funcionalidade de escaneamento será implementada em breve.",
      })
    }
  }

  useEffect(() => {
    if (formData.nome && formData.quantidade) {
      const pratoSelecionado = opcoesNome.find((prato) => prato.nome === formData.nome)
      if (pratoSelecionado) {
        const quantidade = Number.parseInt(formData.quantidade) || 0
        const valorCalculado = pratoSelecionado.preco * quantidade
        setFormData((prev) => ({ ...prev, valorTotal: valorCalculado.toString() }))
      }
    }
  }, [formData.nome, formData.quantidade])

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
        metodoPagamento: formData.metodoPagamento as CaixaTransaction["metodoPagamento"],
        statusPagamento: formData.statusPagamento as "Pago" | "Não Pago",
        entidadeDevedora: formData.entidadeDevedora,
        categoria: formData.categoria || "Caixa",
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
        categoria: "Caixa",
        anexo: "",
      })
      onOpenChange(false)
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
      quantidade: "",
      valorTotal: "",
      metodoPagamento: "",
      statusPagamento: "",
      entidadeDevedora: "",
      categoria: "Caixa",
      anexo: "",
    })
    onOpenChange(false)
  }

  const remocao = useRemocaoOpcao({
    itens: caixaItems,
    onRemover: (id) => eliminarItem("Caixa", id),
    onLimpar: (n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f)),
    titulo: "produto",
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogTitle className="sr-only">Registrar Transação - Caixa</DialogTitle>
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

                <div className="space-y-3">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Produto
                  </Label>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <Select value={formData.nome} onValueChange={(value) => setFormData({ ...formData, nome: value })}>
                                          <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                                            <SelectValue placeholder="Selecione o produto" />
                                          </SelectTrigger>
                                          <SelectContent className="rounded-xl border-2 shadow-xl">
                                            {opcoesNome.map((prato) => (
                                              <SelectItem
                                                key={prato.nome}
                                                value={prato.nome}
                                                className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                                              >
                                                <div className="flex items-center justify-between w-full">
                                                  <span>{prato.nome}</span>
                                                  <span className="text-emerald-600 font-semibold ml-2">Kz {prato.preco}</span>
                                                {remocao.lixeira(prato.nome)}
                                                </div>
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                    </div>
                    <RemoverItemButton
                      nome={formData.nome}
                      itens={caixaItems}
                      onRemover={(id) => eliminarItem("Caixa", id)}
                      onLimpar={(n) => setFormData((f) => (f.nome === n ? { ...f, nome: "" } : f))}
                      titulo="produto"
                    />
                  </div>
                  {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome}</p>}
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

                {/* Categoria */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="categoria" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Categoria
                  </Label>
                  <Select
                    value={formData.categoria}
                    onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Caixa" className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        Caixa
                      </SelectItem>
                      <SelectItem value="Venda a prazo" className="hover:bg-amber-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        Venda a prazo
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
                    placeholder="Digite a entidade devedora"
                    className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                {/* Anexo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Arquivo
                  </Label>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1" />
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">OCR</span>
                      <button
                        type="button"
                        onClick={() => setOcrEnabled(!ocrEnabled)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                          ocrEnabled ? "bg-emerald-500" : "bg-gray-300"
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

                  <div className="flex items-center gap-3">
                    {ocrEnabled && (
                      <Button
                        type="button"
                        onClick={handleOcrScan}
                        className="flex-1 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white rounded-xl font-medium transition-all duration-200"
                      >
                        <Scan className="w-5 h-5 mr-2" />
                        Escanear Documento
                      </Button>
                    )}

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
                      className={`${ocrEnabled ? "flex-1" : "flex-1"} h-12 border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl font-medium transition-all duration-200`}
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

                  {ocrEnabled && showCamera && (
                    <div className="mt-3 p-4 border-2 border-dashed border-emerald-300 rounded-xl bg-emerald-50/50">
                      <div className="text-center">
                        <Camera className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                        <p className="text-sm text-emerald-700 font-medium">Área de Preview da Câmera</p>
                        <p className="text-xs text-emerald-600 mt-1">Funcionalidade em desenvolvimento</p>
                      </div>
                    </div>
                  )}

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
      {remocao.modal}
    </Dialog>
  )
}
