'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, PlusCircle, Search, Loader2, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { TarefasAgendadasDialog } from '@/components/dialogs/tarefas-agendadas-dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

interface Tarefa {
  id: string
  titulo: string
  descricao: string
  data_vencimento: string
  status: 'pendente' | 'concluida' | 'cancelada'
  prioridade: 'baixa' | 'media' | 'alta'
  trabalhador_id: string | null
  trabalhadores: { nome: string } | null // Para exibir o nome do trabalhador
}

export default function TarefasAgendadasPage() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTarefa, setSelectedTarefa] = useState<Tarefa | null>(null)
  const isMobile = useIsMobile() // Uso corrigido

  const fetchTarefas = async () => {
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('tarefas_agendadas')
      .select(`
        id,
        titulo,
        descricao,
        data_vencimento,
        status,
        prioridade,
        trabalhador_id,
        trabalhadores (nome)
      `)
      .order('data_vencimento', { ascending: true })

    if (error) {
      toast({
        title: 'Erro ao carregar tarefas',
        description: error.message,
        variant: 'destructive',
      })
      setTarefas([])
    } else {
      setTarefas(data as Tarefa[] || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchTarefas()
  }, [])

  const handleEditTarefa = (tarefa: Tarefa) => {
    setSelectedTarefa(tarefa)
    setDialogOpen(true)
  }

  const handleDeleteTarefa = async (id: string) => {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('tarefas_agendadas')
      .delete()
      .eq('id', id)

    if (error) {
      toast({
        title: 'Erro ao excluir tarefa',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso!',
        description: 'Tarefa excluída com sucesso.',
      })
      fetchTarefas() // Recarrega a lista
    }
    setLoading(false)
  }

  const handleUpdateStatus = async (id: string, newStatus: 'pendente' | 'concluida' | 'cancelada') => {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('tarefas_agendadas')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      toast({
        title: 'Erro ao atualizar status',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso!',
        description: `Status da tarefa atualizado para ${newStatus}.`,
      })
      fetchTarefas() // Recarrega a lista
    }
    setLoading(false)
  }

  const filteredTarefas = tarefas.filter((tarefa) =>
    tarefa.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tarefa.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tarefa.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tarefa.trabalhadores?.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Tarefas Agendadas" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col p-4 md:p-6">
        <Card className="w-full max-w-6xl mx-auto">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-2xl font-bold">Minhas Tarefas</CardTitle>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Buscar tarefa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <Link href="/agendar-tarefas">
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Agendar Nova Tarefa
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-500">Carregando tarefas...</span>
              </div>
            ) : filteredTarefas.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>Nenhuma tarefa agendada encontrada.</p>
                <p>Comece agendando uma nova tarefa!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Título</TableHead>
                      <TableHead>Trabalhador</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Prioridade</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTarefas.map((tarefa) => (
                      <TableRow key={tarefa.id}>
                        <TableCell className="font-medium">{tarefa.titulo}</TableCell>
                        <TableCell>{tarefa.trabalhadores?.nome || 'Não atribuído'}</TableCell>
                        <TableCell>{new Date(tarefa.data_vencimento).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              tarefa.status === 'concluida'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : tarefa.status === 'pendente'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}
                          >
                            {tarefa.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              tarefa.prioridade === 'alta'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                : tarefa.prioridade === 'media'
                                ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}
                          >
                            {tarefa.prioridade}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditTarefa(tarefa)}>
                                <Edit className="mr-2 h-4 w-4" /> Editar
                              </DropdownMenuItem>
                              {tarefa.status !== 'concluida' && (
                                <DropdownMenuItem onClick={() => handleUpdateStatus(tarefa.id, 'concluida')}>
                                  <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Marcar como Concluída
                                </DropdownMenuItem>
                              )}
                              {tarefa.status !== 'cancelada' && (
                                <DropdownMenuItem onClick={() => handleUpdateStatus(tarefa.id, 'cancelada')}>
                                  <XCircle className="mr-2 h-4 w-4 text-red-500" /> Marcar como Cancelada
                                </DropdownMenuItem>
                              )}
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4 text-red-500" /> Excluir
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta ação não pode ser desfeita. Isso excluirá permanentemente esta tarefa.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteTarefa(tarefa.id)}>
                                      Continuar
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {selectedTarefa && (
        <TarefasAgendadasDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          tarefa={selectedTarefa}
          onSave={fetchTarefas} // Recarrega a lista após salvar
        />
      )}
    </div>
  )
}
