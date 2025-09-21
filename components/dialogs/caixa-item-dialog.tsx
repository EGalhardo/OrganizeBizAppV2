"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { CaixaItem } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Upload, X, TrendingUp, Package, Sparkles } from "lucide-react"

interface CaixaItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<CaixaItem, "id">) => void
}

export function CaixaItemDialog({ open, onOpenChange, onSubmit }: CaixaItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    precoUnitario: "",
    foto: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ nome?: string; precoUnitario?: string }>({})
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    let hasErrors = false
    const newErrors: { nome?: string; precoUnitario?: string } = {}

    if (!formData.nome) {
      newErrors.nome = "O nome do item é obrigatório."
      hasErrors = true
    }
    if (!formData.precoUnitario || Number.parseFloat(formData.precoUnitario) <= 0) {
      newErrors.precoUnitario = "O preço unitário deve ser um número positivo."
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
        nome: formData.nome,
        precoUnitario: Number.parseFloat(formData.precoUnitario),
        foto: formData.foto || undefined,
      })
      toast({
        title: "Sucesso!",
        description: "Item adicionado com sucesso.",
      })
      // Reset form
      setFormData({
        nome: "",
        precoUnitario: "",
        foto: "",
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Erro ao adicionar item:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao adicionar o item. Tente novamente.",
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

              {/* Foto */}
              <div className="space-y-3">
                <Label htmlFor="foto" className="text-sm font-semibold text-gray-800">
                  Foto do Item
                </Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Input
                      id="foto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (e) => {
                            setFormData({ ...formData, foto: e.target?.result as string })
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("foto")?.click()}
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl font-medium transition-all duration-200"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Escolher Foto
                    </Button>
                    {formData.foto && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFormData({ ...formData, foto: "" })}
                        className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                  {formData.foto && (
                    <div className="flex justify-center">
                      <img
                        src={formData.foto || "/placeholder.svg"}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-2xl border-2 border-gray-200 shadow-lg"
                      />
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
                {isLoading ? "Adicionando..." : "✨ Adicionar Item"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
