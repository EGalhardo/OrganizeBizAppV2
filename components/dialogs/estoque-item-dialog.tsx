"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Package, Sparkles } from "lucide-react"
import type { EstoqueItem } from "@/lib/types"
import { EstoqueItemUploader } from "@/components/estoque-item-uploader"
import { useToast } from "@/hooks/use-toast"

interface EstoqueItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<EstoqueItem, "id">) => void
}

export function EstoqueItemDialog({ open, onOpenChange, onSubmit }: EstoqueItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    precoUnitario: "",
    foto: "",
  })

  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nome || !formData.precoUnitario) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    onSubmit({
      nome: formData.nome,
      precoUnitario: Number.parseFloat(formData.precoUnitario),
      foto: formData.foto || undefined,
    })

    // Reset form
    setFormData({
      nome: "",
      precoUnitario: "",
      foto: "",
    })

    onOpenChange(false)
  }

  const handleCancel = () => {
    setFormData({
      nome: "",
      precoUnitario: "",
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
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                📦 Adicionar Produto
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
