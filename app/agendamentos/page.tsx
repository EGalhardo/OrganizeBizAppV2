import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Calendar, Clock, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"

export default function AgendamentosPage() {
  const [isAgendamentoDialogOpen, setIsAgendamentoDialogOpen] = useState(false)

  const handleOpenAgendamentoDialog = () => setIsAgendamentoDialogOpen(true)
  const handleCloseAgendamentoDialog = () => setIsAgendamentoDialogOpen(false)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Seus Agendamentos</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie todos os seus agendamentos e compromissos.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenAgendamentoDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Novo Agendamento
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Agendamentos Hoje</CardDescription>
                  <CardTitle className="text-4xl">5</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Compromissos para hoje
                  </div>
                </CardContent>
                <CardFooter>
                  <Calendar className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Agendamentos Pendentes</CardDescription>
                  <CardTitle className="text-4xl">10</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Aguardando confirmação
                  </div>
                </CardContent>
                <CardFooter>
                  <Clock className="h-4 w-4 text-orange-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="upcoming">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="upcoming">Próximos Agendamentos</TabsTrigger>
                  <TabsTrigger value="completed">Concluídos</TabsTrigger>
                </TabsList>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Exportar
                    </span>
                  </Button>
                </div>
              </div>
              <TabsContent value="upcoming">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Próximos Agendamentos</CardTitle>
                    <CardDescription>
                      Agendamentos futuros e pendentes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Título</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente/Contato</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="hidden md:table-cell">Hora</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Reunião com Cliente Alfa</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Discussão de projeto
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Cliente Alfa</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-25</TableCell>
                          <TableCell className="hidden md:table-cell">10:00 AM</TableCell>
                          <TableCell className="text-right">
                            <Badge className="text-xs" variant="outline">
                              Confirmado
                            </Badge>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Consulta Médica</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Check-up anual
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Dr. Silva</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-26</TableCell>
                          <TableCell className="hidden md:table-cell">02:00 PM</TableCell>
                          <TableCell className="text-right">
                            <Badge className="text-xs" variant="secondary">
                              Pendente
                            </Badge>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Treinamento de Equipe</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              Novas ferramentas
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Equipe Interna</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-27</TableCell>
                          <TableCell className="hidden md:table-cell">09:00 AM</TableCell>
                          <TableCell className="text-right">
                            <Badge className="text-xs" variant="outline">
                              Agendado
                            </Badge>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="completed">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Agendamentos Concluídos</CardTitle>
                    <CardDescription>
                      Agendamentos que já foram realizados.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Título</TableHead>
                          <TableHead className="hidden sm:table-cell">Cliente/Contato</TableHead>
                          <TableHead className="hidden sm:table-cell">Data</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Apresentação de Vendas</TableCell>
                          <TableCell className="hidden sm:table-cell">Cliente Beta</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-10</TableCell>
                          <TableCell className="text-right">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Manutenção de Equipamento</TableCell>
                          <TableCell className="hidden sm:table-cell">Técnico XYZ</TableCell>
                          <TableCell className="hidden sm:table-cell">2023-10-05</TableCell>
                          <TableCell className="text-right">
                            <Badge className="text-xs" variant="secondary">
                              Concluído
                            </Badge>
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
              <CardTitle className="text-lg font-semibold mb-4">Total de Agendamentos</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Calendar className="h-6 w-6" />
                <span>25</span>
              </div>
              <CardDescription className="text-center mt-2">
                Total de agendamentos este mês.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Tipos de Agendamento</CardTitle>
                <CardDescription>
                  Distribuição dos agendamentos por tipo.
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
                      <TableCell className="font-medium">Reunião</TableCell>
                      <TableCell className="text-right">10</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Consulta</TableCell>
                      <TableCell className="text-right">8</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Treinamento</TableCell>
                      <TableCell className="text-right">7</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      {/* Adicionar um diálogo para agendamento se necessário */}
      {/* <AgendamentoDialog open={isAgendamentoDialogOpen} onOpenChange={setIsAgendamentoDialogOpen} /> */}
    </div>
  )
}
