"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, User, Phone, FileText, Mail } from "lucide-react"
import type { ClienteItem } from "@/lib/types"
import { ClienteUploader } from "@/components/cliente-uploader"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"
import { useAutomation } from "@/hooks/use-automation"
import { AutomationTriggerHelper } from "@/lib/automation-trigger-helper"

interface ClienteItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<ClienteItem, "id">) => void
}

export function ClienteItemDialog({ open, onOpenChange, onSubmit }: ClienteItemDialogProps) {
  const [formData, setFormData] = useState({
    nome: "",
    contacto: "",
    email: "",
    nif: "",
    foto: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const { triggerAutomation } = useAutomation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nome || !formData.contacto || !formData.email) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        toast.error("Erro ao obter usuário atual")
        return
      }

      let foto_url = ""

      if (formData.foto) {
        const file = formData.foto as any

        if (file instanceof File) {
          const fileExt = file.name.split(".").pop()
          const fileName = `${Date.now()}.${fileExt}`

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from("profile-image-url")
            .upload(fileName, file)

          if (uploadError) {
            toast.error("Erro ao fazer upload da imagem")
            return
          }

          const {
            data: { publicUrl },
          } = supabase.storage.from("profile-image-url").getPublicUrl(uploadData.path)

          foto_url = publicUrl
        } else if (typeof formData.foto === "string" && formData.foto.startsWith("http")) {
          foto_url = formData.foto
        }
      }

      const { data: insertData, error: insertError } = await supabase
        .from("clientes")
        .insert({
          usuario_id: user.id,
          nome: formData.nome,
          telefone: formData.contacto,
          email: formData.email,
          nif: formData.nif || null,
          foto: foto_url || null,
          created_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (insertError) {
        toast.error("Erro ao registrar cliente")
        console.error("Erro ao inserir cliente:", insertError)
        return
      }

      try {
        console.log("[v0] Disparando automação para cliente criado:", insertData)
        await triggerAutomation(AutomationTriggerHelper.formatTriggerData("clientes", "create", insertData))
        console.log("[v0] Automação de cliente executada com sucesso")
      } catch (automationError) {
        console.error("[v0] Erro na automação de cliente:", automationError)
      }

      toast.success("Cliente adicionado com sucesso!")

      onSubmit({
        nome: formData.nome,
        contacto: formData.contacto,
        email: formData.email,
        nif: formData.nif,
        foto: foto_url || undefined,
      })

      setFormData({
        nome: "",
        contacto: "",
        email: "",
        nif: "",
        foto: "",
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Erro inesperado:", error)
      toast.error("Erro inesperado ao adicionar cliente")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      nome: "",
      contacto: "",
      email: "",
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
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Users className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Adicionar Cliente</h2>
                  <p className="text-white/90 text-sm">Configure um novo cliente no sistema</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-3">
                <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nome do Cliente
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome do cliente"
                  required
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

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
                  disabled={isLoading}
                  maxLength={9}
                  pattern="[0-9]{9}"
                  className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Digite o email do cliente"
                  required
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="nif" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  NIF (opcional)
                </Label>
                <Input
                  id="nif"
                  value={formData.nif}
                  onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                  placeholder="Digite o NIF"
                  disabled={isLoading}
                  maxLength={14}
                  pattern="[0-9]{12}[A-Z]{2}"
                  className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors text-lg font-medium"
                />
              </div>

              <ClienteUploader onUploadComplete={handleUploadComplete} currentUrl={formData.foto} />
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
                className="flex-1 h-12 bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? "Adicionando..." : "👤 Adicionar Cliente"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
