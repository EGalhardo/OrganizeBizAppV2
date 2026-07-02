"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { PlusCircle, Trash2, Save, History } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { authService } from "@/lib/database"
import type { Orcamento } from "@/lib/types"

interface FormItem {
  id: string
  descricao: string
  quantidade: number
  preco_unitario: number
  subtotal: number
  ordem: number
}

interface OrcamentoEditDialogProps {
  isOpen: boolean
  onClose: () => void
  orcamento: Orcamento
  onSave: (updatedOrcamento: Orcamento) => void
}

export function OrcamentoEditDialog({ isOpen, onClose, orcamento, onSave }: OrcamentoEditDialogProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [clienteNome, setClienteNome] = useState("")
  const [clienteEmail, setClienteEmail] = useState("")
  const [clienteTelefone, setClienteTelefone] = useState("")
  const [clienteEndereco, setClienteEndereco] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [dataValidade, setDataValidade] = useState("")
  const [desconto, setDesconto] = useState(0)
  const [imposto, setImposto] = useState(0)
  const [status, setStatus] = useState<string>("rascunho")
  const [itens, setItens] = useState<FormItem[]>([])

  useEffect(() => {
    if (orcamento) {
      setClienteNome(orcamento.cliente_nome || "")
      setClienteEmail(orcamento.cliente_email || "")
      setClienteTelefone(orcamento.cliente_telefone || "")
      setClienteEndereco(orcamento.cliente_endereco || "")
      setObservacoes(orcamento.observacoes || "")
      setDataValidade(orcamento.data_validade ? orcamento.data_validade.split("T")[0] : "")
      setDesconto(orcamento.desconto || 0)
      setImposto(orcamento.imposto || 0)
      setStatus(orcamento.status)

      // Convert orcamento items to form items
      const formItens =
        orcamento.orcamento_itens?.map((item, index) => ({
          id: item.id,
          descricao: item.descricao,
          quantidade: item.quantidade,
          preco_unitario: item.preco_unitario,
          subtotal: item.subtotal,
          ordem: item.ordem || index + 1,
        })) || []

      setItens(
        formItens.length > 0
          ? formItens
          : [
              {
                id: "1",
                descricao: "",
                quantidade: 1,
                preco_unitario: 0,
                subtotal: 0,
                ordem: 1,
              },
            ],
      )
    }
  }, [orcamento])

  const subtotal = itens.reduce((sum, item) => sum + item.subtotal, 0)
  const total = subtotal - desconto + imposto

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const handleItemChange = (index: number, field: keyof FormItem, value: string | number) => {
    const updatedItens = itens.map((item, i) => {
      if (i === index) {
        const updatedItem = { ...item, [field]: value }
        // Recalculate subtotal when quantity or price changes
        if (field === "quantidade" || field === "preco_unitario") {
          updatedItem.subtotal = updatedItem.quantidade * updatedItem.preco_unitario
        }
        return updatedItem
      }
      return item
    })
    setItens(updatedItens)
  }

  const addItem = () => {
    const newItem: FormItem = {
      id: Date.now().toString(),
      descricao: "",
      quantidade: 1,
      preco_unitario: 0,
      subtotal: 0,
      ordem: itens.length + 1,
    }
    setItens([...itens, newItem])
  }

  const removeItem = (index: number) => {
    if (itens.length > 1) {
      setItens(itens.filter((_, i) => i !== index))
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      console.log("[v0] Saving orçamento changes...")

      // Validation
      if (!clienteNome.trim()) {
        toast({
          title: "Erro de Validação",
          description: "Nome do cliente é obrigatório.",
          variant: "destructive",
        })
        return
      }

      const user = await authService.getCurrentUser()
      if (!user) {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para editar orçamentos.",
          variant: "destructive",
        })
        return
      }

      // Create history entry before updating
      const historyData = {
        orcamento_id: orcamento.id,
        versao: 1, // TODO: Implement proper versioning
        alteracao_tipo: "edicao",
        alteracao_descricao: "Orçamento editado pelo usuário",
        dados_anteriores: {
          cliente_nome: orcamento.cliente_nome,
          total: orcamento.total,
          status: orcamento.status,
        },
        dados_novos: {
          cliente_nome: clienteNome,
          total: total,
          status: status,
        },
        user_id: user.id,
      }

      const { error: historyError } = await supabase.from("orcamento_historico").insert(historyData)

      if (historyError) {
        console.error("[v0] Error saving history:", historyError)
        // Don't fail the update if history fails
      }

      // Update budget
      const orcamentoData = {
        cliente_nome: clienteNome.trim(),
        cliente_email: clienteEmail.trim() || null,
        cliente_telefone: clienteTelefone.trim() || null,
        cliente_endereco: clienteEndereco.trim() || null,
        status: status as any,
        subtotal,
        desconto,
        imposto,
        total,
        observacoes: observacoes.trim() || null,
        data_validade: dataValidade || null,
        data_atualizacao: new Date().toISOString(),
        updated_by: user.id,
      }

      const { error: orcamentoError } = await supabase.from("orcamentos").update(orcamentoData).eq("id", orcamento.id)

      if (orcamentoError) {
        console.error("[v0] Error updating orçamento:", orcamentoError)
        throw orcamentoError
      }

      // Delete existing items and insert new ones
      const { error: deleteError } = await supabase.from("orcamento_itens").delete().eq("orcamento_id", orcamento.id)

      if (deleteError) {
        console.error("[v0] Error deleting old items:", deleteError)
        throw deleteError
      }

      // Insert new items
      const validItens = itens.filter((item) => item.descricao.trim())
      if (validItens.length > 0) {
        const itensData = validItens.map((item, index) => ({
          orcamento_id: orcamento.id,
          descricao: item.descricao.trim(),
          quantidade: item.quantidade,
          preco_unitario: item.preco_unitario,
          subtotal: item.subtotal,
          ordem: index + 1,
        }))

        const { error: itensError } = await supabase.from("orcamento_itens").insert(itensData)

        if (itensError) {
          console.error("[v0] Error inserting new items:", itensError)
          throw itensError
        }
      }

      // Create updated orcamento object for callback
      const updatedOrcamento: Orcamento = {
        ...orcamento,
        ...orcamentoData,
        orcamento_itens: validItens.map((item, index) => ({
          id: item.id,
          orcamento_id: orcamento.id,
          descricao: item.descricao,
          quantidade: item.quantidade,
          preco_unitario: item.preco_unitario,
          subtotal: item.subtotal,
          ordem: index + 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })),
      }

      onSave(updatedOrcamento)
      onClose()

      toast({
        title: "Orçamento Atualizado!",
        description: "As alterações foram salvas com sucesso.",
      })
    } catch (error) {
      console.error("[v0] Error in handleSave:", error)
      toast({
        title: "Erro ao Salvar",
        description: "Não foi possível salvar as alterações. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Editar Orçamento {orcamento.numero_orcamento}
          </DialogTitle>
          <DialogDescription>Faça alterações no orçamento e clique em salvar quando terminar.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Informações do Cliente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cliente-nome">Nome do Cliente *</Label>
                <Input
                  id="cliente-nome"
                  value={clienteNome}
                  onChange={(e) => setClienteNome(e.target.value)}
                  placeholder="Nome completo do cliente"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cliente-email">Email</Label>
                <Input
                  id="cliente-email"
                  type="email"
                  value={clienteEmail}
                  onChange={(e) => setClienteEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cliente-telefone">Telefone</Label>
                <Input
                  id="cliente-telefone"
                  value={clienteTelefone}
                  onChange={(e) => setClienteTelefone(e.target.value)}
                  placeholder="+244 900 000 000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data-validade">Data de Validade</Label>
                <Input
                  id="data-validade"
                  type="date"
                  value={dataValidade}
                  onChange={(e) => setDataValidade(e.target.value)}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="cliente-endereco">Endereço</Label>
                <Input
                  id="cliente-endereco"
                  value={clienteEndereco}
                  onChange={(e) => setClienteEndereco(e.target.value)}
                  placeholder="Endereço completo"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Status do Orçamento</h3>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full md:w-[300px]">
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rascunho">Rascunho</SelectItem>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="aprovado">Aprovado</SelectItem>
                <SelectItem value="rejeitado">Rejeitado</SelectItem>
                <SelectItem value="convertido">Convertido</SelectItem>
                <SelectItem value="expirado">Expirado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Itens do Orçamento</h3>
              <Button onClick={addItem} size="sm">
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Item
              </Button>
            </div>

            <div className="space-y-4">
              {itens.map((item, index) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 border rounded-lg">
                  <div className="md:col-span-5">
                    <Label htmlFor={`descricao-${index}`}>Descrição</Label>
                    <Input
                      id={`descricao-${index}`}
                      value={item.descricao}
                      onChange={(e) => handleItemChange(index, "descricao", e.target.value)}
                      placeholder="Descrição do item"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor={`quantidade-${index}`}>Quantidade</Label>
                    <Input
                      id={`quantidade-${index}`}
                      type="number"
                      min="1"
                      value={item.quantidade}
                      onChange={(e) => handleItemChange(index, "quantidade", Number.parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Label htmlFor={`preco-${index}`}>Preço Unitário (Kz)</Label>
                    <Input
                      id={`preco-${index}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.preco_unitario}
                      onChange={(e) =>
                        handleItemChange(index, "preco_unitario", Number.parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div className="md:col-span-1 flex items-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={itens.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="md:col-span-12">
                    <p className="text-sm text-muted-foreground">
                      Subtotal: <span className="font-semibold">{formatCurrency(item.subtotal)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Totais e Ajustes</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="desconto">Desconto (Kz)</Label>
                <Input
                  id="desconto"
                  type="number"
                  min="0"
                  step="0.01"
                  value={desconto}
                  onChange={(e) => setDesconto(Number.parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="imposto">Imposto (Kz)</Label>
                <Input
                  id="imposto"
                  type="number"
                  min="0"
                  step="0.01"
                  value={imposto}
                  onChange={(e) => setImposto(Number.parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label>Total Final</Label>
                <div className="text-2xl font-bold text-primary">{formatCurrency(total)}</div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Observações</h3>
            <Textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações adicionais sobre o orçamento..."
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading || !clienteNome.trim()}>
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Salvando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Salvar Alterações
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
