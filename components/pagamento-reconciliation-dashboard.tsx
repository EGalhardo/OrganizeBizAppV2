"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreditCard, Search, Filter, CheckCircle2, AlertCircle, TrendingUp, Calendar, DollarSign } from "lucide-react"
import { pagamentoService, type PagamentoData, type PagamentoStats } from "@/lib/pagamento-service"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"

export function PagamentoReconciliationDashboard() {
  const [pagamentos, setPagamentos] = useState<PagamentoData[]>([])
  const [stats, setStats] = useState<PagamentoStats | null>(null)
  const [selectedPagamentos, setSelectedPagamentos] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | "Cliente" | "Fornecedor">("all")
  const [filterStatus, setFilterStatus] = useState<"all" | "Pago" | "Não Pago">("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const [pagamentosData, statsData] = await Promise.all([
        pagamentoService.getAllPagamentos(user.id),
        pagamentoService.getPagamentoStats(user.id),
      ])

      setPagamentos(pagamentosData)
      setStats(statsData)
    } catch (error) {
      console.error("Error loading pagamento data:", error)
      toast.error("Erro ao carregar dados de pagamentos")
    } finally {
      setIsLoading(false)
    }
  }

  const handleReconcile = async () => {
    if (selectedPagamentos.length === 0) {
      toast.error("Selecione pelo menos um pagamento para reconciliar")
      return
    }

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      await pagamentoService.markAsReconciled(selectedPagamentos, user.id)
      toast.success(`${selectedPagamentos.length} pagamento(s) reconciliado(s) com sucesso`)

      setSelectedPagamentos([])
      loadData()
    } catch (error) {
      console.error("Error reconciling pagamentos:", error)
      toast.error("Erro ao reconciliar pagamentos")
    }
  }

  const filteredPagamentos = pagamentos.filter((pagamento) => {
    const matchesSearch =
      pagamento.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pagamento.entidade_devedora?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    const matchesType = filterType === "all" || pagamento.tipo === filterType
    const matchesStatus = filterStatus === "all" || pagamento.status_pagamento === filterStatus

    return matchesSearch && matchesType && matchesStatus
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-teal-600">Total Pagamentos</p>
                  <p className="text-2xl font-bold text-teal-700">{stats.totalPagamentos}</p>
                </div>
                <CreditCard className="w-8 h-8 text-teal-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Total Pago</p>
                  <p className="text-2xl font-bold text-green-700">Kz {stats.totalPago.toLocaleString()}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-rose-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600">Total Pendente</p>
                  <p className="text-2xl font-bold text-red-700">Kz {stats.totalPendente.toLocaleString()}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Clientes vs Fornecedores</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {stats.pagamentosPorTipo.cliente}:{stats.pagamentosPorTipo.fornecedor}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros e Busca
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar pagamentos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="Cliente">Cliente</SelectItem>
                <SelectItem value="Fornecedor">Fornecedor</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="Pago">Pago</SelectItem>
                <SelectItem value="Não Pago">Não Pago</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={handleReconcile}
              disabled={selectedPagamentos.length === 0}
              className="bg-teal-600 hover:bg-teal-700"
            >
              Reconciliar Selecionados ({selectedPagamentos.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pagamentos List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Lista de Pagamentos ({filteredPagamentos.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPagamentos.map((pagamento) => (
              <div
                key={pagamento.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={selectedPagamentos.includes(pagamento.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedPagamentos([...selectedPagamentos, pagamento.id])
                      } else {
                        setSelectedPagamentos(selectedPagamentos.filter((id) => id !== pagamento.id))
                      }
                    }}
                  />

                  <div>
                    <h4 className="font-semibold">{pagamento.nome}</h4>
                    <p className="text-sm text-gray-600">
                      {pagamento.tipo} • {pagamento.metodo_pagamento}
                      {pagamento.entidade_devedora && ` • ${pagamento.entidade_devedora}`}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(pagamento.data).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-lg">Kz {pagamento.valor_total.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">Qtd: {pagamento.quantidade}</p>
                  </div>

                  <Badge
                    variant={pagamento.status_pagamento === "Pago" ? "default" : "destructive"}
                    className={pagamento.status_pagamento === "Pago" ? "bg-green-100 text-green-800" : ""}
                  >
                    {pagamento.status_pagamento}
                  </Badge>
                </div>
              </div>
            ))}

            {filteredPagamentos.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum pagamento encontrado</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
