"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Package, Sparkles, Hash } from "lucide-react"
import type { EstoqueItem } from "@/lib/types"
import { EstoqueItemUploader } from "@/components/estoque-item-uploader"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import { useAutomation } from "@/hooks/use-automation"
import { AutomationTriggerHelper } from "@/lib/automation-trigger-helper"

interface EstoqueItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<EstoqueItem, "id">) => void
}

export function EstoqueItemDialog({ open, onOpenChange, onSubmit }: EstoqueItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    precoUnitario: "",
    quantidade: "",
    foto: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const { toast } = useToast()
  const { triggerAutomation } = useAutomation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!formData.nome || !formData.precoUnitario || !formData.quantidade) {
        toast({
          title: "Campos obrigatórios",
          description: "Por favor, preencha todos os campos obrigatórios.",
          variant: "destructive",
        })
        return
      }

      if (Number.parseInt(formData.quantidade) <= 0) {
        toast({
          title: "Quantidade inválida",
          description: "A quantidade deve ser um número positivo.",
          variant: "destructive",
        })
        return
      }

      // Obter usuário atual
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

      let fotoUrl = ""

      // Upload da imagem se fornecida
      if (formData.foto) {
        // Converter base64 para blob se necessário
        let fileToUpload: File | Blob

        if (formData.foto.startsWith("data:")) {
          // É base64, converter para blob
          const response = await fetch(formData.foto)
          fileToUpload = await response.blob()
        } else {
          // Assumir que é um File object
          fileToUpload = formData.foto as any
        }

        const fileName = `produto_${Date.now()}_${Math.random().toString(36).substring(7)}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("produto")
          .upload(fileName, fileToUpload)

        if (uploadError) {
          toast({
            title: "Erro no upload",
            description: "Falha ao fazer upload da imagem. Tente novamente.",
            variant: "destructive",
          })
          return
        }

        // Gerar URL pública
        const {
          data: { publicUrl },
        } = supabase.storage.from("produto").getPublicUrl(uploadData.path)

        fotoUrl = publicUrl
      }

      // Registrar na tabela estoque_items
      const { data: insertData, error: insertError } = await supabase
        .from("estoque_items")
        .insert({
          usuario_id: user.id,
          nome: formData.nome,
          preco_unitario: Number.parseFloat(formData.precoUnitario),
          quantidade_atual: Number.parseInt(formData.quantidade),
          foto: fotoUrl || null,
          categoria: "estoque-itens",
          created_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (insertError) {
        toast({
          title: "Erro ao salvar",
          description: "Falha ao registrar o produto. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      try {
        console.log("[v0] Disparando automação para estoque item criado:", insertData)
        await triggerAutomation(AutomationTriggerHelper.formatTriggerData("estoque", "create", insertData))
        console.log("[v0] Automação de estoque executada com sucesso")
      } catch (automationError) {
        console.error("[v0] Erro na automação de estoque:", automationError)
        // Não bloquear a operação principal se a automação falhar
      }

      // Sucesso
      toast({
        title: "Produto adicionado!",
        description: "O produto foi registrado no estoque com sucesso.",
      })

      // Chamar callback original se necessário
      onSubmit({
        nome: formData.nome,
        precoUnitario: Number.parseFloat(formData.precoUnitario),
        quantidade: Number.parseInt(formData.quantidade),
        foto: fotoUrl || undefined,
      })

      // Reset form
      setFormData({
        nome: "",
        precoUnitario: "",
        quantidade: "",
        foto: "",
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Erro ao adicionar produto:", error)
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
      nome: "",
      precoUnitario: "",
      quantidade: "",
      foto: "",
    })
    onOpenChange(false)
  }

  const handleUploadComplete = (url: string) => {
    setFormData({ ...formData, foto: url })
    toast({
      title: "Upload concluído",
      description: "Imagem do produto enviada com sucesso!",
    })
  }

  const handleUploadError = (error: string) => {
    toast({
      title: "Erro no upload",
      description: error,
      variant: "destructive",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl">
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
                  <h2 className="text-xl font-bold mb-1">Adicionar Produto - Estoque</h2>
                  <p className="text-white/90 text-sm">Configure um novo produto no estoque</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Nome */}
              <div className="space-y-3">
                <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Nome do Produto
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome do produto"
                  required
                  className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              {/* Preço Unitário */}
              <div className="space-y-3">
                <Label htmlFor="precoUnitario" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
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
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12 text-lg font-medium"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">Kz</div>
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
                  className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              {/* Foto do Produto - Novo Componente de Upload */}
              <EstoqueItemUploader onUploadComplete={handleUploadComplete} onUploadError={handleUploadError} />
            </form>
          </div>

          {/* Footer com Botões Modernos */}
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
                {isLoading ? "Adicionando..." : "📦 Adicionar Produto"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
