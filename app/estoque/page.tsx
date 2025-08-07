import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Package, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EstoqueItemDialog } from "@/components/dialogs/estoque-item-dialog"
import { EstoqueTransactionDialog } from "@/components/dialogs/estoque-transaction-dialog"
import { useState } from "react"

export default function EstoquePage() {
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
                  <CardTitle>Seu Estoque</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Visão geral do seu estoque e movimentações recentes.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenItemDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Item ao Estoque
                  </Button>
                  <Button variant="outline" className="ml-2" onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Movimentação
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Itens em Estoque</CardDescription>
                  <CardTitle className="text-4xl">1.250</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +15% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Baixo Estoque</CardDescription>
                  <CardTitle className="text-4xl">12</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Itens que precisam de reposição
                  </div>
                </CardContent>
                <CardFooter>
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="recent">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="recent">Movimentações Recentes</TabsTrigger>
                  <TabsTrigger value="low-stock">Baixo Estoque</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Package className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="recent">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Movimentações Recentes</CardTitle>
                    <CardDescription>
                      Últimas entradas e saídas de itens do seu estoque.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden sm:table-cell">Quantidade</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor Unitário</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Produto A</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Entrada por compra
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Entrada</TableCell>
                          <TableCell className="hidden sm:table-cell">50</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ 10,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Produto B</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Saída por venda
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden sm:table-cell">10</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">R$ 25,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Produto C</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Entrada por devolução
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Entrada</TableCell>
                          <TableCell className="hidden sm:table-cell">5</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ 50,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Produto D</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Saída por descarte
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden sm:table-cell">2</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">R$ 15,00</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="low-stock">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Itens com Baixo Estoque</CardTitle>
                    <CardDescription>
                      Itens que estão abaixo do nível mínimo de estoque.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="hidden sm:table-cell">Estoque Atual</TableHead>
                          <TableHead className="hidden sm:table-cell">Estoque Mínimo</TableHead>
                          <TableHead className="text-right">Ação</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Produto X</TableCell>
                          <TableCell className="hidden sm:table-cell">5</TableCell>
                          <TableCell className="hidden sm:table-cell">10</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">Repor</Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Produto Y</TableCell>
                          <TableCell className="hidden sm:table-cell">3</TableCell>
                          <TableCell className="hidden sm:table-cell">8</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">Repor</Button>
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
              <CardTitle className="text-lg font-semibold mb-4">Valor Total do Estoque</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Package className="h-6 w-6" />
                <span>R$ 15.000,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Valor total de todos os itens em estoque.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Categorias de Itens</CardTitle>
                <CardDescription>
                  Visão geral das categorias de produtos no seu estoque.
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
                      <TableCell className="font-medium">Eletrônicos</TableCell>
                      <TableCell className="text-right">250</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Vestuário</TableCell>
                      <TableCell className="text-right">500</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Alimentos</TableCell>
                      <TableCell className="text-right">300</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <EstoqueItemDialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen} />
      <EstoqueTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
