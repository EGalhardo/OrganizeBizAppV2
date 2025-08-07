'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, PlusCircle, Search, Loader2, Eye, Edit, Trash2, Download } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { OrcamentoViewDialog } from '@/components/dialogs/orcamento-view-dialog'
import { OrcamentoEditDialog } from '@/components/dialogs/orcamento-edit-dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

interface Orcamento {
  id: string
  cliente_id: string
  clientes: { nome: string } // Supondo que a tabela 'clientes' tem uma coluna 'nome'
  data_emissao: string
  data_validade: string
  status: string
  valor_total: number
  observacoes: string
}

export default function OrcamentosPage() {
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedOrcamento, setSelectedOrcamento] = useState<Orcamento | null>(null)
  const isMobile = useIsMobile() // Uso corrigido

  const fetchOrcamentos = async () => {
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('orcamentos')
      .select(`
        id,
        cliente_id,
        data_emissao,
        data_validade,
        status,
        valor_total,
        observacoes,
        clientes (nome)
      `)
      .order('data_emissao', { ascending: false })

    if (error) {
      toast({
        title: 'Erro ao carregar orçamentos',
        description: error.message,
        variant: 'destructive',
      })
      setOrcamentos([])
    } else {
      setOrcamentos(data as Orcamento[] || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchOrcamentos()
  }, [])

  const handleViewOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setViewDialogOpen(true)
  }

  const handleEditOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setEditDialogOpen(true)
  }

  const handleDeleteOrcamento = async (id: string) => {
    setLoading(true)
    const supabase = createClient()
    const { error: deleteItemsError } = await supabase
      .from('orcamento_items')
      .delete()
      .eq('orcamento_id', id)

    if (deleteItemsError) {
      toast({
        title: 'Erro ao excluir itens do orçamento',
        description: deleteItemsError.message,
        variant: 'destructive',
      })
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from('orcamentos')
      .delete()
      .eq('id', id)

    if (error) {
      toast({
        title: 'Erro ao excluir orçamento',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso!',
        description: 'Orçamento excluído com sucesso.',
      })
      fetchOrcamentos() // Recarrega a lista
    }
    setLoading(false)
  }

  const handleDownloadOrcamento = (orcamento: Orcamento) => {
    // Lógica para gerar e baixar o PDF do orçamento
    toast({
      title: 'Download em breve',
      description: `Funcionalidade de download para o orçamento ${orcamento.id} será implementada.`,
    })
  }

  const filteredOrcamentos = orcamentos.filter((orcamento) =>
    orcamento.clientes?.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    orcamento.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    orcamento.status.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Orçamentos" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col p-4 md:p-6">
        <Card className="w-full max-w-6xl mx-auto">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-2xl font-bold">Lista de Orçamentos</CardTitle>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Buscar orçamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <Link href="/novo-orcamento">
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Novo Orçamento
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-500">Carregando orçamentos...</span>
              </div>
            ) : filteredOrcamentos.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>Nenhum orçamento encontrado.</p>
                <p>Comece criando um novo orçamento!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Emissão</TableHead>
                      <TableHead>Validade</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Valor Total</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrcamentos.map((orcamento) => (
                      <TableRow key={orcamento.id}>
                        <TableCell className="font-medium">{orcamento.id.substring(0, 8)}...</TableCell>
                        <TableCell>{orcamento.clientes?.nome || 'N/A'}</TableCell>
                        <TableCell>{new Date(orcamento.data_emissao).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(orcamento.data_validade).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              orcamento.status === 'aprovado'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : orcamento.status === 'pendente'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}
                          >
                            {orcamento.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">{orcamento.valor_total.toFixed(2)} Kz</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewOrcamento(orcamento)}>
                                <Eye className="mr-2 h-4 w-4" /> Visualizar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditOrcamento(orcamento)}>
                                <Edit className="mr-2 h-4 w-4" /> Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDownloadOrcamento(orcamento)}>
                                <Download className="mr-2 h-4 w-4" /> Baixar PDF
                              </DropdownMenuItem>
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
                                      Esta ação não pode ser desfeita. Isso excluirá permanentemente este orçamento e removerá seus dados de nossos servidores.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteOrcamento(orcamento.id)}>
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

      {selectedOrcamento && (
        <>
          <OrcamentoViewDialog
            open={viewDialogOpen}
            onOpenChange={setViewDialogOpen}
            orcamento={selectedOrcamento}
          />
          <OrcamentoEditDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            orcamento={selectedOrcamento}
            onSave={fetchOrcamentos} // Recarrega a lista após a edição
          />
        </>
      )}
    </div>
  )
}
