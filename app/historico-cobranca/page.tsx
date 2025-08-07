import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, FileText } from 'lucide-react'

export default function HistoricoCobrancaPage() {
  const invoices = [
    {
      id: "INV001",
      date: "2023-10-15",
      description: "Assinatura Plano Premium - Outubro",
      amount: 10000.00,
      status: "Pago",
      pdfUrl: "/downloads/invoice-001.pdf", // Placeholder
    },
    {
      id: "INV002",
      date: "2023-09-15",
      description: "Assinatura Plano Premium - Setembro",
      amount: 10000.00,
      status: "Pago",
      pdfUrl: "/downloads/invoice-002.pdf",
    },
    {
      id: "INV003",
      date: "2023-08-15",
      description: "Assinatura Plano Premium - Agosto",
      amount: 10000.00,
      status: "Pago",
      pdfUrl: "/downloads/invoice-003.pdf",
    },
    {
      id: "INV004",
      date: "2023-07-15",
      description: "Assinatura Plano Básico - Julho",
      amount: 5000.00,
      status: "Pago",
      pdfUrl: "/downloads/invoice-004.pdf",
    },
    {
      id: "INV005",
      date: "2023-06-15",
      description: "Assinatura Plano Básico - Junho",
      amount: 5000.00,
      status: "Pendente",
      pdfUrl: null, // No PDF yet
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Histórico de Cobrança</CardTitle>
              <CardDescription>
                Visualize e baixe suas faturas e recibos de pagamento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fatura ID</TableHead>
                    <TableHead className="hidden sm:table-cell">Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.id}</TableCell>
                      <TableCell className="hidden sm:table-cell">{invoice.date}</TableCell>
                      <TableCell>{invoice.description}</TableCell>
                      <TableCell className="text-right">Kz {invoice.amount.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={invoice.status === "Pago" ? "secondary" : "outline"}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {invoice.pdfUrl ? (
                          <Button asChild variant="outline" size="sm">
                            <a href={invoice.pdfUrl} download>
                              <Download className="h-4 w-4 mr-2" />
                              PDF
                            </a>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" disabled>
                            <FileText className="h-4 w-4 mr-2" />
                            PDF
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
