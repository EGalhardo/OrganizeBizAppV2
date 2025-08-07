import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, CalendarCheck, Clock, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TarefasAgendadasDialog } from "@/components/dialogs/tarefas-agendadas-dialog"
import { useState } from "react"

export default function AgendarTarefasPage() {
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)

  const handleOpenTaskDialog = (task = null) => {
    setSelectedTask(task)
    setIsTaskDialogOpen(true)
  }
  const handleCloseTaskDialog = () => setIsTaskDialogOpen(false)

  const tasks = [
    { id: "1", title: "Revisar Relatório Mensal", description: "Analisar dados financeiros e de vendas.", dueDate: "2023-11-05", status: "Pendente", assignedTo: "Ana" },
    { id: "2", title: "Atualizar Estoque de Produtos", description: "Verificar e ajustar quantidades de produtos.", dueDate: "2023-10-30", status: "Em Progresso", assignedTo: "Bruno" },
    { id: "3", title: "Entrar em Contato com Clientes VIP", description: "Enviar ofertas exclusivas para clientes prioritários.", dueDate: "2023-10-28", status: "Concluída", assignedTo: "Carla" },
    { id: "4", title: "Pesquisa de Mercado para Novo Produto", description: "Coletar dados sobre a demanda do mercado.", dueDate: "2023-11-10", status: "Pendente", assignedTo: "Equipe" },
  ]

  const pendingTasks = tasks.filter(task => task.status === "Pendente" || task.status === "Em Progresso").length
  const completedTasks = tasks.filter(task => task.status === "Concluída").length

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Tarefas Agendadas</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie e acompanhe todas as tarefas agendadas para sua equipe.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => handleOpenTaskDialog()}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Agendar Nova Tarefa
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Tarefas Pendentes</CardDescription>
                  <CardTitle className="text-4xl">{pendingTasks}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Aguardando início ou em progresso
                  </div>
                </CardContent>
                <CardFooter>
                  <Clock className="h-4 w-4 text-orange-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Tarefas Concluídas</CardDescription>
                  <CardTitle className="text-4xl">{completedTasks}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Tarefas finalizadas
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
                  <TabsTrigger value="all">Todas as Tarefas</TabsTrigger>
                  <TabsTrigger value="pending">Pendentes</TabsTrigger>
                  <TabsTrigger value="completed">Concluídas</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="all">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Lista de Tarefas</CardTitle>
                    <CardDescription>
                      Todas as tarefas agendadas para a equipe.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tarefa</TableHead>
                          <TableHead className="hidden sm:table-cell">Atribuído a</TableHead>
                          <TableHead className="hidden sm:table-cell">Vencimento</TableHead>
                          <TableHead className="hidden md:table-cell">Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tasks.map((task) => (
                          <TableRow key={task.id} className="bg-accent">
                            <TableCell>
                              <div className="font-medium">{task.title}</div>
                              <div className="hidden text-sm text-muted-foreground md:inline">
                                {task.description}
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{task.assignedTo}</TableCell>
                            <TableCell className="hidden sm:table-cell">{task.dueDate}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge className="text-xs" variant={
                                task.status === "Concluída" ? "secondary" :
                                task.status === "Pendente" ? "outline" : "default"
                              }>
                                {task.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" onClick={() => handleOpenTaskDialog(task)}>Editar</Button>
                            </TableCell>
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
                    <CardTitle>Tarefas Pendentes</CardTitle>
                    <CardDescription>
                      Tarefas que ainda não foram concluídas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tarefa</TableHead>
                          <TableHead className="hidden sm:table-cell">Atribuído a</TableHead>
                          <TableHead className="text-right">Vencimento</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tasks.filter(t => t.status === "Pendente" || t.status === "Em Progresso").map((task) => (
                          <TableRow key={task.id}>
                            <TableCell className="font-medium">{task.title}</TableCell>
                            <TableCell className="hidden sm:table-cell">{task.assignedTo}</TableCell>
                            <TableCell className="text-right">{task.dueDate}</TableCell>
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
                    <CardTitle>Tarefas Concluídas</CardTitle>
                    <CardDescription>
                      Tarefas que já foram finalizadas.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tarefa</TableHead>
                          <TableHead className="hidden sm:table-cell">Atribuído a</TableHead>
                          <TableHead className="text-right">Data Conclusão</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tasks.filter(t => t.status === "Concluída").map((task) => (
                          <TableRow key={task.id}>
                            <TableCell className="font-medium">{task.title}</TableCell>
                            <TableCell className="hidden sm:table-cell">{task.assignedTo}</TableCell>
                            <TableCell className="text-right">{task.dueDate}</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Visão Geral das Tarefas</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <CalendarCheck className="h-6 w-6" />
                <span>{tasks.length}</span>
              </div>
              <CardDescription className="text-center mt-2">
                Total de tarefas agendadas.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Status</CardTitle>
                <CardDescription>
                  Quantidade de tarefas por status.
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
                      <TableCell className="font-medium">Pendente</TableCell>
                      <TableCell className="text-right">{tasks.filter(t => t.status === "Pendente").length}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Em Progresso</TableCell>
                      <TableCell className="text-right">{tasks.filter(t => t.status === "Em Progresso").length}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Concluída</TableCell>
                      <TableCell className="text-right">{tasks.filter(t => t.status === "Concluída").length}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cancelada</TableCell>
                      <TableCell className="text-right">{tasks.filter(t => t.status === "Cancelada").length}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <TarefasAgendadasDialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen} task={selectedTask} />
    </div>
  )
}
