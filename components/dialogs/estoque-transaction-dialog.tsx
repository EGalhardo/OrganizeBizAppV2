"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, Package, Target, Hash, FileText, CheckCircle } from "lucide-react"
import type { EstoqueTransaction } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import { useAutomation } from "@/hooks/use-automation"

interface EstoqueTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<EstoqueTransaction, "id" | "data">) => void
}

export function EstoqueTransactionDialog({ open, onOpenChange, onSubmit }: EstoqueTransactionDialogProps) {
  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "",
    valorTotal: "",
    anexo: "",
    observacoes: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const { triggerAutomation } = useAutomation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!formData.tipo || !formData.nome || !formData.quantidade || !formData.valorTotal) {
        toast({
          title: "Campos obrigatórios",
          description: "Por favor, preencha todos os campos obrigatórios.",
          variant: "destructive",
        })
        return
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        toast({
          title: "Erro de autenticação",
          description: "Usuário não autenticado. Faça login novamente.",
          variant: "destructive",
        })
        return
      }

      let anexoUrl = ""

      if (formData.anexo) {
        let fileToUpload: File | Blob

        if (formData.anexo.startsWith("data:")) {
          const response = await fetch(formData.anexo)
          fileToUpload = await response.blob()
        } else {
          fileToUpload = formData.anexo as any
        }

        const fileName = `estoque_${Date.now()}_${Math.random().toString(36).substring(7)}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("produto")
          .upload(fileName, fileToUpload)

        if (uploadError) {
          toast({
            title: "Erro no upload",
            description: "Falha ao fazer upload do anexo. Tente novamente.",
            variant: "destructive",
          })
          return
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("produto").getPublicUrl(uploadData.path)
        anexoUrl = publicUrl
      }

      const { data: insertData, error: insertError } = await supabase
        .from("estoque_transactions")
        .insert({
          user_id: user.id,
          tipo: formData.tipo,
          nome: formData.nome,
          quantidade: Number.parseInt(formData.quantidade),
          valor_total: Number.parseFloat(formData.valorTotal),
          anexo_url: anexoUrl || null,
          observacoes: formData.observacoes || null,
        })
        .select()
        .single()

      if (insertError) {
        console.error("Erro ao inserir transação:", insertError)
        toast({
          title: "Erro ao salvar",
          description: "Falha ao registrar a movimentação. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      try {
        console.log("[v0] Disparando automação para transação estoque criada:", insertData)
        await triggerAutomation("estoque", "create", insertData.id, {
          produto: insertData.nome,
          quantidade: insertData.quantidade,
          tipo_movimentacao: insertData.tipo === "EntradaStock" ? "entrada" : "saida",
          valor_unitario: insertData.valor_total / insertData.quantidade,
          valor_total: insertData.valor_total,
          observacoes: insertData.observacoes || "create de estoque",
          data_transacao: new Date().toISOString(),
        })
        console.log("[v0] Automação de transação estoque executada com sucesso")
      } catch (automationError) {
        console.error("[v0] Erro na automação de transação estoque:", automationError)
        // Não bloquear a operação principal se a automação falhar
      }

      toast({
        title: "Movimentação registrada!",
        description: `${formData.tipo} de ${formData.nome} foi registrada com sucesso.`,
      })

      onSubmit({
        tipo: formData.tipo as "EntradaStock" | "SaidaStock",
        nome: formData.nome,
        quantidade: Number.parseInt(formData.quantidade),
        valorTotal: Number.parseFloat(formData.valorTotal),
        anexo: anexoUrl || undefined,
      })

      setFormData({
        tipo: "",
        nome: "",
        quantidade: "",
        valorTotal: "",
        anexo: "",
        observacoes: "",
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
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
      anexo: "",
      observacoes: "",
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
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

          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    Nome do Produto
                  </Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Digite o nome do produto"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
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
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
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
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="observacoes" className="text-sm font-semibold text-gray-800">
                    Observações (Opcional)
                  </Label>
                  <Input
                    id="observacoes"
                    value={formData.observacoes}
                    onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                    placeholder="Adicione observações sobre esta movimentação"
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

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

          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isLoading}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? "Registrando..." : "📦 Registrar Movimentação"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
