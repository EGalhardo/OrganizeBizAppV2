import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface EstoqueTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EstoqueTransactionDialog({ open, onOpenChange }: EstoqueTransactionDialogProps) {
  const [transactionType, setTransactionType] = useState("")
  const [itemId, setItemId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [transactionDate, setTransactionDate] = useState("")

  const handleSubmit = () => {
    console.log({ transactionType, itemId, quantity, transactionDate })
    // Lógica para registrar a movimentação
    onOpenChange(false) // Fecha o diálogo após a submissão
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Registrar Movimentação de Estoque</DialogTitle>
          <DialogDescription>
            Preencha os detalhes da movimentação de estoque (entrada ou saída).
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="transactionType" className="text-right">
              Tipo
            </Label>
            <Select onValueChange={setTransactionType} value={transactionType}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">Entrada</SelectItem>
                <SelectItem value="saida">Saída</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="itemId" className="text-right">
              ID do Item
            </Label>
            <Input
              id="itemId"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantidade
            </Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="transactionDate" className="text-right">
              Data
            </Label>
            <Input
              id="transactionDate"
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>
            Registrar Movimentação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
