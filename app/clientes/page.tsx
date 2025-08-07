import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Users, TrendingUp, TrendingDown, Star } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClienteItemDialog } from "@/components/dialogs/cliente-item-dialog"
import { ClienteTransactionDialog } from "@/components/dialogs/cliente-transaction-dialog"
import { useState } from "react"

export default function ClientesPage() {
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false)
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false)

  const handleOpenItemDialog = () => setIsItemDialogOpen(true)
  const handleCloseItemDialog = () => setIsItemDialogOpen(false)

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
                  <CardTitle>Seus Clientes</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie seus clientes e acompanhe suas interações.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenItemDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Novo Cliente
                  </Button>
                  <Button variant="outline" className="ml-2" onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Interação
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total de Clientes</CardDescription>
                  <CardTitle className="text-4xl">500</CardTitle>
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
                  <CardDescription>Clientes Ativos</CardDescription>
                  <CardTitle className="text-4xl">450</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    90% da base de clientes
                  </div>
                </CardContent>
                <CardFooter>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="recent">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="recent">Interações Recentes</TabsTrigger>
                  <TabsTrigger value="top-clients">Top Clientes</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Users className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="recent">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Interações Recentes</CardTitle>
                    <CardDescription>
                      Últimas interações com seus clientes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo de Interação</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor Associado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Maria Oliveira</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              maria.o@email.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Venda</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ 350,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Carlos Santos</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              carlos.s@email.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Suporte</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Em Andamento
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">N/A</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Ana Pereira</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              ana.p@email.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Orçamento</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Aprovado
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ 1.200,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Pedro Costa</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              pedro.c@email.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Reclamação</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Resolvido
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">N/A</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="top-clients">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Top Clientes</CardTitle>
                    <CardDescription>
                      Seus clientes com maior valor de compra.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Total Gasto</TableHead>
                          <TableHead className="text-right">Classificação</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">João Silva</TableCell>
                          <TableCell className="hidden sm:table-cell">R$ 5.000,00</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Fernanda Lima</TableCell>
                          <TableCell className="hidden sm:table-cell">R$ 3.500,00</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              <Star className="h-4 w-4 text-gray-300" />
                            </div>
                          </TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Valor Médio por Cliente</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-green-600">
                <TrendingUp className="h-6 w-6" />
                <span>R$ 750,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Média de gastos por cliente.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Segmentação de Clientes</CardTitle>
                <CardDescription>
                  Distribuição de clientes por categoria.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Segmento</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Varejo</TableCell>
                      <TableCell className="text-right">300</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Atacado</TableCell>
                      <TableCell className="text-right">150</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Serviços</TableCell>
                      <TableCell className="text-right">50</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <ClienteItemDialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen} />
      <ClienteTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
