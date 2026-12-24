"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Badge } from "@/components/ui/badge"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react" // Ensure useEffect is imported
import { InvoicePreviewDialog } from "@/components/dialogs/invoice-preview-dialog"
import { Input } from "@/components/ui/input"

// Os ficheiros de fatura (/public/invoices/*.pdf) ainda não existem no projeto.
// Passar a true quando os PDFs forem adicionados para ativar o download.
const FATURAS_PDF_DISPONIVEIS = false

export default function HistoricoCobrancaPage() {
  const [isInvoicePreviewOpen, setIsInvoicePreviewOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0])

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  const billingRecords = [
    {
      id: "INV001",
      date: "15/06/2025",
      description: "Assinatura Mensal - Junho",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-001.pdf", // Placeholder URL
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
    {
      id: "INV002",
      date: "15/05/2025",
      description: "Assinatura Mensal - Maio",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-002.pdf",
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
    {
      id: "INV003",
      date: "15/04/2025",
      description: "Assinatura Mensal - Abril",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-003.pdf",
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
    {
      id: "INV004",
      date: "15/03/2025",
      description: "Assinatura Mensal - Março",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-004.pdf",
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
    {
      id: "INV005",
      date: "15/02/2025",
      description: "Assinatura Mensal - Fevereiro",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-005.pdf",
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
    {
      id: "INV006",
      date: "15/01/2025",
      description: "Assinatura Mensal - Janeiro",
      amount: "Kz 10,000",
      status: "Pago",
      invoiceUrl: "/invoices/invoice-006.pdf",
      items: [{ description: "Assinatura Mensal", quantity: 1, unitPrice: "Kz 10,000", total: "Kz 10,000" }],
      subtotal: "Kz 10,000",
      tax: "Kz 0",
      totalAmount: "Kz 10,000",
    },
  ]

  const handleRowClick = (record: any) => {
    setSelectedInvoice(record)
    setIsInvoicePreviewOpen(true)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Histórico de Cobrança" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <Card className="mb-6 hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                <CardTitle className="text-lg sm:text-xl">Histórico de Transações</CardTitle>
                {/* Date Selector */}
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full sm:w-48 border hover:bg-blue-50/30 transition-colors duration-200"
                  style={{ borderColor: "#D1D5DB" }}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">ID da Fatura</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead className="hidden md:table-cell">Descrição</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell text-center">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billingRecords.map((record) => (
                      <TableRow
                        key={record.id}
                        onClick={() => handleRowClick(record)}
                        className="cursor-pointer hover:bg-gray-50"
                      >
                        <TableCell className="font-medium">{record.id}</TableCell>
                        <TableCell>{record.date}</TableCell>
                        <TableCell className="hidden md:table-cell">{record.description}</TableCell>
                        <TableCell className="text-right">{record.amount}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-500 hover:bg-green-600 text-white">{record.status}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-center">
                          {FATURAS_PDF_DISPONIVEIS ? (
                            <Button variant="ghost" size="icon" asChild onClick={(e) => e.stopPropagation()}>
                              <a href={record.invoiceUrl} download aria-label={`Baixar fatura ${record.id}`}>
                                <Download className="h-4 w-4 text-blue-600" />
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled
                              title="Fatura PDF ainda não disponível"
                              aria-label={`Fatura ${record.id} indisponível`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Download className="h-4 w-4 text-gray-300" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Informational Message */}
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="pt-6">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <p className="text-sm sm:text-base text-blue-800">
                    Para qualquer dúvida sobre suas faturas, entre em contato com nosso suporte.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      {selectedInvoice && (
        <InvoicePreviewDialog
          open={isInvoicePreviewOpen}
          onOpenChange={setIsInvoicePreviewOpen}
          invoiceData={selectedInvoice}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
