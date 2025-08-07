import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, FileText, TrendingUp, TrendingDown, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreateOrcamentoDialog } from "@/components/dialogs/create-orcamento-dialog"
import { OrcamentoViewDialog } from "@/components/dialogs/orcamento-view-dialog"
import { OrcamentoEditDialog } from "@/components/dialogs/orcamento-edit-dialog"
import { useState } from "react"

export default function OrcamentosPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedOrcamento, setSelectedOrcamento] = useState(null) // Para armazenar o orçamento selecionado

  const handleOpenCreateDialog = () => setIsCreateDialogOpen(true)
  const handleCloseCreateDialog = () => setIsCreateDialogOpen(false)

  const handleOpenViewDialog = (orcamento: any) => {
    setSelectedOrcamento(orcamento)
    setIsViewDialogOpen(true)
  }
  const handleCloseViewDialog = () => setIsViewDialogOpen(false)

  const handleOpenEditDialog = (orcamento: any) => {
    setSelectedOrcamento(orcamento)
    setIsEditDialogOpen(true)
  }
  const handleCloseEditDialog = () => setIsEditDialogOpen(false)

  // Dados de exemplo para orçamentos
  const orcamentos = [
    { id: "ORC001", cliente: "Empresa Alfa", data: "2023-10-15", valor: 1500.00, status: "Aprovado" },
    { id: "ORC002", cliente: "Cliente Beta", data: "2023-10-10", valor: 800.00, status: "Pendente" },
    { id: "ORC003", cliente: "Startup Gama", data: "2023-10-01", valor: 3000.00, status: "Rejeitado" },
    { id: "ORC004", cliente: "Comércio Delta", data: "2023-09-28", valor: 200.00, status: "Aprovado" },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Seus Orçamentos</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie todos os orçamentos enviados e acompanhe seus status.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenCreateDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Criar Novo Orçamento
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Orçamentos Aprovados</CardDescription>
                  <CardTitle className="text-4xl">R$ 1.700,00</CardTitle>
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
                  <CardDescription>Orçamentos Pendentes</CardDescription>
                  <CardTitle className="text-4xl">R$ 800,00</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Aguardando resposta
                  </div>
                </CardContent>
                <CardFooter>
                  <FileText className="h-4 w-4 text-orange-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="all">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="approved">Aprovados</TabsTrigger>
                  <TabsTrigger value="pending">Pendentes</TabsTrigger>
                  <TabsTrigger value="rejected">Rejeitados</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="all">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Lista de Orçamentos</CardTitle>
                    <CardDescription>
                      Todos os orçamentos registrados.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="hidden md:table-cell">Valor</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orcamentos.map((orcamento) => (
                          <TableRow key={orcamento.id} className="bg-accent">
                            <TableCell>
                              <div className="font-medium">{orcamento.id}</div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.cliente}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.data}</TableCell>
                            <TableCell className="hidden md:table-cell">R$ {orcamento.valor.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                              <Badge className="text-xs" variant={
                                orcamento.status === "Aprovado" ? "secondary" :
                                orcamento.status === "Pendente" ? "outline" : "destructive"
                              }>
                                {orcamento.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" onClick={() => handleOpenViewDialog(orcamento)}>Ver</Button>
                              <Button variant="outline" size="sm" className="ml-2" onClick={() => handleOpenEditDialog(orcamento)}>Editar</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="approved">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Orçamentos Aprovados</CardTitle>
                    <CardDescription>
                      Orçamentos que foram aceitos pelos clientes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orcamentos.filter(o => o.status === "Aprovado").map((orcamento) => (
                          <TableRow key={orcamento.id}>
                            <TableCell className="font-medium">{orcamento.id}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.cliente}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.data}</TableCell>
                            <TableCell className="text-right">R$ {orcamento.valor.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="pending">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Orçamentos Pendentes</CardTitle>
                    <CardDescription>
                      Orçamentos aguardando resposta.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orcamentos.filter(o => o.status === "Pendente").map((orcamento) => (
                          <TableRow key={orcamento.id}>
                            <TableCell className="font-medium">{orcamento.id}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.cliente}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.data}</TableCell>
                            <TableCell className="text-right">R$ {orcamento.valor.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="rejected">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Orçamentos Rejeitados</CardTitle>
                    <CardDescription>
                      Orçamentos que foram recusados pelos clientes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orcamentos.filter(o => o.status === "Rejeitado").map((orcamento) => (
                          <TableRow key={orcamento.id}>
                            <TableCell className="font-medium">{orcamento.id}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.cliente}</TableCell>
                            <TableCell className="hidden sm:table-cell">{orcamento.data}</TableCell>
                            <TableCell className="text-right">R$ {orcamento.valor.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Total de Orçamentos</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <FileText className="h-6 w-6" />
                <span>{orcamentos.length}</span>
              </div>
              <CardDescription className="text-center mt-2">
                Total de orçamentos criados.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Status dos Orçamentos</CardTitle>
                <CardDescription>
                  Distribuição dos orçamentos por status.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Aprovado</TableCell>
                      <TableCell className="text-right">{orcamentos.filter(o => o.status === "Aprovado").length}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Pendente</TableCell>
                      <TableCell className="text-right">{orcamentos.filter(o => o.status === "Pendente").length}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Rejeitado</TableCell>
                      <TableCell className="text-right">{orcamentos.filter(o => o.status === "Rejeitado").length}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <CreateOrcamentoDialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen} />
      {selectedOrcamento && (
        <>
          <OrcamentoViewDialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen} orcamento={selectedOrcamento} />
          <OrcamentoEditDialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen} orcamento={selectedOrcamento} />
        </>
      )}
    </div>
  )
}
