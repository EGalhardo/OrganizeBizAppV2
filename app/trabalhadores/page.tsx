import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Users, UserCheck, UserMinus } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"

export default function TrabalhadoresPage() {
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false)

  const handleOpenWorkerDialog = () => setIsWorkerDialogOpen(true)
  const handleCloseWorkerDialog = () => setIsWorkerDialogOpen(false)

  const workers = [
    { id: "1", name: "Ana Costa", role: "Gerente de Vendas", status: "Ativo", hireDate: "2022-01-15" },
    { id: "2", name: "Bruno Fernandes", role: "Analista Financeiro", status: "Ativo", hireDate: "2022-03-01" },
    { id: "3", name: "Carla Dias", role: "Suporte ao Cliente", status: "Férias", hireDate: "2023-05-20" },
    { id: "4", name: "Diogo Santos", role: "Desenvolvedor", status: "Inativo", hireDate: "2021-11-10" },
  ]

  const activeWorkers = workers.filter(worker => worker.status === "Ativo").length
  const totalWorkers = workers.length

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Gestão de Trabalhadores</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie sua equipe, seus cargos e status.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenWorkerDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Novo Trabalhador
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total de Trabalhadores</CardDescription>
                  <CardTitle className="text-4xl">{totalWorkers}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Membros da sua equipe
                  </div>
                </CardContent>
                <CardFooter>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Trabalhadores Ativos</CardDescription>
                  <CardTitle className="text-4xl">{activeWorkers}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Atualmente em serviço
                  </div>
                </CardContent>
                <CardFooter>
                  <UserCheck className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
            </div>
            <Tabs defaultValue="all">
              <div className="flex items-center">
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="active">Ativos</TabsTrigger>
                  <TabsTrigger value="inactive">Inativos</TabsTrigger>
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
              <TabsContent value="all">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Lista de Trabalhadores</CardTitle>
                    <CardDescription>
                      Todos os membros da sua equipe.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Cargo</TableHead>
                          <TableHead className="hidden sm:table-cell">Data Contratação</TableHead>
                          <TableHead className="hidden md:table-cell">Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {workers.map((worker) => (
                          <TableRow key={worker.id} className="bg-accent">
                            <TableCell>
                              <div className="font-medium">{worker.name}</div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{worker.role}</TableCell>
                            <TableCell className="hidden sm:table-cell">{worker.hireDate}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge className="text-xs" variant={
                                worker.status === "Ativo" ? "secondary" :
                                worker.status === "Férias" ? "outline" : "destructive"
                              }>
                                {worker.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm">Editar</Button>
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
                    <CardTitle>Trabalhadores Ativos</CardTitle>
                    <CardDescription>
                      Membros da equipe que estão atualmente em serviço.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Cargo</TableHead>
                          <TableHead className="text-right">Data Contratação</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {workers.filter(w => w.status === "Ativo").map((worker) => (
                          <TableRow key={worker.id}>
                            <TableCell className="font-medium">{worker.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">{worker.role}</TableCell>
                            <TableCell className="text-right">{worker.hireDate}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="inactive">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Trabalhadores Inativos</CardTitle>
                    <CardDescription>
                      Membros da equipe que estão de férias, licença ou inativos.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Cargo</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {workers.filter(w => w.status !== "Ativo").map((worker) => (
                          <TableRow key={worker.id}>
                            <TableCell className="font-medium">{worker.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">{worker.role}</TableCell>
                            <TableCell className="text-right">
                              <Badge className="text-xs" variant={worker.status === "Férias" ? "outline" : "destructive"}>
                                {worker.status}
                              </Badge>
                            </TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Cargos na Equipe</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Users className="h-6 w-6" />
                <span>4</span>
              </div>
              <CardDescription className="text-center mt-2">
                Número de cargos distintos na sua equipe.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Cargo</CardTitle>
                <CardDescription>
                  Quantidade de trabalhadores por cada cargo.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cargo</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Gerente de Vendas</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Analista Financeiro</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Suporte ao Cliente</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Desenvolvedor</TableCell>
                      <TableCell className="text-right">1</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      {/* Adicionar um diálogo para adicionar/editar trabalhador se necessário */}
      {/* <WorkerDialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen} /> */}
    </div>
  )
}
