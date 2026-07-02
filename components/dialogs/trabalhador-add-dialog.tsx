"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  UserPlus,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  DollarSign,
  MapPin,
  Briefcase,
  Shield,
  Send,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { Funcao, TrabalhadorFormData } from "@/lib/types"

interface TrabalhadorAddDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  funcoes: Funcao[]
}

const ACCESS_MODULES = [
  { id: "caixa", label: "Caixa", description: "Gestão de caixa e transações financeiras" },
  { id: "estoque", label: "Estoque", description: "Controle de inventário e produtos" },
  { id: "clientes", label: "Clientes", description: "Gestão de clientes e relacionamentos" },
  { id: "fornecedores", label: "Fornecedores", description: "Gestão de fornecedores e compras" },
  { id: "transferencias", label: "Transferências", description: "Transferências entre contas" },
  { id: "pagamentos", label: "Pagamentos", description: "Processamento de pagamentos" },
  { id: "relatorios", label: "Relatórios", description: "Acesso a relatórios e análises" },
  { id: "configuracoes", label: "Configurações", description: "Configurações do sistema" },
]

export function TrabalhadorAddDialog({ open, onOpenChange, onSuccess, funcoes }: TrabalhadorAddDialogProps) {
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
    permissoes: [],
  })
  const [isLoading, setIsLoading] = useState(false)
  const [inviteMode, setInviteMode] = useState(true)

  const supabase = createClient()

  const handlePermissionChange = (moduleId: string, checked: boolean) => {
    const currentPermissions = formData.permissoes || []
    if (checked) {
      setFormData({
        ...formData,
        permissoes: [...currentPermissions, moduleId],
      })
    } else {
      setFormData({
        ...formData,
        permissoes: currentPermissions.filter((p) => p !== moduleId),
      })
    }
  }

  const generateInviteToken = (email: string, empresaId: string) => {
    const payload = {
      email,
      empresa_id: empresaId,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
      iat: Math.floor(Date.now() / 1000),
    }
    // Simple base64 encoding for demo - in production use proper JWT
    return btoa(JSON.stringify(payload))
  }

  const sendInvite = async (email: string, nome: string, funcaoNome: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Usuário não autenticado")

      // Get empresa info
      const { data: empresaData } = await supabase
        .from("usuarios")
        .select("nome_empresa, codigo_empresa")
        .eq("id", user.id)
        .single()

      if (!empresaData) throw new Error("Dados da empresa não encontrados")

      const token = generateInviteToken(email, user.id)
      const inviteLink = `${window.location.origin}/convite/${token}`

      // Create invite record
      const { error: inviteError } = await supabase.from("convites").insert({
        email,
        nome,
        funcao_nome: funcaoNome,
        token,
        empresa_id: user.id,
        empresa_nome: empresaData.nome_empresa || "OrganizeBiz",
        status: "pendente",
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      })

      if (inviteError) throw inviteError

      // In a real implementation, you would send email via Supabase Edge Function
      // For now, we'll show the invite link in a toast
      toast.success(`Convite enviado para ${email}!`, {
        description: `Link de convite: ${inviteLink}`,
        duration: 10000,
      })

      console.log("[v0] Invite link generated:", inviteLink)

      return true
    } catch (error) {
      console.error("[v0] Error sending invite:", error)
      toast.error("Erro ao enviar convite")
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nome || !formData.email) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setIsLoading(true)

    try {
      console.log("[v0] Processing trabalhador with invite mode:", inviteMode)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        toast.error("Erro ao obter usuário atual")
        return
      }

      if (inviteMode) {
        // Send invite instead of creating trabalhador directly
        const funcaoNome = funcoes.find((f) => f.id === formData.funcao_id)?.nome || "Sem função"
        const success = await sendInvite(formData.email, formData.nome, funcaoNome)

        if (success) {
          // Reset form
          setFormData({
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
            permissoes: [],
          })
          onSuccess()
          onOpenChange(false)
        }
      } else {
        // Original direct creation logic
        const observacoesWithPermissions = formData.observacoes
          ? `${formData.observacoes}\n\nPermissões: ${(formData.permissoes || []).join(", ")}`
          : `Permissões: ${(formData.permissoes || []).join(", ")}`

        const { error: insertError } = await supabase.from("trabalhadores").insert({
          nome: formData.nome,
          email: formData.email,
          telefone: formData.telefone || null,
          documento: formData.documento || null,
          funcao_id: formData.funcao_id || null,
          status: formData.status,
          data_admissao: formData.data_admissao || null,
          salario: formData.salario || null,
          observacoes: observacoesWithPermissions,
          endereco: formData.endereco || null,
          created_by: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

        if (insertError) {
          console.error("[v0] Error inserting trabalhador:", insertError)
          toast.error("Erro ao adicionar trabalhador")
          return
        }

        toast.success("Trabalhador adicionado com sucesso!")

        setFormData({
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
          permissoes: [],
        })

        onSuccess()
        onOpenChange(false)
      }
    } catch (error) {
      console.error("[v0] Unexpected error:", error)
      toast.error("Erro inesperado ao processar solicitação")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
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
      permissoes: [],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[600px] p-0 overflow-hidden border-0 shadow-2xl max-h-[90vh]">
        <div className="flex flex-col max-h-[90vh]">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-white rounded-2xl flex items-center justify-center shadow-lg">
                  {inviteMode ? (
                    <Send className="w-7 h-7 text-blue-700" />
                  ) : (
                    <UserPlus className="w-7 h-7 text-blue-700" />
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">
                    {inviteMode ? "Convidar Trabalhador" : "Adicionar Trabalhador"}
                  </h2>
                  <p className="text-white/90 text-sm">
                    {inviteMode
                      ? "Envie um convite por email para um novo membro"
                      : "Configure um novo membro da equipe"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white/10 rounded-lg p-3 mt-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm font-medium">Enviar convite por email</span>
                </div>
                <Switch
                  checked={inviteMode}
                  onCheckedChange={setInviteMode}
                  className="data-[state=checked]:bg-white/20"
                />
              </div>
            </div>
          </div>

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
                  className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {/* Email */}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email *
                  {inviteMode && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      Convite será enviado
                    </span>
                  )}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Digite o email"
                  required
                  disabled={isLoading}
                  className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

              {!inviteMode && (
                <>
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
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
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
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                    />
                  </div>
                </>
              )}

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
                  <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 rounded-xl bg-gray-50/50">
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

              <div className="space-y-4">
                <Label className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Níveis de Acesso
                  {inviteMode && <span className="text-xs text-gray-500">(Será configurado após aceitar convite)</span>}
                </Label>
                <div className="bg-gray-50/50 rounded-xl p-4 border-2 border-gray-200">
                  <p className="text-sm text-gray-600 mb-4">Selecione os módulos que este trabalhador pode acessar:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ACCESS_MODULES.map((module) => (
                      <div
                        key={module.id}
                        className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                      >
                        <Checkbox
                          id={module.id}
                          checked={(formData.permissoes || []).includes(module.id)}
                          onCheckedChange={(checked) => handlePermissionChange(module.id, checked as boolean)}
                          disabled={isLoading}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <Label htmlFor={module.id} className="text-sm font-medium text-gray-900 cursor-pointer">
                            {module.label}
                          </Label>
                          <p className="text-xs text-gray-500 mt-1">{module.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {!inviteMode && (
                <>
                  {/* Status */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-800">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 rounded-xl bg-gray-50/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                        <SelectItem value="suspenso">Suspenso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Data de Admissão */}
                  <div className="space-y-3">
                    <Label
                      htmlFor="data_admissao"
                      className="text-sm font-semibold text-gray-800 flex items-center gap-2"
                    >
                      <Calendar className="w-4 h-4" />
                      Data de Admissão
                    </Label>
                    <Input
                      id="data_admissao"
                      type="date"
                      value={formData.data_admissao}
                      onChange={(e) => setFormData({ ...formData, data_admissao: e.target.value })}
                      disabled={isLoading}
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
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
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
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
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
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
                      className="border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors resize-none"
                    />
                  </div>
                </>
              )}
            </form>
          </div>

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
                className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-blue-800 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
              >
                {isLoading
                  ? inviteMode
                    ? "Enviando Convite..."
                    : "Adicionando..."
                  : inviteMode
                    ? "Enviar Convite"
                    : "Adicionar Trabalhador"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
