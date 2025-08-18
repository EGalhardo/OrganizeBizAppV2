"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Plus, Trash2, Save, ArrowLeft } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { useToast } from "@/components/ui/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { authService } from "@/lib/database"
import { ProtectedRoute } from "@/components/auth-guard"

interface FormItem {
  id: string
  descricao: string
  quantidade: number
  preco_unitario: number
  subtotal: number
}

export default function NovoOrcamentoPage() {
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const router = useRouter()

  const [clienteNome, setClienteNome] = useState("")
  const [clienteEmail, setClienteEmail] = useState("")
  const [clienteTelefone, setClienteTelefone] = useState("")
  const [clienteEndereco, setClienteEndereco] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [dataValidade, setDataValidade] = useState("")
  const [desconto, setDesconto] = useState(0)
  const [imposto, setImposto] = useState(0)
  const [itens, setItens] = useState<FormItem[]>([
    {
      id: "1",
      descricao: "",
      quantidade: 1,
      preco_unitario: 0,
      subtotal: 0,
    },
  ])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    // Set default validity date to 30 days from now
    const defaultDate = new Date()
    defaultDate.setDate(defaultDate.getDate() + 30)
    setDataValidade(defaultDate.toISOString().split("T")[0])
  }, [])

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
    }
    setItens([...itens, newItem])
  }

  const removeItem = (index: number) => {
    if (itens.length > 1) {
      setItens(itens.filter((_, i) => i !== index))
    }
  }

  const generateBudgetNumber = async () => {
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, "0")

    // Get count of budgets this month for sequential numbering
    const { count } = await supabase
      .from("orcamentos")
      .select("*", { count: "exact", head: true })
      .gte("data_criacao", `${year}-${month}-01`)
      .lt("data_criacao", `${year}-${month + 1 > 12 ? 1 : month + 1}-01`)

    const sequence = String((count || 0) + 1).padStart(3, "0")
    return `ORC-${year}${month}-${sequence}`
  }

  const handleSaveOrcamento = async () => {
    try {
      setLoading(true)
      console.log("[v0] Saving orçamento...")

      // Validation
      if (!clienteNome.trim()) {
        toast({
          title: "Erro de Validação",
          description: "Nome do cliente é obrigatório.",
          variant: "destructive",
        })
        return
      }

      if (itens.length === 0 || itens.every((item) => !item.descricao.trim())) {
        toast({
          title: "Erro de Validação",
          description: "Adicione pelo menos um item ao orçamento.",
          variant: "destructive",
        })
        return
      }

      const user = await authService.getCurrentUser()
      if (!user) {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para criar orçamentos.",
          variant: "destructive",
        })
        return
      }

      console.log("[v0] User authenticated:", user.id)

      // Generate budget number
      const numeroOrcamento = await generateBudgetNumber()
      console.log("[v0] Generated budget number:", numeroOrcamento)

      // Prepare budget data
      const orcamentoData = {
        numero_orcamento: numeroOrcamento,
        user_id: user.id,
        cliente_nome: clienteNome.trim(),
        cliente_email: clienteEmail.trim() || null,
        cliente_telefone: clienteTelefone.trim() || null,
        cliente_endereco: clienteEndereco.trim() || null,
        status: "rascunho" as const,
        subtotal,
        desconto,
        imposto,
        total,
        observacoes: observacoes.trim() || null,
        data_validade: dataValidade || null,
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString(),
        created_by: user.id,
        updated_by: user.id,
      }

      console.log("[v0] Saving orçamento data:", orcamentoData)

      // Save budget
      const { data: orcamento, error: orcamentoError } = await supabase
        .from("orcamentos")
        .insert(orcamentoData)
        .select()
        .single()

      if (orcamentoError) {
        console.error("[v0] Error saving orçamento:", orcamentoError)
        throw orcamentoError
      }

      console.log("[v0] Orçamento saved:", orcamento.id)

      // Save items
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

        console.log("[v0] Saving items:", itensData.length)

        const { error: itensError } = await supabase.from("orcamento_itens").insert(itensData)

        if (itensError) {
          console.error("[v0] Error saving items:", itensError)
          throw itensError
        }

        console.log("[v0] Items saved successfully")
      }

      toast({
        title: "Orçamento Criado!",
        description: `Orçamento ${numeroOrcamento} foi criado com sucesso.`,
      })

      // Redirect to budget list
      router.push("/orcamento")
    } catch (error) {
      console.error("[v0] Error in handleSaveOrcamento:", error)
      toast({
        title: "Erro ao Salvar",
        description: "Não foi possível criar o orçamento. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen w-full bg-background">
        <TopHeader title="Novo Orçamento" showBackButton={true} />
        <div className="flex flex-1">
          {!isMobile && <Sidebar />}
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto pb-20">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold">Criar Orçamento</h1>
                <Button onClick={() => router.back()} variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar
                </Button>
              </div>

              <Card className="shadow-sm mb-6 bg-white">
                <CardHeader>
                  <CardTitle>Informações do Cliente</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cliente-nome">Nome do Cliente *</Label>
                    <Input
                      id="cliente-nome"
                      value={clienteNome}
                      onChange={(e) => setClienteNome(e.target.value)}
                      placeholder="Nome completo do cliente"
                      required
                      className="border-[#E5E7EB]"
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
                      className="border-[#E5E7EB]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cliente-telefone">Telefone</Label>
                    <Input
                      id="cliente-telefone"
                      value={clienteTelefone}
                      onChange={(e) => setClienteTelefone(e.target.value)}
                      placeholder="+244 900 000 000"
                      className="border-[#E5E7EB]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="data-validade">Data de Validade</Label>
                    <Input
                      id="data-validade"
                      type="date"
                      value={dataValidade}
                      onChange={(e) => setDataValidade(e.target.value)}
                      className="border-[#E5E7EB]"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="cliente-endereco">Endereço</Label>
                    <Input
                      id="cliente-endereco"
                      value={clienteEndereco}
                      onChange={(e) => setClienteEndereco(e.target.value)}
                      placeholder="Endereço completo"
                      className="border-[#E5E7EB]"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm mb-6 bg-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Itens do Orçamento</CardTitle>
                  <Button onClick={addItem} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Item
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {itens.map((item, index) => (
                    <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 border rounded-lg">
                      <div className="md:col-span-5">
                        <Label htmlFor={`descricao-${index}`}>Descrição</Label>
                        <Input
                          id={`descricao-${index}`}
                          value={item.descricao}
                          onChange={(e) => handleItemChange(index, "descricao", e.target.value)}
                          placeholder="Descrição do item"
                          className="border-[#E5E7EB]"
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
                          className="border-[#E5E7EB]"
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
                          className="border-[#E5E7EB]"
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
                </CardContent>
              </Card>

              <Card className="shadow-sm mb-6 bg-white">
                <CardHeader>
                  <CardTitle>Totais e Ajustes</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="desconto">Desconto (Kz)</Label>
                    <Input
                      id="desconto"
                      type="number"
                      min="0"
                      step="0.01"
                      value={desconto}
                      onChange={(e) => setDesconto(Number.parseFloat(e.target.value) || 0)}
                      className="border-[#E5E7EB]"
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
                      className="border-[#E5E7EB]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Final</Label>
                    <div className="text-2xl font-bold text-primary">{formatCurrency(total)}</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm mb-6 bg-white">
                <CardHeader>
                  <CardTitle>Observações</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Observações adicionais sobre o orçamento..."
                    rows={4}
                    className="border-[#E5E7EB]"
                  />
                </CardContent>
              </Card>

              <Card className="shadow-sm mb-6 bg-white bg-muted/50">
                <CardHeader>
                  <CardTitle>Resumo do Orçamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Desconto:</span>
                    <span className="font-semibold text-red-600">-{formatCurrency(desconto)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Imposto:</span>
                    <span className="font-semibold">+{formatCurrency(imposto)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">{formatCurrency(total)}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <Button
                  onClick={handleSaveOrcamento}
                  disabled={loading || !clienteNome.trim()}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Salvar Orçamento
                    </>
                  )}
                </Button>
              </div>
            </div>
          </main>
        </div>
        {isMobile && <BottomNav />}
        <Toaster />
      </div>
    </ProtectedRoute>
  )
}
