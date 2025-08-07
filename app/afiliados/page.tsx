import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Share2, Users, DollarSign, TrendingUp } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

export default function AfiliadosPage() {
  const { toast } = useToast()

  const affiliateLink = "https://organizebiz.com/affiliate?id=SEUIDAFILIADO"
  const referredSales = [
    { id: "1", customer: "Cliente A", date: "2023-10-01", amount: 1200.00, commission: 120.00, status: "Concluída" },
    { id: "2", customer: "Cliente B", date: "2023-10-05", amount: 800.00, commission: 80.00, status: "Pendente" },
    { id: "3", customer: "Cliente C", date: "2023-10-10", amount: 2500.00, commission: 250.00, status: "Concluída" },
  ]

  const totalCommission = referredSales.reduce((sum, sale) => sum + sale.commission, 0)
  const completedSales = referredSales.filter(sale => sale.status === "Concluída").length

  const handleCopyLink = () => {
    navigator.clipboard.writeText(affiliateLink)
    toast({
      title: "Link Copiado!",
      description: "Seu link de afiliado foi copiado para a área de transferência.",
    })
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Programa de Afiliados</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Ganhe comissões indicando nossos produtos e serviços.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    <Label htmlFor="affiliate-link">Seu Link de Afiliado</Label>
                    <div className="flex space-x-2">
                      <Input id="affiliate-link" readOnly value={affiliateLink} className="flex-1" />
                      <Button onClick={handleCopyLink}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Vendas Concluídas</CardDescription>
                  <CardTitle className="text-4xl">{completedSales}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Vendas atribuídas ao seu link
                  </div>
                </CardContent>
                <CardFooter>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Comissão Total</CardDescription>
                  <CardTitle className="text-4xl">Kz {totalCommission.toFixed(2)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Total de comissões acumuladas
                  </div>
                </CardContent>
                <CardFooter>
                  <DollarSign className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
            </div>
            <Card>
              <CardHeader className="px-7">
                <CardTitle>Vendas Referenciadas</CardTitle>
                <CardDescription>
                  Acompanhe as vendas geradas através do seu link de afiliado.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead className="hidden sm:table-cell">Data da Venda</TableHead>
                      <TableHead className="text-right">Valor da Venda</TableHead>
                      <TableHead className="text-right">Comissão</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {referredSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium">{sale.customer}</TableCell>
                        <TableCell className="hidden sm:table-cell">{sale.date}</TableCell>
                        <TableCell className="text-right">Kz {sale.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right">Kz {sale.commission.toFixed(2)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={sale.status === "Concluída" ? "secondary" : "outline"}>
                            {sale.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Taxa de Comissão</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <TrendingUp className="h-6 w-6" />
                <span>10%</span>
              </div>
              <CardDescription className="text-center mt-2">
                Percentual de comissão sobre cada venda.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Pagamentos de Comissão</CardTitle>
                <CardDescription>
                  Histórico de pagamentos de comissão.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead className="text-right">Valor Pago</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">2023-10-01</TableCell>
                      <TableCell className="text-right">Kz 500,00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">2023-09-01</TableCell>
                      <TableCell className="text-right">Kz 300,00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
