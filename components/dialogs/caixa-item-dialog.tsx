"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { CaixaItem } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { TrendingUp, Package, Sparkles, Hash } from "lucide-react"
import { CaixaItemUploader } from "@/components/caixa-item-uploader"
import { supabase } from "@/lib/supabase"
import { useAutomation } from "@/hooks/use-automation"
import { AutomationTriggerHelper } from "@/lib/automation-trigger-helper"

interface CaixaItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<CaixaItem, "id">) => void
}

export function CaixaItemDialog({ open, onOpenChange, onSubmit }: CaixaItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    precoUnitario: "",
    quantidade: "",
    foto: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ nome?: string; precoUnitario?: string; quantidade?: string }>({})
  const { toast } = useToast()
  const { triggerAutomation } = useAutomation()

  const handleUploadComplete = (url: string) => {
    setFormData({ ...formData, foto: url })
  }

  const handleUploadError = (error: string) => {
    toast({
      title: "Erro no Upload",
      description: error,
      variant: "destructive",
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    let hasErrors = false
    const newErrors: { nome?: string; precoUnitario?: string; quantidade?: string } = {}

    if (!formData.nome) {
      newErrors.nome = "O nome do item é obrigatório."
      hasErrors = true
    }
    if (!formData.precoUnitario || Number.parseFloat(formData.precoUnitario) <= 0) {
      newErrors.precoUnitario = "O preço unitário deve ser um número positivo."
      hasErrors = true
    }
    if (!formData.quantidade || Number.parseInt(formData.quantidade) <= 0) {
      newErrors.quantidade = "A quantidade deve ser um número positivo."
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
      // Obter usuário atual
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para adicionar itens.",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      let fotoUrl = formData.foto

      // Se há uma foto selecionada, fazer upload para o bucket "produto"
      if (formData.foto && formData.foto.startsWith("blob:")) {
        // Converter blob URL para arquivo
        const response = await fetch(formData.foto)
        const blob = await response.blob()

        // Gerar nome único para o arquivo
        const timestamp = Date.now()
        const randomId = Math.random().toString(36).substring(2, 15)
        const fileName = `caixa-item-${timestamp}-${randomId}.jpg`

        // Upload para o bucket "produto"
        const { data: uploadData, error: uploadError } = await supabase.storage.from("produto").upload(fileName, blob, {
          cacheControl: "3600",
          upsert: false,
        })

        if (uploadError) {
          throw new Error(`Erro no upload da imagem: ${uploadError.message}`)
        }

        // Obter URL pública da imagem
        const { data: publicUrlData } = supabase.storage.from("produto").getPublicUrl(fileName)

        fotoUrl = publicUrlData.publicUrl
      }

      // Registrar na tabela caixa_items
      const { data, error } = await supabase
        .from("caixa_items")
        .insert([
          {
            usuario_id: user.id,
            nome: formData.nome,
            preco_unitario: Number.parseFloat(formData.precoUnitario),
            quantidade: Number.parseInt(formData.quantidade),
            foto_url: fotoUrl || null,
            categoria: "caixa-itens",
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single()

      if (error) {
        throw new Error(`Erro ao salvar item: ${error.message}`)
      }

      try {
        console.log("[v0] Disparando automação para novo item do caixa:", data)
        const triggerData = AutomationTriggerHelper.formatTriggerData("caixa", "create", {
          id: data.id,
          nome: data.nome,
          preco_unitario: data.preco_unitario,
          quantidade: data.quantidade,
          foto_url: data.foto_url,
          usuario_id: data.usuario_id,
          created_at: data.created_at,
        })

        await triggerAutomation(triggerData)
        console.log("[v0] Automação disparada com sucesso para item do caixa")
      } catch (automationError) {
        console.error("[v0] Erro na automação (não afeta operação principal):", automationError)
        // Não quebrar a operação principal se a automação falhar
      }

      toast({
        title: "Sucesso!",
        description: "Item adicionado com sucesso.",
      })

      // Chamar callback original se necessário
      await onSubmit({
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
      console.error("Erro ao adicionar item:", error)
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Ocorreu um erro ao adicionar o item. Tente novamente.",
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl">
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
                  <h2 className="text-xl font-bold mb-1">Adicionar Item - Caixa</h2>
                  <p className="text-white/90 text-sm">Configure um novo item para o caixa</p>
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
                  Nome do Item
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome do item"
                  required
                  className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
                {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome}</p>}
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
                    className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12 text-lg font-medium"
                  />
                  {errors.precoUnitario && <p className="text-red-500 text-sm mt-1">{errors.precoUnitario}</p>}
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
                  className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
                {errors.quantidade && <p className="text-red-500 text-sm mt-1">{errors.quantidade}</p>}
              </div>

              {/* Foto do Item - Novo Componente de Upload */}
              <CaixaItemUploader onUploadComplete={handleUploadComplete} onUploadError={handleUploadError} />
            </form>
          </div>

          {/* Footer com Botões Modernos */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                className="flex-1 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
                disabled={isLoading}
              >
                {isLoading ? "Adicionando..." : "✨ Adicionar Item"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
