"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, Building2, Target, Hash, CreditCard, CheckCircle, User, FileText } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"
import { useAutomation } from "@/hooks/use-automation"
import { AutomationTriggerHelper } from "@/lib/automation-trigger-helper"

interface FornecedorTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FornecedorTransactionDialog({ open, onOpenChange }: FornecedorTransactionDialogProps) {
  const [formData, setFormData] = useState({
    fornecedor_id: "",
    tipo: "",
    nome: "",
    descricao: "",
    quantidade: "1",
    valor_unitario: "",
    valor_total: "",
    metodo_pagamento: "",
    status_pagamento: "",
    anexo: null as File | null,
  })
  const [fornecedores, setFornecedores] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const { triggerAutomation } = useAutomation()

  useEffect(() => {
    if (open) {
      loadFornecedores()
    }
  }, [open])

  useEffect(() => {
    const quantidade = Number.parseFloat(formData.quantidade) || 0
    const valorUnitario = Number.parseFloat(formData.valor_unitario) || 0
    const valorTotal = quantidade * valorUnitario
    setFormData((prev) => ({ ...prev, valor_total: valorTotal.toFixed(2) }))
  }, [formData.quantidade, formData.valor_unitario])

  const loadFornecedores = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      console.log("[v0] Carregando fornecedores para usuário:", user.id)

      const { data, error } = await supabase
        .from("fornecedores")
        .select("id, nome, empresa")
        .eq("user_id", user.id)
        .order("nome")

      if (error) {
        console.error("[v0] Erro ao carregar fornecedores:", error)
        toast.error("Erro ao carregar fornecedores: " + error.message)
        return
      }

      console.log("[v0] Fornecedores carregados com sucesso:", data?.length || 0)
      setFornecedores(data || [])
    } catch (error) {
      console.error("[v0] Erro inesperado ao carregar fornecedores:", error)
      toast.error("Erro inesperado ao carregar fornecedores")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !formData.fornecedor_id ||
      !formData.tipo ||
      !formData.nome ||
      !formData.quantidade ||
      !formData.valor_total ||
      !formData.metodo_pagamento ||
      !formData.status_pagamento
    ) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast.error("Usuário não autenticado")
        return
      }

      let anexo_url = ""

      if (formData.anexo) {
        const fileExt = formData.anexo.name.split(".").pop()
        const fileName = `fornecedor-${Date.now()}.${fileExt}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("produto")
          .upload(fileName, formData.anexo)

        if (uploadError) {
          toast.error("Erro ao fazer upload do anexo")
          return
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("produto").getPublicUrl(uploadData.path)

        anexo_url = publicUrl
      }

      const { data: insertData, error: insertError } = await supabase
        .from("fornecedor_transactions")
        .insert({
          usuario_id: user.id,
          fornecedor_id: formData.fornecedor_id,
          data: new Date().toISOString().split("T")[0],
          tipo: formData.tipo,
          nome: formData.nome,
          descricao: formData.descricao || null,
          quantidade: Number.parseInt(formData.quantidade),
          valor_unitario: Number.parseFloat(formData.valor_unitario),
          valor_total: Number.parseFloat(formData.valor_total),
          metodo_pagamento: formData.metodo_pagamento,
          status_pagamento: formData.status_pagamento,
          anexo: anexo_url || null,
        })
        .select()
        .single()

      if (insertError) {
        toast.error("Erro ao registrar transação")
        console.error("Erro ao inserir transação:", insertError)
        return
      }

      try {
        console.log("[v0] Disparando automação para transação fornecedor criada:", insertData)
        await triggerAutomation(AutomationTriggerHelper.formatTriggerData("fornecedores", "create", insertData))
        console.log("[v0] Automação de transação fornecedor executada com sucesso")
      } catch (automationError) {
        console.error("[v0] Erro na automação de transação fornecedor:", automationError)
        // Não bloquear a operação principal se a automação falhar
      }

      toast.success("Transação registrada com sucesso!")

      setFormData({
        fornecedor_id: "",
        tipo: "",
        nome: "",
        descricao: "",
        quantidade: "1",
        valor_unitario: "",
        valor_total: "",
        metodo_pagamento: "",
        status_pagamento: "",
        anexo: null,
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast.error("Erro inesperado ao registrar transação")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      fornecedor_id: "",
      tipo: "",
      nome: "",
      descricao: "",
      quantidade: "1",
      valor_unitario: "",
      valor_total: "",
      metodo_pagamento: "",
      status_pagamento: "",
      anexo: null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Building2 className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Transação - Fornecedor</h2>
                  <p className="text-white/90 text-sm">Adicione uma nova transação com fornecedor</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="fornecedor" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Fornecedor
                  </Label>
                  <Select
                    value={formData.fornecedor_id}
                    onValueChange={(value) => setFormData({ ...formData, fornecedor_id: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o fornecedor" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      {fornecedores.map((fornecedor) => (
                        <SelectItem
                          key={fornecedor.id}
                          value={fornecedor.id}
                          className="hover:bg-orange-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            {fornecedor.nome} {fornecedor.empresa && `- ${fornecedor.empresa}`}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tipo
                  </Label>
                  <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem value="Compra" className="hover:bg-orange-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          Compra
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="Pagamento"
                        className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          Pagamento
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
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Digite o nome"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="descricao" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Descrição (opcional)
                  </Label>
                  <Input
                    id="descricao"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    placeholder="Digite uma descrição"
                    className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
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
                    className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valor_unitario" className="text-sm font-semibold text-gray-800">
                    Valor Unitário
                  </Label>
                  <div className="relative">
                    <Input
                      id="valor_unitario"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valor_unitario}
                      onChange={(e) => setFormData({ ...formData, valor_unitario: e.target.value })}
                      placeholder="0.00"
                      required
                      className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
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
                      value={formData.valor_total}
                      readOnly
                      className="h-12 border-2 border-gray-200 rounded-xl bg-gray-100 pl-4 pr-12 font-semibold text-gray-700"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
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
                    value={formData.metodo_pagamento}
                    onValueChange={(value) => setFormData({ ...formData, metodo_pagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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

                <div className="space-y-3">
                  <Label
                    htmlFor="statusPagamento"
                    className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Status do Pagamento
                  </Label>
                  <Select
                    value={formData.status_pagamento}
                    onValueChange={(value) => setFormData({ ...formData, status_pagamento: value })}
                  >
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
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
                  <Input
                    id="entidadeDevedora"
                    value="Empresa"
                    readOnly
                    className="h-12 border-2 border-gray-200 rounded-xl bg-gray-100 pl-4 pr-12 font-semibold text-gray-700"
                  />
                  <p className="text-xs text-gray-500">Este campo é fixo como "Empresa" para fornecedores</p>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Arquivo
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="anexo"
                      type="file"
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        setFormData({ ...formData, anexo: file || null })
                      }}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("anexo")?.click()}
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 rounded-xl font-medium transition-all duration-200"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Escolher Arquivo
                    </Button>
                    {formData.anexo && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFormData({ ...formData, anexo: null })}
                        className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                  {formData.anexo && (
                    <div className="text-sm text-orange-600 font-medium flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {formData.anexo.name}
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
                className="flex-1 h-12 bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50"
              >
                {isLoading ? "Registrando..." : "🏢 Registrar Transação"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
