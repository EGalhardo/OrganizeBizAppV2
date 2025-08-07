import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Wallet, TrendingUp, TrendingDown, Banknote } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"

export default function CarteiraPage() {
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false)

  const handleOpenAccountDialog = () => setIsAccountDialogOpen(true)
  const handleCloseAccountDialog = () => setIsAccountDialogOpen(false)

  const accounts = [
    { id: "1", name: "Conta Corrente Principal", type: "Conta Bancária", balance: 15000.00, status: "Ativa" },
    { id: "2", name: "Poupança para Emergências", type: "Poupança", balance: 5000.00, status: "Ativa" },
    { id: "3", name: "Caixa Físico", type: "Dinheiro em Mãos", balance: 800.00, status: "Ativa" },
    { id: "4", name: "Cartão de Crédito (Limite)", type: "Cartão de Crédito", balance: -2000.00, status: "Ativa" },
  ]

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Sua Carteira</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie todas as suas contas financeiras e veja o saldo consolidado.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenAccountDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Nova Conta
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Saldo Positivo</CardDescription>
                  <CardTitle className="text-4xl">R$ 20.800,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Total em contas com saldo positivo
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Saldo Negativo</CardDescription>
                  <CardTitle className="text-4xl">R$ -2.000,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Total em contas com saldo negativo
                  </div>
                </CardContent>
                <CardFooter>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="overview">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                  <TabsTrigger value="transactions">Transações Recentes</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Wallet className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="overview">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Contas Financeiras</CardTitle>
                    <CardDescription>
                      Visão geral de todas as suas contas e seus saldos.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome da Conta</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="text-right">Saldo</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {accounts.map((account) => (
                          <TableRow key={account.id} className="bg-accent">
                            <TableCell>
                              <div className="font-medium">{account.name}</div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{account.type}</TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge className="text-xs" variant="secondary">
                                {account.status}
                              </Badge>
                            </TableCell>
                            <TableCell className={`text-right font-semibold ${account.balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                              R$ {account.balance.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="transactions">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Transações Recentes</CardTitle>
                    <CardDescription>
                      Últimas movimentações em suas contas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descrição</TableHead>
                          <TableHead className="hidden sm:table-cell">Conta</TableHead>
                          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                          <TableHead className="hidden md:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Depósito Salário</TableCell>
                          <TableCell className="hidden sm:table-cell">Conta Corrente</TableCell>
                          <TableCell className="hidden sm:table-cell">Entrada</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-20</TableCell>
                          <TableCell className="text-right text-green-600">R$ 3.000,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Pagamento de Conta de Luz</TableCell>
                          <TableCell className="hidden sm:table-cell">Conta Corrente</TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-19</TableCell>
                          <TableCell className="text-right text-red-600">R$ -150,00</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Transferência para Poupança</TableCell>
                          <TableCell className="hidden sm:table-cell">Conta Corrente</TableCell>
                          <TableCell className="hidden sm:table-cell">Saída</TableCell>
                          <TableCell className="hidden md:table-cell">2023-10-18</TableCell>
                          <TableCell className="text-right text-red-600">R$ -500,00</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Saldo Consolidado</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Banknote className="h-6 w-6" />
                <span>R$ {totalBalance.toFixed(2)}</span>
              </div>
              <CardDescription className="text-center mt-2">
                Saldo total de todas as suas contas.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Tipos de Conta</CardTitle>
                <CardDescription>
                  Distribuição dos seus ativos por tipo de conta.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Conta Bancária</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Poupança</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Dinheiro em Mãos</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cartão de Crédito</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      {/* Adicionar um diálogo para adicionar/editar conta se necessário */}
      {/* <AccountDialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen} /> */}
    </div>
  )
}
