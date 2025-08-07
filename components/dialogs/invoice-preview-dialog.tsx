import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Image from "next/image"

interface InvoicePreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoiceData: {
    invoiceNumber: string
    date: string
    dueDate: string
    clientName: string
    clientAddress: string
    clientNIF: string
    items: { description: string; quantity: number; unitPrice: number }[]
    subtotal: number
    taxRate: number
    total: number
    notes?: string
    companyName: string
    companyAddress: string
    companyNIF: string
    companyLogoUrl?: string
  } | null
}

export function InvoicePreviewDialog({ open, onOpenChange, invoiceData }: InvoicePreviewDialogProps) {
  if (!invoiceData) return null

  const {
    invoiceNumber,
    date,
    dueDate,
    clientName,
    clientAddress,
    clientNIF,
    items,
    subtotal,
    taxRate,
    total,
    notes,
    companyName,
    companyAddress,
    companyNIF,
    companyLogoUrl,
  } = invoiceData

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Pré-visualização da Fatura #{invoiceNumber}</DialogTitle>
          <DialogDescription>
            Verifique os detalhes da fatura antes de exportar ou enviar.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 p-4 border rounded-md">
          <div className="p-6 bg-white text-gray-900">
            {/* Company Info */}
            <div className="flex justify-between items-start mb-8">
              <div>
                {companyLogoUrl && (
                  <Image src={companyLogoUrl || "/placeholder.svg"} alt="Company Logo" width={150} height={50} className="mb-4 object-contain" />
                )}
                <h1 className="text-2xl font-bold">{companyName}</h1>
                <p className="text-sm text-gray-600">{companyAddress}</p>
                <p className="text-sm text-gray-600">NIF: {companyNIF}</p>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold text-blue-600">FATURA</h2>
                <p className="text-lg font-semibold">#{invoiceNumber}</p>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Invoice Details & Client Info */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-semibold mb-2">Faturar Para:</h3>
                <p className="font-medium">{clientName}</p>
                <p className="text-sm text-gray-700">{clientAddress}</p>
                <p className="text-sm text-gray-700">NIF: {clientNIF}</p>
              </div>
              <div className="text-right">
                <p className="text-sm"><strong>Data da Fatura:</strong> {date}</p>
                <p className="text-sm"><strong>Data de Vencimento:</strong> {dueDate}</p>
              </div>
            </div>

            {/* Items Table */}
            <Table className="mb-8 border">
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead className="text-right">Preço Unit.</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">R$ {item.unitPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">R$ {(item.quantity * item.unitPrice).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA ({taxRate * 100}%):</span>
                  <span>R$ {(subtotal * taxRate).toFixed(2)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>TOTAL:</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {notes && (
              <>
                <Separator className="my-6" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">Observações:</h3>
                  <p className="text-sm text-gray-700">{notes}</p>
                </div>
              </>
            )}

            <div className="mt-12 text-center text-sm text-gray-500">
              Obrigado pela sua preferência!
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
          <Button>Exportar PDF</Button>
          <Button>Enviar por Email</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
