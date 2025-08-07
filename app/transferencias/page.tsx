import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Repeat, TrendingUp, TrendingDown, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TransferenciaTransactionDialog } from "@/components/dialogs/transferencia-transaction-dialog"
import { useState } from "react"

export default function TransferenciasPage() {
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
                  <CardTitle>Suas Transferências</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie suas transferências entre contas e acompanhe o status.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Transferência
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Transferências Realizadas</CardDescription>
                  <CardTitle className="text-4xl">R$ 10.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +10% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Transferências Recebidas</CardDescription>
                  <CardTitle className="text-4xl">R$ 7.500,00</CardTitle>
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
                  <TabsTrigger value="scheduled">Transferências Agendadas</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Repeat className="h-3.5 w-3.5" />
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
                      Últimas transferências entre suas contas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>De</TableHead>
                          <TableHead className="hidden sm:table-cell">Para</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Conta Corrente</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Banco A
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Poupança</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ 1.000,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Caixa Físico</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Dinheiro em mãos
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Conta de Investimento</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Pendente
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">R$ 2.000,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Conta Poupança</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Banco B
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Conta Corrente</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ 500,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Conta de Investimento</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Corretora X
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Caixa Físico</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Falha
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">R$ 300,00</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="scheduled">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Transferências Agendadas</CardTitle>
                    <CardDescription>
                      Transferências futuras entre suas contas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>De</TableHead>
                          <TableHead className="hidden sm:table-cell">Para</TableHead>
                          <TableHead className="hidden sm:table-cell">Data Agendada</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Conta Corrente</TableCell>
                          <TableCell className="hidden sm:table-cell">Poupança</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-11-01</TableCell>
                          <TableCell className="text-right">R$ 800,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Poupança</TableCell>
                          <TableCell className="hidden sm:table-cell">Conta de Investimento</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-11-15</TableCell>
                          <TableCell className="text-right">R$ 1.500,00</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Total Transferido</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Repeat className="h-6 w-6" />
                <span>R$ 17.500,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Valor total de transferências realizadas este mês.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Contas Envolvidas</CardTitle>
                <CardDescription>
                  Visão geral das contas mais utilizadas em transferências.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Conta</TableHead>
                      <TableHead className="text-right">Transações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Conta Corrente</TableCell>
                      <TableCell className="text-right">25</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Poupança</TableCell>
                      <TableCell className="text-right">18</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Caixa Físico</TableCell>
                      <TableCell className="text-right">10</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <TransferenciaTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
