"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, Calendar, DollarSign, CheckCircle, XCircle, Download } from "lucide-react"
import { cn } from "@/lib/utils"

interface InvoicePreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoiceData: {
    id: string
    date: string
    description: string
    amount: string // Total amount for the invoice
    status: "Pago" | "Pendente" | "Vencido"
    invoiceUrl: string
    items: {
      description: string
      quantity: number
      unitPrice: string
      total: string
    }[]
    subtotal: string
    tax: string
    totalAmount: string // This should match 'amount' but is explicitly broken down
  }
}

export function InvoicePreviewDialog({ open, onOpenChange, invoiceData }: InvoicePreviewDialogProps) {
  const handleDownloadInvoice = () => {
    // In a real application, you would trigger the download here
    window.open(invoiceData.invoiceUrl, "_blank")
    onOpenChange(false)
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Pago":
        return "bg-green-500 hover:bg-green-600 text-white"
      case "Pendente":
        return "bg-yellow-500 hover:bg-yellow-600 text-white"
      case "Vencido":
        return "bg-red-500 hover:bg-red-600 text-white"
      default:
        return ""
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Pago":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "Pendente":
        return <Calendar className="h-4 w-4 text-yellow-600" />
      case "Vencido":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[98vw] max-w-[98vw] sm:max-w-[600px] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-7xl h-[98vh] max-h-[98vh] sm:h-[95vh] sm:max-h-[95vh] p-6 overflow-hidden mx-auto bg-white flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-bold text-gray-800">Pré-visualização de Factura</DialogTitle>
          <DialogDescription className="text-gray-600">
            Aqui está uma pré-visualização detalhada da sua fatura.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 my-4 overflow-y-auto pr-2 -mr-2">
          <div className="max-w-full mx-auto space-y-6">
            {/* Invoice Header */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg sm:text-xl text-blue-600 truncate">Detalhes da Fatura</CardTitle>
                  </div>
                  <Badge
                    className={cn(
                      "text-sm font-semibold px-3 py-1 rounded-full",
                      getStatusBadgeColor(invoiceData.status),
                    )}
                  >
                    {getStatusIcon(invoiceData.status)}
                    <span className="ml-1">{invoiceData.status}</span>
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                  <p>
                    <span className="font-medium">ID da Fatura:</span> {invoiceData.id}
                  </p>
                  <p>
                    <span className="font-medium">Data:</span> {invoiceData.date}
                  </p>
                  <p className="col-span-full">
                    <span className="font-medium">Descrição:</span> {invoiceData.description}
                  </p>
                </div>
              </CardHeader>
            </Card>

            {/* Invoice Items */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <span className="truncate">Itens da Fatura</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead className="text-center">Qtd</TableHead>
                        <TableHead className="text-right">Preço Unit.</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoiceData.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.description}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{item.unitPrice}</TableCell>
                          <TableCell className="text-right">{item.total}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardContent className="pt-6 space-y-3">
                <div className="flex justify-between items-center text-sm text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-medium">{invoiceData.subtotal}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-700">
                  <span>Imposto:</span>
                  <span className="font-medium">{invoiceData.tax}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Total:</span>
                  <span className="text-blue-600">{invoiceData.totalAmount}</span>
                </div>
              </CardContent>
            </Card>

            {/* Informational Message */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardContent className="pt-6">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <DollarSign className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-blue-800">
                      Esta é uma pré-visualização da sua fatura. Para o documento completo, clique em "Baixar Fatura".
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-4 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Fechar
          </Button>
          <Button onClick={handleDownloadInvoice} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
            <Download className="h-4 w-4 mr-2" />
            Baixar Fatura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
