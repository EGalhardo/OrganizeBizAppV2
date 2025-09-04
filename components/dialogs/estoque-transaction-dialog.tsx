"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, Package, Target, Hash, FileText, CheckCircle, Search, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { EstoqueTransaction } from "@/lib/types"

interface EstoqueTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<EstoqueTransaction, "id" | "data">) => void
}

interface EstoqueItem {
  id: string
  nome: string
  preco_unitario: number
  estoque_atual?: number
}

export function EstoqueTransactionDialog({ open, onOpenChange, onSubmit }: EstoqueTransactionDialogProps) {
  const [formData, setFormData] = useState({
    tipo: "",
    nome: "",
    quantidade: "",
    valorTotal: "",
    anexo: "",
    precoUnitario: "",
  })

  const [estoqueItems, setEstoqueItems] = useState<EstoqueItem[]>([])
  const [filteredItems, setFilteredItems] = useState<EstoqueItem[]>([])
  const [showItemSuggestions, setShowItemSuggestions] = useState(false)
  const [selectedItem, setSelectedItem] = useState<EstoqueItem | null>(null)
  const [stockAlert, setStockAlert] = useState("")

  const fetchEstoqueItems = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("estoque_items").select("id, nome, preco_unitario").order("nome")

      if (error) {
        console.error("[v0] Erro ao buscar itens do estoque:", error)
        return
      }

      console.log("[v0] Itens do estoque carregados:", data?.length || 0)
      setEstoqueItems(data || [])
    } catch (error) {
      console.error("[v0] Erro ao conectar com Supabase:", error)
    }
  }

  const calculateCurrentStock = async (itemName: string): Promise<number> => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("estoque_movimentacoes")
        .select("tipo, quantidade")
        .eq("nome", itemName)

      if (error) {
        console.error("[v0] Erro ao calcular estoque:", error)
        return 0
      }

      let currentStock = 0
      data?.forEach((mov) => {
        if (mov.tipo === "EntradaStock") {
          currentStock += mov.quantidade
        } else if (mov.tipo === "SaidaStock") {
          currentStock -= mov.quantidade
        }
      })

      return Math.max(0, currentStock)
    } catch (error) {
      console.error("[v0] Erro ao calcular estoque:", error)
      return 0
    }
  }

  useEffect(() => {
    if (open) {
      fetchEstoqueItems()
    }
  }, [open])

  useEffect(() => {
    if (formData.nome.trim()) {
      const filtered = estoqueItems.filter((item) => item.nome.toLowerCase().includes(formData.nome.toLowerCase()))
      setFilteredItems(filtered)
      setShowItemSuggestions(filtered.length > 0)
    } else {
      // Mostrar todos os itens quando campo está vazio
      setFilteredItems(estoqueItems)
      setShowItemSuggestions(false) // Só mostra quando focado
    }

    console.log(
      "[v0] Filtro aplicado - Total de itens:",
      estoqueItems.length,
      "Filtrados:",
      formData.nome
        ? estoqueItems.filter((item) => item.nome.toLowerCase().includes(formData.nome.toLowerCase())).length
        : estoqueItems.length,
    )
  }, [formData.nome, estoqueItems])

  useEffect(() => {
    if (formData.precoUnitario && formData.quantidade) {
      const precoUnitario = Number.parseFloat(formData.precoUnitario)
      const quantidade = Number.parseInt(formData.quantidade)
      if (!isNaN(precoUnitario) && !isNaN(quantidade)) {
        const valorTotal = (precoUnitario * quantidade).toFixed(2)
        setFormData((prev) => ({ ...prev, valorTotal }))
      }
    }
  }, [formData.precoUnitario, formData.quantidade])

  useEffect(() => {
    const checkStock = async () => {
      if (formData.tipo === "SaidaStock" && selectedItem && formData.quantidade) {
        const quantidade = Number.parseInt(formData.quantidade)
        if (!isNaN(quantidade)) {
          const currentStock = await calculateCurrentStock(selectedItem.nome)
          if (quantidade > currentStock) {
            setStockAlert(`⚠️ Quantidade solicitada (${quantidade}) é maior que o estoque disponível (${currentStock})`)
          } else {
            setStockAlert("")
          }
        }
      } else {
        setStockAlert("")
      }
    }

    checkStock()
  }, [formData.tipo, formData.quantidade, selectedItem])

  const handleSelectItem = (item: EstoqueItem) => {
    setSelectedItem(item)
    setFormData((prev) => ({
      ...prev,
      nome: item.nome,
      precoUnitario: item.preco_unitario.toString(),
    }))
    setShowItemSuggestions(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.tipo || !formData.nome || !formData.quantidade || !formData.valorTotal) {
      return
    }

    if (stockAlert) {
      toast.error("Não é possível registrar saída maior que o estoque disponível")
      return
    }

    onSubmit({
      tipo: formData.tipo as "EntradaStock" | "SaidaStock",
      nome: formData.nome,
      quantidade: Number.parseInt(formData.quantidade),
      valorTotal: Number.parseFloat(formData.valorTotal),
      anexo: formData.anexo || undefined,
    })

    // Reset form
    setFormData({
      tipo: "",
      nome: "",
      quantidade: "",
      valorTotal: "",
      anexo: "",
      precoUnitario: "",
    })
    setSelectedItem(null)
    setStockAlert("")

    onOpenChange(false)
  }

  const handleCancel = () => {
    setFormData({
      tipo: "",
      nome: "",
      quantidade: "",
      valorTotal: "",
      anexo: "",
      precoUnitario: "",
    })
    setSelectedItem(null)
    setStockAlert("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Package className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Registrar Movimentação - Estoque</h2>
                  <p className="text-white/90 text-sm">Adicione entrada ou saída de produtos</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tipo */}
                <div className="space-y-3">
                  <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tipo
                  </Label>
                  <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                    <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 shadow-xl">
                      <SelectItem
                        value="EntradaStock"
                        className="hover:bg-emerald-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          EntradaStock
                        </div>
                      </SelectItem>
                      <SelectItem value="SaidaStock" className="hover:bg-red-50 rounded-lg mx-1 my-0.5 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          SaidaStock
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Nome com Dropdown Dinâmico */}
                <div className="space-y-3 relative">
                  <Label htmlFor="nome" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Nome do Produto
                  </Label>
                  <div className="relative">
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      placeholder="Digite para buscar produto..."
                      required
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pr-10"
                      onFocus={() => {
                        if (formData.nome.trim()) {
                          setShowItemSuggestions(filteredItems.length > 0)
                        } else {
                          setFilteredItems(estoqueItems)
                          setShowItemSuggestions(estoqueItems.length > 0)
                        }
                        console.log("[v0] Campo Nome focado - Itens disponíveis:", estoqueItems.length)
                      }}
                      onBlur={() => {
                        setTimeout(() => setShowItemSuggestions(false), 200)
                      }}
                    />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                    {showItemSuggestions && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                        {filteredItems.length > 0 ? (
                          filteredItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectItem(item)}
                              className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                            >
                              <div className="font-medium text-gray-900">{item.nome}</div>
                              <div className="text-sm text-gray-500">Kz {item.preco_unitario.toFixed(2)}</div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-gray-500 text-sm">
                            {estoqueItems.length === 0 ? "Nenhum produto cadastrado" : "Nenhum produto encontrado"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="precoUnitario" className="text-sm font-semibold text-gray-800">
                    Preço Unitário
                  </Label>
                  <div className="relative">
                    <Input
                      id="precoUnitario"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.precoUnitario}
                      onChange={(e) => setFormData({ ...formData, precoUnitario: e.target.value })}
                      placeholder="0.00"
                      required
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                      readOnly={!!selectedItem}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Quantidade */}
                <div className="space-y-3">
                  <Label htmlFor="quantidade" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    Quantidade
                  </Label>
                  <Input
                    id="quantidade"
                    type="number"
                    min="1"
                    value={formData.quantidade}
                    onChange={(e) => setFormData({ ...formData, quantidade: e.target.value })}
                    placeholder="1"
                    required
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  />
                  {stockAlert && (
                    <div className="flex items-center gap-2 text-amber-600 text-sm font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      {stockAlert}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-gray-800">
                    Valor Total
                  </Label>
                  <div className="relative">
                    <Input
                      id="valorTotal"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.valorTotal}
                      onChange={(e) => setFormData({ ...formData, valorTotal: e.target.value })}
                      placeholder="0.00"
                      required
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 pr-12"
                      readOnly={!!(formData.precoUnitario && formData.quantidade)}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      Kz
                    </div>
                  </div>
                </div>

                {/* Anexo */}
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="anexo" className="text-sm font-semibold text-gray-800">
                    Anexar Arquivo
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="anexo"
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (e) => {
                            setFormData({ ...formData, anexo: e.target?.result as string })
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("anexo")?.click()}
                      className="flex-1 h-12 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 rounded-xl font-medium transition-all duration-200"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Escolher Arquivo
                    </Button>
                    {formData.anexo && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFormData({ ...formData, anexo: "" })}
                        className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                  {formData.anexo && (
                    <div className="text-sm text-blue-600 font-medium flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Arquivo selecionado
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Footer com Botões Modernos */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                📦 Registrar Movimentação
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
