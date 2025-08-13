"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building2, User, Phone, FileText } from "lucide-react"
import type { FornecedorItem } from "@/lib/types"
import { FornecedorUploader } from "@/components/fornecedor-uploader"

interface FornecedorItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<FornecedorItem, "id">) => void
}

export function FornecedorItemDialog({ open, onOpenChange, onSubmit }: FornecedorItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    contacto: "",
    nif: "",
    foto: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nome || !formData.contacto || !formData.nif) {
      return
    }

    onSubmit({
      nome: formData.nome,
      contacto: formData.contacto,
      nif: formData.nif,
      foto: formData.foto || undefined,
    })

    // Reset form
    setFormData({
      nome: "",
      contacto: "",
      nif: "",
      foto: "",
    })

    onOpenChange(false)
  }

  const handleCancel = () => {
    setFormData({
      nome: "",
      contacto: "",
      nif: "",
      foto: "",
    })
    onOpenChange(false)
  }

  const handleUploadComplete = (url: string) => {
    setFormData({ ...formData, foto: url })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Building2 className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Adicionar Fornecedor</h2>
                  <p className="text-white/90 text-sm">Configure um novo fornecedor no sistema</p>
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
                  <User className="w-4 h-4" />
                  Nome do Fornecedor
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome do fornecedor"
                  required
                  className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              {/* Contacto */}
              <div className="space-y-3">
                <Label htmlFor="contacto" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Contacto
                </Label>
                <Input
                  id="contacto"
                  value={formData.contacto}
                  onChange={(e) => setFormData({ ...formData, contacto: e.target.value })}
                  placeholder="Digite o contacto"
                  required
                  className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                  maxLength={9}
                  pattern="[0-9]{9}"
                />
              </div>

              {/* NIF */}
              <div className="space-y-3">
                <Label htmlFor="nif" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  NIF
                </Label>
                <Input
                  id="nif"
                  value={formData.nif}
                  onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                  placeholder="Digite o NIF"
                  required
                  className="h-12 border-2 border-gray-200 focus:border-orange-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                  maxLength={14}
                  pattern="[0-9]{12}[A-Z]{2}"
                />
              </div>

              {/* Foto do Fornecedor */}
              <FornecedorUploader onUploadComplete={handleUploadComplete} currentUrl={formData.foto} />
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
                className="flex-1 h-12 bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                🏢 Adicionar Fornecedor
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
