import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, ArrowUpRight, ArrowDownLeft, TrendingUp, TrendingDown } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CaixaItemDialog } from "@/components/dialogs/caixa-item-dialog"
import { CaixaTransactionDialog } from "@/components/dialogs/caixa-transaction-dialog"
import { useState } from "react"

export default function CaixaPage() {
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
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Seu Caixa</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Visão geral do seu fluxo de caixa e transações recentes.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenItemDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Item ao Caixa
                  </Button>
                  <Button variant="outline" className="ml-2" onClick={handleOpenTransactionDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Registrar Transação
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Entradas Hoje</CardDescription>
                  <CardTitle className="text-4xl">R$ 1.329,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    +25% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Saídas Hoje</CardDescription>
                  <CardTitle className="text-4xl">R$ 250,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    -10% do mês passado
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="week">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="week">Semana</TabsTrigger>
                  <TabsTrigger value="month">Mês</TabsTrigger>
                  <TabsTrigger value="year">Ano</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="week">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Transações Recentes</CardTitle>
                    <CardDescription>
                      Transações do seu caixa nos últimos 7 dias.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Venda de Produto X</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Cliente: João Silva
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Entrada</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right">R$ 250,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Pagamento de Aluguel</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Fornecedor: Imobiliária ABC
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Pendente
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-17</TableCell>
                          <TableCell className="text-right">R$ -1.500,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Serviço de Consultoria</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Cliente: Empresa Y
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Entrada</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-16</TableCell>
                          <TableCell className="text-right">R$ 800,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Compra de Suprimentos</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Fornecedor: Papelaria Z
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Cancelado
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-15</TableCell>
                          <TableCell className="text-right">R$ -120,00</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Resumo do Caixa</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-green-600">
                <ArrowUpRight className="h-6 w-6" />
                <span>R$ 1.079,00</span>
              </div>
              <CardDescription className="text-center mt-2">
                Saldo atual do caixa.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Itens do Caixa</CardTitle>
                <CardDescription>
                  Gerencie os itens que compõem seu caixa.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Dinheiro Físico</TableCell>
                      <TableCell className="text-right">R$ 500,00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Conta Bancária Principal</TableCell>
                      <TableCell className="text-right">R$ 5.000,00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cartão de Crédito (Saldo)</TableCell>
                      <TableCell className="text-right">R$ -2.000,00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <CaixaItemDialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen} />
      <CaixaTransactionDialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen} />
    </div>
  )
}
