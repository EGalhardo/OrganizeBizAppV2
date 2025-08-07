import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

interface OrcamentoViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orcamento: {
    id: string
    cliente: string
    data: string
    valor: number
    status: string
    items?: { description: string; quantity: number; unitPrice: number }[]
    notes?: string
  } | null
}

export function OrcamentoViewDialog({ open, onOpenChange, orcamento }: OrcamentoViewDialogProps) {
  if (!orcamento) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalhes do Orçamento #{orcamento.id}</DialogTitle>
          <DialogDescription>
            Informações completas sobre o orçamento selecionado.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Cliente:</Label>
              <p className="text-base">{orcamento.cliente}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Data:</Label>
              <p className="text-base">{orcamento.data}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Valor Total:</Label>
              <p className="text-base font-semibold">R$ {orcamento.valor.toFixed(2)}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Status:</Label>
              <p className={`text-base font-semibold ${
                orcamento.status === "Aprovado" ? "text-green-600" :
                orcamento.status === "Pendente" ? "text-orange-600" : "text-red-600"
              }`}>
                {orcamento.status}
              </p>
            </div>
          </div>

          {orcamento.items && orcamento.items.length > 0 && (
            <>
              <Separator className="my-4" />
              <h3 className="text-lg font-semibold">Itens do Orçamento</h3>
              <div className="grid gap-2">
                {orcamento.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span>{item.description} (x{item.quantity})</span>
                    <span>R$ {(item.quantity * item.unitPrice).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {orcamento.notes && (
            <>
              <Separator className="my-4" />
              <h3 className="text-lg font-semibold">Observações</h3>
              <p className="text-sm text-muted-foreground">{orcamento.notes}</p>
            </>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
