import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, TrendingDown, Calendar } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnalysisChart } from "@/components/analysis-chart"

export default function RendimentoMensalPage() {
  const monthlyIncomeData = [
    { month: "Jan", receita: 15000, despesa: 8000, lucro: 7000 },
    { month: "Fev", receita: 16000, despesa: 8500, lucro: 7500 },
    { month: "Mar", receita: 14000, despesa: 7000, lucro: 7000 },
    { month: "Abr", receita: 17000, despesa: 9000, lucro: 8000 },
    { month: "Mai", receita: 18000, despesa: 9500, lucro: 8500 },
    { month: "Jun", receita: 17500, despesa: 9200, lucro: 8300 },
    { month: "Jul", receita: 19000, despesa: 9800, lucro: 9200 },
  ]

  const currentMonth = monthlyIncomeData[monthlyIncomeData.length - 1]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Rendimento Mensal</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Acompanhe sua receita, despesa e lucro mês a mês.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button>
                    Ver Relatório Financeiro <Calendar className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Receita do Mês Atual</CardDescription>
                  <CardTitle className="text-4xl">Kz {currentMonth.receita.toFixed(2)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Comparado ao mês anterior
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Lucro do Mês Atual</CardDescription>
                  <CardTitle className="text-4xl">Kz {currentMonth.lucro.toFixed(2)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Lucratividade do mês
                  </div>
                </CardContent>
                <CardFooter>
                  <DollarSign className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
            </div>
            <AnalysisChart
              title="Desempenho Mensal"
              description="Receita, Despesa e Lucro ao longo dos meses."
              data={monthlyIncomeData}
              dataKeys={[
                { name: "receita", color: "hsl(var(--chart-1))", type: "line" },
                { name: "despesa", color: "hsl(var(--chart-2))", type: "line" },
                { name: "lucro", color: "hsl(var(--chart-3))", type: "line" },
              ]}
              xAxisKey="month"
            />
            <Card>
              <CardHeader className="px-7">
                <CardTitle>Detalhes Mensais</CardTitle>
                <CardDescription>
                  Visão detalhada de receita, despesa e lucro por mês.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mês</TableHead>
                      <TableHead className="text-right">Receita</TableHead>
                      <TableHead className="text-right">Despesa</TableHead>
                      <TableHead className="text-right">Lucro</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyIncomeData.map((data, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{data.month}</TableCell>
                        <TableCell className="text-right text-green-600">Kz {data.receita.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-red-600">Kz {data.despesa.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold">Kz {data.lucro.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Lucratividade Média</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <DollarSign className="h-6 w-6" />
                <span>Kz {(monthlyIncomeData.reduce((sum, d) => sum + d.lucro, 0) / monthlyIncomeData.length).toFixed(2)}</span>
              </div>
              <CardDescription className="text-center mt-2">
                Lucro médio por mês.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Comparativo Anual</CardTitle>
                <CardDescription>
                  Comparação de rendimento com o ano anterior.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ano</TableHead>
                      <TableHead className="text-right">Receita Total</TableHead>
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
