"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { DollarSign, FileText, User, Info, Download, Edit } from "lucide-react"
import type { Orcamento } from "@/lib/types"

interface OrcamentoViewDialogProps {
  isOpen: boolean
  onClose: () => void
  orcamento: Orcamento
  onEdit?: () => void
  onDownload?: () => void
}

export function OrcamentoViewDialog({ isOpen, onClose, orcamento, onEdit, onDownload }: OrcamentoViewDialogProps) {
  if (!orcamento) return null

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

  const getStatusText = (status: string) => {
    switch (status) {
      case "rascunho":
        return "Rascunho"
      case "pendente":
        return "Pendente"
      case "aprovado":
        return "Aprovado"
      case "rejeitado":
        return "Rejeitado"
      case "convertido":
        return "Convertido"
      case "expirado":
        return "Expirado"
      default:
        return status
    }
  }

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Detalhes do Orçamento
          </DialogTitle>
          <DialogDescription>Visualize os detalhes completos do orçamento selecionado.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <h3 className="text-lg font-semibold">{orcamento.numero_orcamento}</h3>
              <p className="text-sm text-muted-foreground">
                Criado em {new Date(orcamento.data_criacao).toLocaleDateString("pt-AO")}
              </p>
            </div>
            <Badge className={getStatusColor(orcamento.status)}>{getStatusText(orcamento.status)}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <User className="h-4 w-4" /> Cliente
              </p>
              <p className="text-lg font-semibold">{orcamento.cliente_nome}</p>
              {orcamento.cliente_email && <p className="text-sm text-muted-foreground">{orcamento.cliente_email}</p>}
              {orcamento.cliente_telefone && (
                <p className="text-sm text-muted-foreground">{orcamento.cliente_telefone}</p>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <DollarSign className="h-4 w-4" /> Valor Total
              </p>
              <p className="text-2xl font-bold text-primary">{formatCurrency(orcamento.total)}</p>
              {orcamento.data_validade && (
                <p className="text-sm text-muted-foreground">
                  Válido até {new Date(orcamento.data_validade).toLocaleDateString("pt-AO")}
                </p>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Itens do Orçamento ({orcamento.orcamento_itens?.length || 0})
            </h3>
            {!orcamento.orcamento_itens || orcamento.orcamento_itens.length === 0 ? (
              <p className="text-muted-foreground">Nenhum item neste orçamento.</p>
            ) : (
              <div className="space-y-3">
                {orcamento.orcamento_itens.map((item, index) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.descricao}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantidade} x {formatCurrency(item.preco_unitario)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(item.subtotal)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Resumo Financeiro</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">Subtotal</p>
                <p className="text-lg font-semibold">{formatCurrency(orcamento.subtotal)}</p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">Desconto</p>
                <p className="text-lg font-semibold text-red-600">-{formatCurrency(orcamento.desconto)}</p>
              </div>
              <div className="text-center p-3 bg-primary/10 rounded-lg border border-primary/20">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-xl font-bold text-primary">{formatCurrency(orcamento.total)}</p>
              </div>
            </div>
          </div>

          {orcamento.observacoes && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground flex items-center gap-1 mb-2">
                  <Info className="h-4 w-4" /> Observações
                </p>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm">{orcamento.observacoes}</p>
                </div>
              </div>
            </>
          )}

          {orcamento.cliente_endereco && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Endereço</p>
                <p className="text-sm">{orcamento.cliente_endereco}</p>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          {onDownload && (
            <Button variant="outline" onClick={onDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          )}
          {onEdit && (
            <Button onClick={onEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
