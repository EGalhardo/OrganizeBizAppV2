"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, TrendingUp, Target, Hash, CreditCard, CheckCircle, User, FileText } from "lucide-react"
import type { CaixaTransaction } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { useAutomation } from "@/hooks/use-automation"
import { FormValidator, type ValidationSchema } from "@/lib/form-validation"
import { CalculationEngine } from "@/lib/calculation-engine"
import { ReceiptGenerator } from "@/lib/receipt-generator"

interface CaixaTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<CaixaTransaction, "id" | "data">) => void
}

export function CaixaTransactionDialog({ open, onOpenChange, onSubmit }: CaixaTransactionDialogProps) {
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
  const { triggerAutomation } = useAutomation()

  const validationSchema: ValidationSchema = {
    tipo: { required: true },
    nome: { required: true, minLength: 2, maxLength: 100 },
    quantidade: { required: true, custom: FormValidator.validateQuantity },
    valorTotal: { required: true, custom: FormValidator.validateCurrency },
    metodoPagamento: { required: true },
    statusPagamento: { required: true },
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    const validation = FormValidator.validate(formData, validationSchema)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setIsLoading(false)
      toast({
        title: "Erro de Validação",
        description: "Por favor, corrija os erros no formulário.",
        variant: "destructive",
      })
      return
    }

    const integrityCheck = FormValidator.validateDataIntegrity(formData)
    if (!integrityCheck.isValid) {
      setIsLoading(false)
      toast({
        title: "Dados Suspeitos Detectados",
        description: integrityCheck.errors.join(", "),
        variant: "destructive",
      })
      return
    }

    const calculationResult = CalculationEngine.calculateTransactionTotal(
      Number.parseInt(formData.quantidade),
      Number.parseFloat(formData.valorTotal) / Number.parseInt(formData.quantidade),
    )

    if (!calculationResult.success) {
      setIsLoading(false)
      toast({
        title: "Erro no Cálculo",
        description: calculationResult.error,
        variant: "destructive",
      })
      return
    }

    try {
      const supabase = createClient()

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para registrar transações.",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      let anexoUrl = null
      if (formData.anexo && formData.anexo.startsWith("data:")) {
        const response = await fetch(formData.anexo)
        const blob = await response.blob()

        const timestamp = Date.now()
        const randomId = Math.random().toString(36).substring(2, 15)
        const fileName = `caixa-transaction-${timestamp}-${randomId}.jpg`

        const { data: uploadData, error: uploadError } = await supabase.storage.from("produto").upload(fileName, blob, {
          cacheControl: "3600",
          upsert: false,
        })

        if (uploadError) {
          throw new Error(`Erro no upload do anexo: ${uploadError.message}`)
        }

        const { data: publicUrlData } = supabase.storage.from("produto").getPublicUrl(fileName)

        anexoUrl = publicUrlData.publicUrl
      }

      const { data, error } = await supabase
        .from("caixa_transactions")
        .insert([
          {
            user_id: user.id,
            tipo: formData.tipo,
            nome: formData.nome,
            quantidade: Number.parseInt(formData.quantidade),
            valor_total: calculationResult.result!, // Usando valor calculado
            metodo_pagamento: formData.metodoPagamento,
            status_pagamento: formData.statusPagamento,
            entidade_devedora: formData.entidadeDevedora || null,
            anexo_url: anexoUrl,
          },
        ])
        .select()
        .single()

      if (error) {
        throw new Error(`Erro ao salvar transação: ${error.message}`)
      }

      try {
        const receiptData = {
          id: data.id,
          type: formData.tipo.toLowerCase() as "receita" | "despesa",
          amount: calculationResult.result!,
          description: formData.nome,
          date: new Date().toISOString(),
          paymentMethod: formData.metodoPagamento,
          status: formData.statusPagamento,
          metadata: calculationResult.metadata,
        }

        const receipt = await ReceiptGenerator.generateReceipt(receiptData, { format: "html" })

        if (receipt.success) {
          console.log("[v0] Comprovante gerado com sucesso:", receipt.checksum)
        } else {
          console.warn("[v0] Falha na geração do comprovante:", receipt.error)
        }
      } catch (receiptError) {
        console.error("[v0] Erro na geração do comprovante:", receiptError)
        // Não bloquear a operação principal
      }

      try {
        console.log("[v0] Disparando automação para transação caixa criada:", data)
        const automationData = {
          tipo: formData.tipo === "Receita" ? "entrada" : "saida", // Map to expected values
          valor: calculationResult.result!, // Add missing valor field
          categoria: formData.nome, // Map nome to categoria field
          metodo_pagamento: formData.metodoPagamento,
          status_pagamento: formData.statusPagamento,
          entidade_devedora: formData.entidadeDevedora || null,
          quantidade: Number.parseInt(formData.quantidade),
        }

        await triggerAutomation("caixa", "create", data.id, automationData)
        console.log("[v0] Automação de transação caixa executada com sucesso")
      } catch (automationError) {
        console.error("[v0] Erro na automação de transação caixa:", automationError)
        // Não bloquear a operação principal se a automação falhar
      }

      toast({
        title: "Sucesso!",
        description: "Transação registrada com sucesso e comprovante gerado.",
      })

      await onSubmit({
        tipo: formData.tipo as "Receita" | "Despesa",
        nome: formData.nome,
        quantidade: Number.parseInt(formData.quantidade),
        valorTotal: calculationResult.result!, // Usando valor calculado
        metodoPagamento: formData.metodoPagamento as "Dinheiro" | "Cartão" | "Digital",
        statusPagamento: formData.statusPagamento as "Pago" | "Não Pago",
        entidadeDevedora: formData.entidadeDevedora,
        anexo: anexoUrl || undefined,
      })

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
    } catch (error) {
      console.error("Erro ao registrar transação:", error)
      toast({
        title: "Erro",
        description:
          error instanceof Error ? error.message : "Ocorreu um erro ao registrar a transação. Tente novamente.",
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
      anexo: "",
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] p-0 overflow-hidden border-0 shadow-2xl mx-auto">
        <div className="flex flex-col max-h-[95vh] sm:max-h-[90vh]">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4 sm:p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full -translate-y-12 sm:-translate-y-16 translate-x-12 sm:translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full translate-y-8 sm:translate-y-12 -translate-x-8 sm:-translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                  <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-gray-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold mb-1 truncate">Registrar Transação - Caixa</h2>
                  <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                    Adicione uma nova transação financeira
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-3">
                  <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tipo
                  </Label>
                  <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                    <SelectTrigger className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem
                        value="Receita"
                        className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          Receita
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Despesa"
                        className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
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
                    Nome
                  </Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Digite o nome"
                    required
                    className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base"
                  />
                  {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome}</p>}
                </div>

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
                    className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base"
                  />
                  {errors.quantidade && <p className="text-red-500 text-sm mt-1">{errors.quantidade}</p>}
                </div>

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
                      className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12 text-base"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                  {errors.valorTotal && <p className="text-red-500 text-sm mt-1">{errors.valorTotal}</p>}
                </div>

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
                    <SelectTrigger className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base">
                      <SelectValue placeholder="Selecione o método" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem
                        value="Dinheiro"
                        className="hover:bg-yellow-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          Dinheiro
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Cartão"
                        className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          Cartão
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Digital"
                        className="hover:bg-purple-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          Digital
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.metodoPagamento && <p className="text-red-500 text-sm mt-1">{errors.metodoPagamento}</p>}
                </div>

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
                    <SelectTrigger className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem
                        value="Pago"
                        className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          Pago
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Não Pago"
                        className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer h-12"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          Não Pago
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.statusPagamento && <p className="text-red-500 text-sm mt-1">{errors.statusPagamento}</p>}
                </div>

                <div className="sm:col-span-2 space-y-3">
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
                    className="h-12 sm:h-14 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-base"
                  />
                </div>

                <div className="sm:col-span-2 space-y-3">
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
                      className="flex-1 h-12 sm:h-14 border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl font-medium transition-all duration-200 text-base"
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
                        className="h-12 sm:h-14 w-12 sm:w-14 rounded-xl hover:bg-red-50 hover:text-red-600"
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

          <div className="p-4 sm:p-6 bg-gray-50/50 border-t border-gray-100 flex-shrink-0">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 sm:h-14 border-2 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-xl font-semibold transition-all duration-200 bg-transparent text-base"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                className="flex-1 h-12 sm:h-14 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none text-base"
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
