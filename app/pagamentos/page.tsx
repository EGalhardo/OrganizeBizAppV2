import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, DollarSign, TrendingUp, TrendingDown, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PagamentoTransactionDialog } from "@/components/dialogs/pagamento-transaction-dialog"
import { useState } from "react"

export default function PagamentosPage() {
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false)

  const handleOpenTransactionDialog = () => setIsTransactionDialogOpen(true)
  const handleCloseTransactionDialog = () => setIsTransactionDialogOpen(false)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Seus Pagamentos</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie seus pagamentos e acompanhe o status das transações.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Pagamento
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pagamentos Recebidos</CardDescription>
                  <CardTitle className="text-4xl">R$ 15.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +20% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pagamentos Realizados</CardDescription>
                  <CardTitle className="text-4xl">R$ 8.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    -5% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="recent">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="recent">Transações Recentes</TabsTrigger>
                  <TabsTrigger value="pending">Pagamentos Pendentes</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="recent">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Transações Recentes</CardTitle>
                    <CardDescription>
                      Últimos pagamentos recebidos e realizados.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descrição</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Venda de Serviço X</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Cliente: Empresa Alfa
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Recebido</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ 1.200,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Pagamento de Fornecedor Y</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Fornecedor: ABC Suprimentos
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Realizado</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Pendente
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">R$ -500,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Salário Funcionário Z</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Funcionário: João Silva
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Realizado</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ -2.500,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Reembolso de Despesas</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Cliente: Cliente Beta
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Recebido</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Cancelado
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">R$ 150,00</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="pending">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Pagamentos Pendentes</CardTitle>
                    <CardDescription>
                      Pagamentos que precisam ser processados.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descrição</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden sm:table-cell">Data Vencimento</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Aluguel Escritório</TableCell>
                          <TableCell className="hidden sm:table-cell">Realizar</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-30</TableCell>
                          <TableCell className="text-right">R$ -3.000,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Fatura de Energia</TableCell>
                          <TableCell className="hidden sm:table-cell">Realizar</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-11-05</TableCell>
                          <TableCell className="text-right">R$ -250,00</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Saldo de Pagamentos</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <CheckCircle className="h-6 w-6" />
                <span>R$ 7.000,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Diferença entre pagamentos recebidos e realizados.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Métodos de Pagamento</CardTitle>
                <CardDescription>
                  Visão geral dos métodos de pagamento utilizados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Método</TableHead>
                      <TableHead className="text-right">Transações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Transferência Bancária</TableCell>
                      <TableCell className="text-right">50</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cartão de Crédito</TableCell>
                      <TableCell className="text-right">30</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Dinheiro</TableCell>
                      <TableCell className="text-right">20</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <PagamentoTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
