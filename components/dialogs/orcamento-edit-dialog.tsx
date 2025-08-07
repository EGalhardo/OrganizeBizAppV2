import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect } from "react"

interface OrcamentoEditDialogProps {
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

export function OrcamentoEditDialog({ open, onOpenChange, orcamento }: OrcamentoEditDialogProps) {
  const [cliente, setCliente] = useState("")
  const [data, setData] = useState("")
  const [valor, setValor] = useState("")
  const [status, setStatus] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<{ description: string; quantity: number; unitPrice: number }[]>([])

  useEffect(() => {
    if (orcamento) {
      setCliente(orcamento.cliente)
      setData(orcamento.data)
      setValor(orcamento.valor.toFixed(2))
      setStatus(orcamento.status)
      setNotes(orcamento.notes || "")
      setItems(orcamento.items || [])
    }
  }, [orcamento])

  const handleItemChange = (index: number, field: string, value: string | number) => {
    const newItems = [...items]
    if (field === "quantity" || field === "unitPrice") {
      newItems[index] = { ...newItems[index], [field]: Number(value) }
    } else {
      newItems[index] = { ...newItems[index], [field]: value }
    }
    setItems(newItems)
  }

  const handleAddItem = () => {
    setItems([...items, { description: "", quantity: 0, unitPrice: 0 }])
  }

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    setItems(newItems)
  }

  const handleSubmit = () => {
    console.log({
      id: orcamento?.id,
      cliente,
      data,
      valor: parseFloat(valor),
      status,
      notes,
      items,
    })
    // Lógica para atualizar o orçamento
    onOpenChange(false) // Fecha o diálogo após a submissão
  }

  if (!orcamento) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Orçamento #{orcamento.id}</DialogTitle>
          <DialogDescription>
            Faça alterações nos detalhes do orçamento.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="cliente" className="text-right">
              Cliente
            </Label>
            <Input
              id="cliente"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="data" className="text-right">
              Data
            </Label>
            <Input
              id="data"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="valor" className="text-right">
              Valor Total
            </Label>
            <Input
              id="valor"
              type="number"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <Select onValueChange={setStatus} value={status}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Aprovado">Aprovado</SelectItem>
                <SelectItem value="Pendente">Pendente</SelectItem>
                <SelectItem value="Rejeitado">Rejeitado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <h3 className="text-lg font-semibold mt-4">Itens do Orçamento</h3>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-4 items-center gap-4 border-t pt-4 first:border-t-0 first:pt-0">
              <Label htmlFor={`item-description-${index}`} className="text-right">
                Descrição
              </Label>
              <Input
                id={`item-description-${index}`}
                value={item.description}
                onChange={(e) => handleItemChange(index, "description", e.target.value)}
                className="col-span-3"
              />
              <Label htmlFor={`item-quantity-${index}`} className="text-right">
                Quantidade
              </Label>
              <Input
                id={`item-quantity-${index}`}
                type="number"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                className="col-span-3"
              />
              <Label htmlFor={`item-unitPrice-${index}`} className="text-right">
                Preço Unitário
              </Label>
              <Input
                id={`item-unitPrice-${index}`}
                type="number"
                value={item.unitPrice}
                onChange={(e) => handleItemChange(index, "unitPrice", e.target.value)}
                className="col-span-3"
              />
              <div className="col-span-4 flex justify-end">
                <Button variant="destructive" size="sm" onClick={() => handleRemoveItem(index)}>
                  Remover Item
                </Button>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={handleAddItem} className="mt-2">
            Adicionar Item
          </Button>

          <div className="grid grid-cols-4 items-center gap-4 mt-4">
            <Label htmlFor="notes" className="text-right">
              Observações
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>
            Salvar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
