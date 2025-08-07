'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, PlusCircle, Search, Loader2, Eye, Edit, Trash2, LinkIcon, Share2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

interface Afiliado {
  id: string
  nome: string
  email: string
  codigo_afiliado: string
  data_registro: string
  status: 'ativo' | 'inativo' | 'pendente'
  total_indicados: number
  total_ganho: number
}

export default function AfiliadosPage() {
  const [afiliados, setAfiliados] = useState<Afiliado[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const isMobile = useIsMobile() // Uso corrigido

  const fetchAfiliados = async () => {
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('afiliados')
      .select('*')
      .order('data_registro', { ascending: false })

    if (error) {
      toast({
        title: 'Erro ao carregar afiliados',
        description: error.message,
        variant: 'destructive',
      })
      setAfiliados([])
    } else {
      setAfiliados(data as Afiliado[] || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchAfiliados()
  }, [])

  const handleCopyLink = (code: string) => {
    const affiliateLink = `${window.location.origin}/signup?ref=${code}`
    navigator.clipboard.writeText(affiliateLink)
    toast({
      title: 'Link Copiado!',
      description: 'O link de afiliado foi copiado para a área de transferência.',
    })
  }

  const handleShareLink = (code: string) => {
    const affiliateLink = `${window.location.origin}/signup?ref=${code}`
    if (navigator.share) {
      navigator.share({
        title: 'Junte-se a OrganizeBiz!',
        text: 'Use meu link de afiliado para se inscrever na OrganizeBiz e comece a organizar seu negócio hoje!',
        url: affiliateLink,
      })
        .then(() => toast({ title: 'Link Compartilhado!', description: 'O link de afiliado foi compartilhado.' }))
        .catch((error) => toast({ title: 'Erro ao Compartilhar', description: error.message, variant: 'destructive' }))
    } else {
      toast({
        title: 'Compartilhamento Não Suportado',
        description: 'Seu navegador não suporta a API de compartilhamento. Por favor, copie o link manualmente.',
        variant: 'destructive',
      })
    }
  }

  const handleDeleteAfiliado = async (id: string) => {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('afiliados')
      .delete()
      .eq('id', id)

    if (error) {
      toast({
        title: 'Erro ao excluir afiliado',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso!',
        description: 'Afiliado excluído com sucesso.',
      })
      fetchAfiliados() // Recarrega a lista
    }
    setLoading(false)
  }

  const filteredAfiliados = afiliados.filter((afiliado) =>
    afiliado.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    afiliado.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    afiliado.codigo_afiliado.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Afiliados" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col p-4 md:p-6">
        <Card className="w-full max-w-6xl mx-auto">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-2xl font-bold">Gestão de Afiliados</CardTitle>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Buscar afiliado..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              {/* <Link href="/novo-afiliado"> */}
              <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Novo Afiliado
              </Button>
              {/* </Link> */}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-500">Carregando afiliados...</span>
              </div>
            ) : filteredAfiliados.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>Nenhum afiliado encontrado.</p>
                <p>Comece adicionando novos afiliados!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Código</TableHead>
                      <TableHead>Registro</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Indicados</TableHead>
                      <TableHead className="text-right">Ganho Total</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAfiliados.map((afiliado) => (
                      <TableRow key={afiliado.id}>
                        <TableCell className="font-medium">{afiliado.nome}</TableCell>
                        <TableCell>{afiliado.email}</TableCell>
                        <TableCell>{afiliado.codigo_afiliado}</TableCell>
                        <TableCell>{new Date(afiliado.data_registro).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              afiliado.status === 'ativo'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : afiliado.status === 'pendente'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}
                          >
                            {afiliado.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">{afiliado.total_indicados}</TableCell>
                        <TableCell className="text-right">{afiliado.total_ganho.toFixed(2)} Kz</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleCopyLink(afiliado.codigo_afiliado)}>
                                <LinkIcon className="mr-2 h-4 w-4" /> Copiar Link
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleShareLink(afiliado.codigo_afiliado)}>
                                <Share2 className="mr-2 h-4 w-4" /> Compartilhar
                              </DropdownMenuItem>
                              {/* <DropdownMenuItem onClick={() => handleEditAfiliado(afiliado)}>
                                <Edit className="mr-2 h-4 w-4" /> Editar
                              </DropdownMenuItem> */}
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
                                      Esta ação não pode ser desfeita. Isso excluirá permanentemente este afiliado e removerá seus dados de nossos servidores.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteAfiliado(afiliado.id)}>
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
    </div>
  )
}
