import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Users, UserCheck, UserMinus } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"

export default function UsuariosPage() {
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)

  const handleOpenUserDialog = () => setIsUserDialogOpen(true)
  const handleCloseUserDialog = () => setIsUserDialogOpen(false)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Gerenciamento de Usuários</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Gerencie os usuários da sua plataforma e seus acessos.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleOpenUserDialog}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Novo Usuário
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total de Usuários</CardDescription>
                  <CardTitle className="text-4xl">15</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Incluindo administradores e funcionários
                  </div>
                </CardContent>
                <CardFooter>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Usuários Ativos</CardDescription>
                  <CardTitle className="text-4xl">12</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Usuários que acessaram na última semana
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
                  <TabsTrigger value="all">Todos os Usuários</TabsTrigger>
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
                    <CardTitle>Lista de Usuários</CardTitle>
                    <CardDescription>
                      Todos os usuários registrados na plataforma.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Email</TableHead>
                          <TableHead className="hidden sm:table-cell">Função</TableHead>
                          <TableHead className="hidden md:table-cell">Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="bg-accent">
                          <TableCell>
                            <div className="font-medium">Administrador Geral</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              admin@empresa.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Administrador</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="secondary">
                              Ativo
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">Online</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">Editar</Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">João Funcionário</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              joao@empresa.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Funcionário</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="outline">
                              Ativo
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">Online</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">Editar</Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <div className="font-medium">Maria Inativa</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">
                              maria@empresa.com
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">Funcionário</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge className="text-xs" variant="destructive">
                              Inativo
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">Offline</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">Editar</Button>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="active">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Usuários Ativos</CardTitle>
                    <CardDescription>
                      Usuários que estão atualmente ativos na plataforma.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Email</TableHead>
                          <TableHead className="text-right">Função</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Administrador Geral</TableCell>
                          <TableCell className="hidden sm:table-cell">admin@empresa.com</TableCell>
                          <TableCell className="text-right">Administrador</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">João Funcionário</TableCell>
                          <TableCell className="hidden sm:table-cell">joao@empresa.com</TableCell>
                          <TableCell className="text-right">Funcionário</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="inactive">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Usuários Inativos</CardTitle>
                    <CardDescription>
                      Usuários que não acessaram a plataforma recentemente.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead className="hidden sm:table-cell">Email</TableHead>
                          <TableHead className="text-right">Função</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Maria Inativa</TableCell>
                          <TableCell className="hidden sm:table-cell">maria@empresa.com</TableCell>
                          <TableCell className="text-right">Funcionário</TableCell>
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
              <CardTitle className="text-lg font-semibold mb-4">Funções de Usuário</CardTitle>
              <div className="flex items-center gap-2 text-2xl font-bold text-blue-600">
                <Users className="h-6 w-6" />
                <span>3</span>
              </div>
              <CardDescription className="text-center mt-2">
                Número de funções de usuário distintas.
              </CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Função</CardTitle>
                <CardDescription>
                  Quantidade de usuários por cada função.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Função</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Administrador</TableCell>
                      <TableCell className="text-right">2</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Funcionário</TableCell>
                      <TableCell className="text-right">10</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Convidado</TableCell>
                      <TableCell className="text-right">3</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      {/* Adicionar um diálogo para adicionar/editar usuário se necessário */}
      {/* <UserDialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen} /> */}
    </div>
  )
}
