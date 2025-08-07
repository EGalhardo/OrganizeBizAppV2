import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Target, CheckCircle, XCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { MetaDialog } from "@/components/dialogs/meta-dialog"
import { useState } from "react"

export default function MetasPage() {
  const [isMetaDialogOpen, setIsMetaDialogOpen] = useState(false)
  const [selectedMeta, setSelectedMeta] = useState(null)

  const handleOpenMetaDialog = (meta = null) => {
    setSelectedMeta(meta)
    setIsMetaDialogOpen(true)
  }
  const handleCloseMetaDialog = () => setIsMetaDialogOpen(false)

  const metas = [
    { id: "1", title: "Aumentar Vendas em 20%", current: 15, target: 20, unit: "%", dueDate: "2024-12-31", status: "Em Progresso" },
    { id: "2", title: "Reduzir Despesas em 10%", current: 8, target: 10, unit: "%", dueDate: "2024-06-30", status: "Em Progresso" },
    { id: "3", title: "Adquirir 100 Novos Clientes", current: 105, target: 100, unit: "clientes", dueDate: "2023-10-31", status: "Concluída" },
    { id: "4", title: "Lançar Novo Produto", current: 0, target: 1, unit: "produto", dueDate: "2024-03-15", status: "Pendente" },
  ]

  const calculateProgress = (current: number, target: number) => {
    if (target === 0) return 0
    return Math.min(100, (current / target) * 100)
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Suas Metas</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Defina e acompanhe o progresso das suas metas de negócio.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => handleOpenMetaDialog()}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Definir Nova Meta
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Metas Ativas</CardDescription>
                  <CardTitle className="text-4xl">{metas.filter(m => m.status === "Em Progresso" || m.status === "Pendente").length}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Metas em andamento
                  </div>
                </CardContent>
                <CardFooter>
                  <Target className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Metas Concluídas</CardDescription>
                  <CardTitle className="text-4xl">{metas.filter(m => m.status === "Concluída").length}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Metas alcançadas
                  </div>
                </CardContent>
                <CardFooter>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="all">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="all">Todas as Metas</TabsTrigger>
                  <TabsTrigger value="active">Ativas</TabsTrigger>
                  <TabsTrigger value="completed">Concluídas</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Target className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="all">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Lista de Metas</CardTitle>
                    <CardDescription>
                      Todas as metas definidas para o seu negócio.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Meta</TableHead>
                          <TableHead className="hidden sm:table-cell">Progresso</TableHead>
                          <TableHead className="hidden sm:table-cell">Vencimento</TableHead>
                          <TableHead className="hidden md:table-cell">Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {metas.map((meta) => (
                          <TableRow key={meta.id} className="bg-accent">
                            <TableCell>
                              <div className="font-medium">{meta.title}</div>
                              <div className="hidden text-sm text-muted-foreground md:inline">
                                {meta.current} {meta.unit} / {meta.target} {meta.unit}
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Progress value={calculateProgress(meta.current, meta.target)} className="w-[100px]" />
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{meta.dueDate}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge className="text-xs" variant={
                                meta.status === "Concluída" ? "secondary" :
                                meta.status === "Em Progresso" ? "outline" : "destructive"
                              }>
                                {meta.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" onClick={() => handleOpenMetaDialog(meta)}>Editar</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="active">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Metas Ativas</CardTitle>
                    <CardDescription>
                      Metas que estão em andamento ou pendentes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Meta</TableHead>
                          <TableHead className="hidden sm:table-cell">Progresso</TableHead>
                          <TableHead className="text-right">Vencimento</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {metas.filter(m => m.status === "Em Progresso" || m.status === "Pendente").map((meta) => (
                          <TableRow key={meta.id}>
                            <TableCell className="font-medium">{meta.title}</TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Progress value={calculateProgress(meta.current, meta.target)} className="w-[100px]" />
                            </TableCell>
                            <TableCell className="text-right">{meta.dueDate}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="completed">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Metas Concluídas</CardTitle>
                    <CardDescription>
                      Metas que já foram alcançadas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Meta</TableHead>
                          <TableHead className="hidden sm:table-cell">Alcançado</TableHead>
                          <TableHead className="text-right">Data Conclusão</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {metas.filter(m => m.status === "Concluída").map((meta) => (
                          <TableRow key={meta.id}>
                            <TableCell className="font-medium">{meta.title}</TableCell>
                            <TableCell className="hidden sm:table-cell">{meta.current} {meta.unit}</TableCell>
                            <TableCell className="text-right">{meta.dueDate}</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Progresso Geral</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Progress value={(completedStepsCount / totalSteps) * 100} className="w-[150px] h-4" />
              </div>
              <CardDescription className="text-center mt-2">
                {completedStepsCount} de {totalSteps} metas concluídas.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Tipos de Metas</CardTitle>
                <CardDescription>
                  Distribuição das metas por categoria.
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
                      <TableCell className="font-medium">Vendas</TableCell>
                      <TableCell className="text-right">2</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Financeiro</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Produto</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <MetaDialog open={isMetaDialogOpen} onOpenChange={setIsMetaDialogOpen} meta={selectedMeta} />
    </div>
  )
}
