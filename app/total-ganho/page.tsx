import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnalysisChart } from "@/components/analysis-chart"

export default function TotalGanhoPage() {
  const earningsData = [
    { month: "Jan", total: 15000 },
    { month: "Fev", total: 16500 },
    { month: "Mar", total: 14000 },
    { month: "Abr", total: 17200 },
    { month: "Mai", total: 18500 },
    { month: "Jun", total: 17800 },
    { month: "Jul", total: 19000 },
  ]

  const sourcesOfIncome = [
    { source: "Vendas de Produtos", amount: 50000.00, percentage: "60%" },
    { source: "Prestação de Serviços", amount: 25000.00, percentage: "30%" },
    { source: "Aluguéis", amount: 8000.00, percentage: "10%" },
  ]

  const totalRevenue = earningsData.reduce((sum, data) => sum + data.total, 0)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Total Ganho</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Visão geral de todas as suas receitas e fontes de ganhos.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button>
                    Ver Detalhes Financeiros <TrendingUp className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Receita Média Mensal</CardDescription>
                  <CardTitle className="text-4xl">Kz 16.571,43</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Média dos últimos 7 meses
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Maior Ganho Mensal</CardDescription>
                  <CardTitle className="text-4xl">Kz 19.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Registrado em Julho
                  </div>
                </CardContent>
                <CardFooter>
                  <DollarSign className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
            </div>
            <AnalysisChart
              title="Evolução da Receita Mensal"
              description="Total de ganhos ao longo dos últimos meses."
              data={earningsData}
              dataKeys={[{ name: "total", color: "hsl(var(--chart-1))", type: "line" }]}
              xAxisKey="month"
            />
            <Card>
              <CardHeader className="px-7">
                <CardTitle>Fontes de Renda</CardTitle>
                <CardDescription>
                  Detalhes das suas principais fontes de receita.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fonte</TableHead>
                      <TableHead className="hidden sm:table-cell">Valor</TableHead>
                      <TableHead className="text-right">Percentual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sourcesOfIncome.map((source, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{source.source}</TableCell>
                        <TableCell className="hidden sm:table-cell">Kz {source.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{source.percentage}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Receita Acumulada</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-green-600">
                <Wallet className="h-6 w-6" />
                <span>Kz {totalRevenue.toFixed(2)}</span>
              </div>
              <CardDescription className="text-center mt-2">
                Total de ganhos acumulados até o momento.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Comparativo Anual</CardTitle>
                <CardDescription>
                  Comparação de ganhos com o ano anterior.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ano</TableHead>
                      <TableHead className="text-right">Total Ganho</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">2023</TableCell>
                      <TableCell className="text-right">Kz 115.000,00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">2022</TableCell>
                      <TableCell className="text-right">Kz 90.000,00</TableCell>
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
