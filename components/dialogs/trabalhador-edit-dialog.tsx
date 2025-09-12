"use client"

import type React from "react"
import { supabase } from "@/lib/supabase"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Edit, User, Mail, Phone, FileText, Calendar, DollarSign, MapPin, Briefcase } from "lucide-react"
import { toast } from "sonner"
import type { Trabalhador, Funcao, TrabalhadorFormData } from "@/lib/types"

interface TrabalhadorEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trabalhador: Trabalhador
  onSuccess: () => void
  funcoes: Funcao[]
}

export function TrabalhadorEditDialog({
  open,
  onOpenChange,
  trabalhador,
  onSuccess,
  funcoes,
}: TrabalhadorEditDialogProps) {
  const [formData, setFormData] = useState<TrabalhadorFormData>({
    nome: "",
    email: "",
    telefone: "",
    documento: "",
    funcao_id: "",
    status: "ativo",
    data_admissao: "",
    salario: 0,
    observacoes: "",
    endereco: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (trabalhador && open) {
      setFormData({
        nome: trabalhador.nome || "",
        email: trabalhador.email || "",
        telefone: trabalhador.telefone || "",
        documento: trabalhador.documento || "",
        funcao_id: trabalhador.funcao_id || "",
        status: trabalhador.status,
        data_admissao: trabalhador.data_admissao || "",
        salario: trabalhador.salario || 0,
        observacoes: trabalhador.observacoes || "",
        endereco: trabalhador.endereco || "",
      })
    }
  }, [trabalhador, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nome || !formData.email) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setIsLoading(true)

    try {
      console.log("[v0] Updating trabalhador with data:", formData)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        toast.error("Erro ao obter usuário atual")
        return
      }

      const { error: updateError } = await supabase
        .from("trabalhadores")
        .update({
          nome: formData.nome,
          email: formData.email,
          telefone: formData.telefone || null,
          documento: formData.documento || null,
          funcao_id: formData.funcao_id || null,
          status: formData.status,
          data_admissao: formData.data_admissao || null,
          salario: formData.salario || null,
          observacoes: formData.observacoes || null,
          endereco: formData.endereco || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", trabalhador.id)

      if (updateError) {
        console.error("[v0] Error updating trabalhador:", updateError)
        toast.error("Erro ao atualizar trabalhador")
        return
      }

      toast.success("Trabalhador atualizado com sucesso!")
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Unexpected error:", error)
      toast.error("Erro inesperado ao atualizar trabalhador")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl max-h-[90vh]">
        <div className="flex flex-col max-h-[90vh]">
          <div className="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-green-100 to-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Edit className="w-7 h-7 text-green-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Editar Trabalhador</h2>
                  <p className="text-white/90 text-sm">Atualize as informações do membro da equipe</p>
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
                  Nome Completo *
                </Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome completo"
                  required
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Email */}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Digite o email"
                  required
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Telefone */}
              <div className="space-y-3">
                <Label htmlFor="telefone" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefone
                </Label>
                <Input
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="Digite o telefone"
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Documento */}
              <div className="space-y-3">
                <Label htmlFor="documento" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Documento (BI/Passaporte)
                </Label>
                <Input
                  id="documento"
                  value={formData.documento}
                  onChange={(e) => setFormData({ ...formData, documento: e.target.value })}
                  placeholder="Digite o número do documento"
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Função */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Função
                </Label>
                <Select
                  value={formData.funcao_id}
                  onValueChange={(value) => setFormData({ ...formData, funcao_id: value })}
                >
                  <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-xl bg-gray-50/50">
                    <SelectValue placeholder="Selecione uma função" />
                  </SelectTrigger>
                  <SelectContent>
                    {funcoes.map((funcao) => (
                      <SelectItem key={funcao.id} value={funcao.id}>
                        {funcao.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-800">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-xl bg-gray-50/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="inativo">Inativo</SelectItem>
                    <SelectItem value="suspenso">Suspenso</SelectItem>
                    <SelectItem value="demitido">Demitido</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Data de Admissão */}
              <div className="space-y-3">
                <Label htmlFor="data_admissao" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Data de Admissão
                </Label>
                <Input
                  id="data_admissao"
                  type="date"
                  value={formData.data_admissao}
                  onChange={(e) => setFormData({ ...formData, data_admissao: e.target.value })}
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Salário */}
              <div className="space-y-3">
                <Label htmlFor="salario" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Salário (Kz)
                </Label>
                <Input
                  id="salario"
                  type="number"
                  value={formData.salario || ""}
                  onChange={(e) => setFormData({ ...formData, salario: Number(e.target.value) })}
                  placeholder="Digite o salário"
                  disabled={isLoading}
                  min="0"
                  step="1000"
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Endereço */}
              <div className="space-y-3">
                <Label htmlFor="endereco" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Endereço
                </Label>
                <Input
                  id="endereco"
                  value={formData.endereco}
                  onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                  placeholder="Digite o endereço"
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Observações */}
              <div className="space-y-3">
                <Label htmlFor="observacoes" className="text-sm font-semibold text-gray-800">
                  Observações
                </Label>
                <Textarea
                  id="observacoes"
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  placeholder="Observações adicionais..."
                  disabled={isLoading}
                  rows={3}
                  className="border-2 border-gray-200 focus:border-green-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors resize-none"
                />
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isLoading}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 h-12 bg-gradient-to-r from-green-600 to-green-800 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? "Atualizando..." : "Atualizar Trabalhador"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
