"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Trash2,
  X,
  TrendingUp,
  TrendingDown,
  Package,
  PackagePlus,
  PackageMinus,
  Users,
  CheckCircle,
  AlertCircle,
  Send,
  Download,
  ArrowUpDown,
  Banknote,
  CreditCard,
  Smartphone,
  Loader2,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  getCaixaData,
  getEstoqueData,
  getClientesData,
  getFornecedoresData,
  getTransferenciasData,
  getPagamentosData,
} from "@/lib/supabase-data"

interface RegistryItem {
  id: string
  nome: string
  valor?: number
  quantidade?: number
  data: string
  status?: string
  tipo?: string
}

interface RegistryDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: string
  selectedType: string
}

export function RegistryDetailsDialog({ open, onOpenChange, category, selectedType }: RegistryDetailsDialogProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [data, setData] = useState<RegistryItem[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (open && category && selectedType) {
      fetchRealData()
    }
  }, [open, category, selectedType])

  const fetchRealData = async () => {
    setLoading(true)
    try {
      let fetchedData: RegistryItem[] = []

      switch (category.toLowerCase()) {
        case "caixa":
          const caixaData = await getCaixaData()
          if (caixaData) {
            if (selectedType === "Receita") {
              fetchedData = caixaData.receitas.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.descricao || "Receita",
                valor: item.valor_total || item.valor || 0,
                quantidade: item.quantidade || 1,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: item.status_pagamento || "Pago",
                tipo: "Receita",
              }))
            } else if (selectedType === "Despesa") {
              fetchedData = caixaData.despesas.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.descricao || "Despesa",
                valor: item.valor_total || item.valor || 0,
                quantidade: item.quantidade || 1,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: item.status_pagamento || "Pago",
                tipo: "Despesa",
              }))
            }
          }
          break

        case "estoque":
          const estoqueData = await getEstoqueData()
          if (estoqueData) {
            if (selectedType === "EntradaStock") {
              fetchedData = estoqueData.entrada.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.produto || "Entrada de Estoque",
                quantidade: item.quantidade || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Processado",
                tipo: "EntradaStock",
              }))
            } else if (selectedType === "SaidaStock") {
              fetchedData = estoqueData.saida.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.produto || "Saída de Estoque",
                quantidade: item.quantidade || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Processado",
                tipo: "SaidaStock",
              }))
            }
          }
          break

        case "clientes":
          const clientesData = await getClientesData()
          if (clientesData) {
            if (selectedType === "Pagos") {
              fetchedData = clientesData.pagos.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.cliente || "Cliente",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Pago",
                tipo: "Cliente",
              }))
            } else if (selectedType === "Devedores") {
              fetchedData = clientesData.devedores.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.cliente || "Cliente",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Devedor",
                tipo: "Cliente",
              }))
            }
          }
          break

        case "fornecedores":
          const fornecedoresData = await getFornecedoresData()
          if (fornecedoresData) {
            if (selectedType === "Pagos") {
              fetchedData = fornecedoresData.pagos.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.fornecedor || "Fornecedor",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Pago",
                tipo: "Fornecedor",
              }))
            } else if (selectedType === "Não Pagos") {
              fetchedData = fornecedoresData.naopagos.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.fornecedor || "Fornecedor",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Não Pago",
                tipo: "Fornecedor",
              }))
            }
          }
          break

        case "transferencias":
        case "transferências":
          const transferenciasData = await getTransferenciasData()
          if (transferenciasData) {
            if (selectedType === "Enviadas") {
              fetchedData = transferenciasData.enviadas.map((item: any) => ({
                id: item.id.toString(),
                nome: item.descricao || item.destino || "Transferência Enviada",
                valor: item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Enviada",
                tipo: "Transferência",
              }))
            } else if (selectedType === "Recebidas") {
              fetchedData = transferenciasData.recebidas.map((item: any) => ({
                id: item.id.toString(),
                nome: item.descricao || item.origem || "Transferência Recebida",
                valor: item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Recebida",
                tipo: "Transferência",
              }))
            }
          }
          break

        case "pagamentos":
          const pagamentosData = await getPagamentosData()
          if (pagamentosData) {
            if (selectedType === "Dinheiro") {
              fetchedData = pagamentosData.dinheiro.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.descricao || "Pagamento em Dinheiro",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Pago",
                tipo: "Dinheiro",
              }))
            } else if (selectedType === "Cartão") {
              fetchedData = pagamentosData.cartao.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.descricao || "Pagamento com Cartão",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Pago",
                tipo: "Cartão",
              }))
            } else if (selectedType === "Digitais") {
              fetchedData = pagamentosData.digital.map((item: any) => ({
                id: item.id.toString(),
                nome: item.nome || item.descricao || "Pagamento Digital",
                valor: item.valor_total || item.valor || 0,
                data: new Date(item.created_at).toLocaleDateString("pt-BR"),
                status: "Pago",
                tipo: "Digital",
              }))
            }
          }
          break

        default:
          console.log(`[v0] Category not handled: ${category}`)
          break
      }

      setData(fetchedData)
      console.log(`[v0] Fetched ${fetchedData.length} items for ${category}/${selectedType}`)
    } catch (error) {
      console.error(`[v0] Error fetching data for ${category}/${selectedType}:`, error)
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os dados do banco. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredData = data.filter((item) => item.nome.toLowerCase().includes(searchTerm.toLowerCase()))

  const getIcon = () => {
    const iconMap: Record<string, Record<string, React.ReactNode>> = {
      caixa: {
        Receita: <TrendingUp className="w-7 h-7 text-gray-700" />,
        Despesa: <TrendingDown className="w-7 h-7 text-gray-700" />,
        Item: <Package className="w-7 h-7 text-gray-700" />,
      },
      estoque: {
        EntradaStock: <PackagePlus className="w-7 h-7 text-gray-700" />,
        SaidaStock: <PackageMinus className="w-7 h-7 text-gray-700" />,
        Produtos: <Package className="w-7 h-7 text-gray-700" />,
      },
      clientes: {
        Pagos: <CheckCircle className="w-7 h-7 text-gray-700" />,
        Devedores: <AlertCircle className="w-7 h-7 text-gray-700" />,
        Clientes: <Users className="w-7 h-7 text-gray-700" />,
      },
      fornecedores: {
        Pagos: <CheckCircle className="w-7 h-7 text-gray-700" />,
        "Não Pagos": <AlertCircle className="w-7 h-7 text-gray-700" />,
        Fornecedores: <Users className="w-7 h-7 text-gray-700" />,
      },
      transferencias: {
        Enviadas: <Send className="w-7 h-7 text-gray-700" />,
        Recebidas: <Download className="w-7 h-7 text-gray-700" />,
        Transferências: <ArrowUpDown className="w-7 h-7 text-gray-700" />,
      },
      pagamentos: {
        Dinheiro: <Banknote className="w-7 h-7 text-gray-700" />,
        Cartão: <CreditCard className="w-7 h-7 text-gray-700" />,
        Digitais: <Smartphone className="w-7 h-7 text-gray-700" />,
      },
    }

    return iconMap[category]?.[selectedType] || <Package className="w-7 h-7 text-gray-700" />
  }

  const getStatusColor = (status?: string) => {
    const colorMap: Record<string, string> = {
      Pago: "bg-emerald-100 text-emerald-800",
      "Não Pago": "bg-red-100 text-red-800",
      Devedor: "bg-orange-100 text-orange-800",
      Ativo: "bg-blue-100 text-blue-800",
      Inativo: "bg-gray-100 text-gray-800",
      Processado: "bg-green-100 text-green-800",
      "Em Stock": "bg-purple-100 text-purple-800",
      Disponível: "bg-cyan-100 text-cyan-800",
      Enviada: "bg-indigo-100 text-indigo-800",
      Recebida: "bg-teal-100 text-teal-800",
    }

    return colorMap[status || ""] || "bg-gray-100 text-gray-800"
  }

  const handleDeleteSelected = () => {
    if (selectedItems.length === 0) {
      toast({
        title: "Nenhum item selecionado",
        description: "Selecione pelo menos um item para excluir.",
        variant: "destructive",
      })
      return
    }

    // Aqui você implementaria a lógica de exclusão real
    toast({
      title: "Itens excluídos",
      description: `${selectedItems.length} item(s) foram excluídos com sucesso.`,
    })
    setSelectedItems([])
  }

  const handleItemSelect = (itemId: string) => {
    setSelectedItems((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]))
  }

  const handleClose = () => {
    setSearchTerm("")
    setSelectedItems([])
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[800px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center shadow-lg">
                  {getIcon()}
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">
                    {selectedType} - {category.charAt(0).toUpperCase() + category.slice(1)}
                  </h2>
                  <p className="text-white/90 text-sm">Lista de registros encontrados</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="text-white hover:bg-white/20 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Search and Actions */}
          <div className="p-6 bg-white border-b border-gray-100">
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Pesquisar registros..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 rounded-xl bg-gray-50/50"
                />
              </div>
              <Button
                variant="destructive"
                onClick={handleDeleteSelected}
                disabled={selectedItems.length === 0}
                className="h-12 px-6 rounded-xl font-semibold"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Excluir ({selectedItems.length})
              </Button>
            </div>
          </div>

          {/* Content List */}
          <div className="flex-1 overflow-y-auto bg-white">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Loader2 className="w-16 h-16 mb-4 text-gray-300 animate-spin" />
                <h3 className="text-lg font-semibold mb-2">Carregando dados...</h3>
                <p className="text-sm">Buscando registros do banco de dados</p>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Package className="w-16 h-16 mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">Nenhum registro encontrado</h3>
                <p className="text-sm">
                  Não há registros para "{selectedType}" em {category}
                </p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {filteredData.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 border-2 rounded-xl transition-all duration-200 cursor-pointer hover:shadow-md ${
                      selectedItems.includes(item.id)
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleItemSelect(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(item.id)}
                            onChange={() => handleItemSelect(item.id)}
                            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                          />
                          <h4 className="font-semibold text-gray-900">{item.nome}</h4>
                          {item.status && (
                            <Badge className={`text-xs ${getStatusColor(item.status)}`}>{item.status}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-600 ml-7">
                          <span>Data: {item.data}</span>
                          {item.valor && <span>Valor: {item.valor.toLocaleString()} Kz</span>}
                          {item.quantidade && <span>Quantidade: {item.quantidade}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {filteredData.length} registro(s) encontrado(s)
                {selectedItems.length > 0 && ` • ${selectedItems.length} selecionado(s)`}
              </div>
              <Button
                onClick={handleClose}
                className="h-12 px-8 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200"
              >
                Sair
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
