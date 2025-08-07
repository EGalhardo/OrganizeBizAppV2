import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Truck, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FornecedorItemDialog } from "@/components/dialogs/fornecedor-item-dialog"
import { FornecedorTransactionDialog } from "@/components/dialogs/fornecedor-transaction-dialog"
import { useState } from "react"

export default function FornecedoresPage() {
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
                  <CardTitle>Seus Fornecedores</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie seus fornecedores e acompanhe suas transações.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenItemDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Novo Fornecedor
                  </Button>
                  <Button variant="outline" className="ml-2" onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Transação
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total de Fornecedores</CardDescription>
                  <CardTitle className="text-4xl">120</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +5% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pagamentos Pendentes</CardDescription>
                  <CardTitle className="text-4xl">R$ 5.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    2 pagamentos em atraso
                  </div>
                </CardContent>
                <CardFooter>
                  <AlertCircle className="h-4 w-4 text-red-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="recent">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="recent">Transações Recentes</TabsTrigger>
                  <TabsTrigger value="top-suppliers">Top Fornecedores</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Truck className="h-3.5 w-3.5" />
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
                      Últimas transações com seus fornecedores.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fornecedor</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo de Transação</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Fornecedor A</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Material de Escritório
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Compra</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ -500,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Fornecedor B</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Serviços de Limpeza
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Serviço</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Pendente
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">R$ -300,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Fornecedor C</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Consultoria de TI
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Serviço</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ -1.000,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Fornecedor D</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Aluguel de Equipamentos
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Aluguel</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Atrasado
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">R$ -700,00</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="top-suppliers">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Top Fornecedores</CardTitle>
                    <CardDescription>
                      Fornecedores com maior volume de transações.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fornecedor</TableHead>
                          <TableHead className="hidden sm:table-cell">Total Gasto</TableHead>
                          <TableHead className="text-right">Transações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Fornecedor X</TableCell>
                          <TableCell className="hidden sm:table-cell">R$ 10.000,00</TableCell>
                          <TableCell className="text-right">15</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Fornecedor Y</TableCell>
                          <TableCell className="hidden sm:table-cell">R$ 7.500,00</TableCell>
                          <TableCell className="text-right">10</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Total Gasto com Fornecedores</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-red-600">
                <TrendingDown className="h-6 w-6" />
                <span>R$ 25.000,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Total de despesas com fornecedores este mês.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Categorias de Fornecedores</CardTitle>
                <CardDescription>
                  Distribuição de fornecedores por categoria de serviço/produto.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Categoria</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Tecnologia</TableCell>
                      <TableCell className="text-right">30</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Marketing</TableCell>
                      <TableCell className="text-right">20</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Logística</TableCell>
                      <TableCell className="text-right">15</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <FornecedorItemDialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen} />
      <FornecedorTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
