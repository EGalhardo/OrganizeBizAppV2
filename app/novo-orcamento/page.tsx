'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PlusCircle, Trash2, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader
import { createClient } from '@/utils/supabase/client'

interface OrcamentoItem {
  id: number
  descricao: string
  quantidade: number
  valor_unitario: number
  total: number
}

interface Cliente {
  id: string
  nome: string
}

export default function NovoOrcamentoPage() {
  const [clienteId, setClienteId] = useState<string | null>(null)
  const [dataEmissao, setDataEmissao] = useState('')
  const [dataValidade, setDataValidade] = useState('')
  const [status, setStatus] = useState('pendente')
  const [observacoes, setObservacoes] = useState('')
  const [items, setItems] = useState<OrcamentoItem[]>([])
  const [newItemDescricao, setNewItemDescricao] = useState('')
  const [newItemQuantidade, setNewItemQuantidade] = useState<number>(1)
  const [newItemValorUnitario, setNewItemValorUnitario] = useState<number>(0)
  const [loading, setLoading] = useState(false)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const isMobile = useIsMobile() // Uso corrigido

  useEffect(() => {
    const fetchClientes = async () => {
      const supabase = createClient()
      const { data, error } = await supabase.from('clientes').select('id, nome')
      if (error) {
        toast({
          title: 'Erro ao carregar clientes',
          description: error.message,
          variant: 'destructive',
        })
      } else {
        setClientes(data || [])
      }
    }
    fetchClientes()

    // Set default dates
    const today = new Date()
    setDataEmissao(today.toISOString().split('T')[0])
    const futureDate = new Date(today)
    futureDate.setDate(today.getDate() + 7) // 7 days validity
    setDataValidade(futureDate.toISOString().split('T')[0])
  }, [])

  const handleAddItem = () => {
    if (newItemDescricao.trim() === '' || newItemQuantidade <= 0 || newItemValorUnitario < 0) {
      toast({
        title: 'Erro ao adicionar item',
        description: 'Por favor, preencha todos os campos do item corretamente.',
        variant: 'destructive',
      })
      return
    }
    const newItem: OrcamentoItem = {
      id: items.length + 1,
      descricao: newItemDescricao,
      quantidade: newItemQuantidade,
      valor_unitario: newItemValorUnitario,
      total: newItemQuantidade * newItemValorUnitario,
    }
    setItems([...items, newItem])
    setNewItemDescricao('')
    setNewItemQuantidade(1)
    setNewItemValorUnitario(0)
  }

  const handleRemoveItem = (id: number) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const calculateTotalOrcamento = () => {
    return items.reduce((sum, item) => sum + item.total, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clienteId || items.length === 0) {
      toast({
        title: 'Erro ao criar orçamento',
        description: 'Por favor, selecione um cliente e adicione pelo menos um item.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    const supabase = createClient()

    try {
      // 1. Inserir o orçamento principal
      const { data: orcamentoData, error: orcamentoError } = await supabase
        .from('orcamentos')
        .insert({
          cliente_id: clienteId,
          data_emissao: dataEmissao,
          data_validade: dataValidade,
          status,
          valor_total: calculateTotalOrcamento(),
          observacoes,
        })
        .select()
        .single()

      if (orcamentoError) throw orcamentoError

      // 2. Inserir os itens do orçamento
      const orcamentoItemsToInsert = items.map((item) => ({
        orcamento_id: orcamentoData.id,
        descricao: item.descricao,
        quantidade: item.quantidade,
        valor_unitario: item.valor_unitario,
        total: item.total,
      }))

      const { error: itemsError } = await supabase.from('orcamento_items').insert(orcamentoItemsToInsert)

      if (itemsError) throw itemsError

      toast({
        title: 'Sucesso!',
        description: 'Orçamento criado com sucesso.',
      })
      // Reset form
      setClienteId(null)
      setItems([])
      setObservacoes('')
      const today = new Date()
      setDataEmissao(today.toISOString().split('T')[0])
      const futureDate = new Date(today)
      futureDate.setDate(today.getDate() + 7)
      setDataValidade(futureDate.toISOString().split('T')[0])
    } catch (error: any) {
      toast({
        title: 'Erro ao criar orçamento',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Novo Orçamento" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col p-4 md:p-6">
        <Card className="w-full max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Criar Novo Orçamento</CardTitle>
            <CardDescription className="text-center">
              Preencha os detalhes para gerar um novo orçamento para seu cliente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="cliente">Cliente</Label>
                  <Select value={clienteId || ''} onValueChange={setClienteId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientes.map((cliente) => (
                        <SelectItem key={cliente.id} value={cliente.id}>
                          {cliente.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dataEmissao">Data de Emissão</Label>
                  <Input
                    id="dataEmissao"
                    type="date"
                    value={dataEmissao}
                    onChange={(e) => setDataEmissao(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dataValidade">Data de Validade</Label>
                  <Input
                    id="dataValidade"
                    type="date"
                    value={dataValidade}
                    onChange={(e) => setDataValidade(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="aprovado">Aprovado</SelectItem>
                      <SelectItem value="rejeitado">Rejeitado</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  placeholder="Adicione quaisquer observações relevantes para o orçamento..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                />
              </div>

              <h3 className="text-lg font-semibold mt-6 mb-4">Itens do Orçamento</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="newItemDescricao">Descrição</Label>
                  <Input
                    id="newItemDescricao"
                    placeholder="Descrição do item"
                    value={newItemDescricao}
                    onChange={(e) => setNewItemDescricao(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="newItemQuantidade">Qtd.</Label>
                  <Input
                    id="newItemQuantidade"
                    type="number"
                    value={newItemQuantidade}
                    onChange={(e) => setNewItemQuantidade(parseInt(e.target.value) || 0)}
                    min="1"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="newItemValorUnitario">Valor Unitário</Label>
                  <Input
                    id="newItemValorUnitario"
                    type="number"
                    value={newItemValorUnitario}
                    onChange={(e) => setNewItemValorUnitario(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    min="0"
                  />
                </div>
                <Button type="button" onClick={handleAddItem} className="md:col-span-4 lg:col-span-1">
                  <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Item
                </Button>
              </div>

              {items.length > 0 && (
                <div className="mt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead className="text-right">Qtd.</TableHead>
                        <TableHead className="text-right">Valor Unitário</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.descricao}</TableCell>
                          <TableCell className="text-right">{item.quantidade}</TableCell>
                          <TableCell className="text-right">{item.valor_unitario.toFixed(2)}</TableCell>
                          <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                              <span className="sr-only">Remover item</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end items-center mt-4 text-lg font-bold">
                    Total do Orçamento: {calculateTotalOrcamento().toFixed(2)} Kz
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full mt-6" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Gerando Orçamento...
                  </>
                ) : (
                  'Gerar Orçamento'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
