"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, XCircle, Clock, DollarSign, FileText, AlertTriangle } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabase"
import { authService } from "@/lib/database"
import type { Orcamento } from "@/lib/types"

interface OrcamentoApprovalDialogProps {
  isOpen: boolean
  onClose: () => void
  orcamento: Orcamento
  onStatusUpdate: (updatedOrcamento: Orcamento) => void
}

export function OrcamentoApprovalDialog({ isOpen, onClose, orcamento, onStatusUpdate }: OrcamentoApprovalDialogProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [comentario, setComentario] = useState("")
  const [selectedAction, setSelectedAction] = useState<string>("")

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "rascunho":
        return "bg-gray-100 text-gray-800"
      case "pendente":
        return "bg-blue-100 text-blue-800"
      case "aprovado":
        return "bg-green-100 text-green-800"
      case "rejeitado":
        return "bg-red-100 text-red-800"
      case "convertido":
        return "bg-purple-100 text-purple-800"
      case "expirado":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "aprovar":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "rejeitar":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "converter":
        return <DollarSign className="h-5 w-5 text-purple-600" />
      case "enviar":
        return <Clock className="h-5 w-5 text-blue-600" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const getAvailableActions = () => {
    const actions = []

    switch (orcamento.status) {
      case "rascunho":
        actions.push({ value: "enviar", label: "Enviar para Aprovação", description: "Marcar como pendente" })
        break
      case "pendente":
        actions.push(
          { value: "aprovar", label: "Aprovar Orçamento", description: "Aprovar e disponibilizar para conversão" },
          { value: "rejeitar", label: "Rejeitar Orçamento", description: "Rejeitar com motivo" },
        )
        break
      case "aprovado":
        actions.push({ value: "converter", label: "Converter em Venda", description: "Gerar entrada no caixa" })
        break
    }

    return actions
  }

  const handleApproval = async () => {
    if (!selectedAction) {
      toast({
        title: "Ação Necessária",
        description: "Selecione uma ação para continuar.",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)
      console.log("[v0] Processing approval action:", selectedAction)

      const user = await authService.getCurrentUser()
      if (!user) {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para realizar esta ação.",
          variant: "destructive",
        })
        return
      }

      let newStatus = orcamento.status

      switch (selectedAction) {
        case "enviar":
          newStatus = "pendente"
          break
        case "aprovar":
          newStatus = "aprovado"
          break
        case "rejeitar":
          newStatus = "rejeitado"
          break
        case "converter":
          newStatus = "convertido"
          break
      }

      // Create approval record
      const approvalData = {
        orcamento_id: orcamento.id,
        aprovador_id: user.id,
        status_anterior: orcamento.status,
        status_novo: newStatus,
        comentario: comentario.trim() || null,
        data_aprovacao: new Date().toISOString(),
      }

      const { error: approvalError } = await supabase.from("orcamento_aprovacao").insert(approvalData)

      if (approvalError) {
        console.error("[v0] Error creating approval record:", approvalError)
        throw approvalError
      }

      // Update budget status
      const { error: updateError } = await supabase
        .from("orcamentos")
        .update({
          status: newStatus,
          data_atualizacao: new Date().toISOString(),
          updated_by: user.id,
        })
        .eq("id", orcamento.id)

      if (updateError) {
        console.error("[v0] Error updating budget status:", updateError)
        throw updateError
      }

      // If converting to sale, create cash entry
      if (selectedAction === "converter") {
        const caixaData = {
          usuario_id: user.id,
          descricao: `Venda - Orçamento ${orcamento.numero_orcamento} - ${orcamento.cliente_nome}`,
          valor: orcamento.total,
          tipo: "entrada" as const,
          categoria: "Vendas",
          data_transacao: new Date().toISOString().split("T")[0],
        }

        const { error: caixaError } = await supabase.from("caixa").insert(caixaData)

        if (caixaError) {
          console.error("[v0] Error creating cash entry:", caixaError)
          // Don't fail the conversion if cash entry fails, just warn
          toast({
            title: "Aviso",
            description: "Orçamento convertido, mas não foi possível criar entrada no caixa automaticamente.",
            variant: "destructive",
          })
        }
      }

      // Create history record
      const historyData = {
        orcamento_id: orcamento.id,
        versao: 1,
        alteracao_tipo: selectedAction,
        alteracao_descricao: `${selectedAction} - ${comentario || "Sem comentários"}`,
        dados_anteriores: { status: orcamento.status },
        dados_novos: { status: newStatus },
        user_id: user.id,
      }

      const { error: historyError } = await supabase.from("orcamento_historico").insert(historyData)

      if (historyError) {
        console.error("[v0] Error creating history record:", historyError)
        // Don't fail if history creation fails
      }

      // Update local state
      const updatedOrcamento = { ...orcamento, status: newStatus as any }
      onStatusUpdate(updatedOrcamento)
      onClose()

      const actionMessages = {
        enviar: "Orçamento enviado para aprovação!",
        aprovar: "Orçamento aprovado com sucesso!",
        rejeitar: "Orçamento rejeitado.",
        converter: "Orçamento convertido em venda!",
      }

      toast({
        title: "Ação Concluída!",
        description: actionMessages[selectedAction as keyof typeof actionMessages],
      })
    } catch (error) {
      console.error("[v0] Error in handleApproval:", error)
      toast({
        title: "Erro na Operação",
        description: "Não foi possível completar a ação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const availableActions = getAvailableActions()

  if (availableActions.length === 0) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Nenhuma Ação Disponível
            </DialogTitle>
            <DialogDescription>Este orçamento não possui ações disponíveis no status atual.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={onClose}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Gerenciar Orçamento
          </DialogTitle>
          <DialogDescription>Selecione uma ação para o orçamento {orcamento.numero_orcamento}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <h3 className="font-semibold">{orcamento.cliente_nome}</h3>
              <p className="text-sm text-muted-foreground">{orcamento.numero_orcamento}</p>
              <p className="text-lg font-bold text-primary">{formatCurrency(orcamento.total)}</p>
            </div>
            <Badge className={getStatusColor(orcamento.status)}>
              {orcamento.status.charAt(0).toUpperCase() + orcamento.status.slice(1)}
            </Badge>
          </div>

          <Separator />

          <div className="space-y-4">
            <Label className="text-base font-semibold">Ações Disponíveis</Label>
            <div className="grid gap-3">
              {availableActions.map((action) => (
                <div
                  key={action.value}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedAction === action.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setSelectedAction(action.value)}
                >
                  <div className="flex items-center gap-3">
                    {getActionIcon(action.value)}
                    <div>
                      <p className="font-medium">{action.label}</p>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comentario">
              Comentário {selectedAction === "rejeitar" ? "(obrigatório)" : "(opcional)"}
            </Label>
            <Textarea
              id="comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder={
                selectedAction === "rejeitar"
                  ? "Explique o motivo da rejeição..."
                  : "Adicione um comentário sobre esta ação..."
              }
              rows={3}
            />
          </div>

          {selectedAction === "converter" && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <p className="font-semibold text-green-800">Conversão em Venda</p>
              </div>
              <p className="text-sm text-green-700">
                Será criada uma entrada no caixa de <strong>{formatCurrency(orcamento.total)}</strong> na categoria
                "Vendas".
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            onClick={handleApproval}
            disabled={loading || !selectedAction || (selectedAction === "rejeitar" && !comentario.trim())}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processando...
              </>
            ) : (
              <>
                {getActionIcon(selectedAction)}
                <span className="ml-2">Confirmar Ação</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
