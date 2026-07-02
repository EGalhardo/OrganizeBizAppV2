"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Calendar, DollarSign, AlertTriangle, CheckCircle, Search, Filter } from "lucide-react"
import { fornecedorService } from "@/lib/fornecedor-service"
import { toast } from "sonner"

export function FornecedorAccountsPayable() {
  const [contasAPagar, setContasAPagar] = useState<any[]>([])
  const [filteredContas, setFilteredContas] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    loadContasAPagar()
  }, [])

  useEffect(() => {
    filterContas()
  }, [contasAPagar, searchTerm, statusFilter])

  const loadContasAPagar = async () => {
    try {
      setIsLoading(true)
      const data = await fornecedorService.getContasAPagar("user-id") // Replace with actual user ID
      setContasAPagar(data || [])
    } catch (error) {
      console.error("Erro ao carregar contas a pagar:", error)
      toast.error("Erro ao carregar contas a pagar")
    } finally {
      setIsLoading(false)
    }
  }

  const filterContas = () => {
    let filtered = contasAPagar

    if (searchTerm) {
      filtered = filtered.filter(
        (conta) =>
          conta.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conta.fornecedores?.nome.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((conta) => conta.status_pagamento === statusFilter)
    }

    setFilteredContas(filtered)
  }

  const handleMarkAsPaid = async (transactionId: string) => {
    try {
      await fornecedorService.updateTransactionStatus(transactionId, "Pago")
      toast.success("Conta marcada como paga!")
      loadContasAPagar()
    } catch (error) {
      console.error("Erro ao atualizar status:", error)
      toast.error("Erro ao atualizar status da conta")
    }
  }

  const getUrgencyColor = (data: string) => {
    const today = new Date()
    const dueDate = new Date(data)
    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24))

    if (diffDays < 0) return "bg-red-100 text-red-800 border-red-200"
    if (diffDays <= 7) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-green-100 text-green-800 border-green-200"
  }

  const getUrgencyText = (data: string) => {
    const today = new Date()
    const dueDate = new Date(data)
    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24))

    if (diffDays < 0) return `Vencido há ${Math.abs(diffDays)} dias`
    if (diffDays === 0) return "Vence hoje"
    if (diffDays <= 7) return `Vence em ${diffDays} dias`
    return `Vence em ${diffDays} dias`
  }

  const totalPendente = filteredContas.reduce((sum, conta) => sum + conta.valor_total, 0)

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Contas a Pagar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Contas Pendentes</p>
                <p className="text-xl font-bold text-gray-900">{filteredContas.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Valor Total</p>
                <p className="text-xl font-bold text-gray-900">{totalPendente.toFixed(2)} Kz</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Vencendo Esta Semana</p>
                <p className="text-xl font-bold text-gray-900">
                  {
                    filteredContas.filter((conta) => {
                      const today = new Date()
                      const dueDate = new Date(conta.data)
                      const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24))
                      return diffDays >= 0 && diffDays <= 7
                    }).length
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por fornecedor ou descrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="Não Pago">Não Pago</SelectItem>
                <SelectItem value="Pago">Pago</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Accounts List */}
      <div className="space-y-4">
        {filteredContas.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma conta encontrada</h3>
              <p className="text-gray-600">Não há contas a pagar que correspondam aos filtros selecionados.</p>
            </CardContent>
          </Card>
        ) : (
          filteredContas.map((conta) => (
            <Card key={conta.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{conta.nome}</h3>
                      <Badge className={getUrgencyColor(conta.data)}>{getUrgencyText(conta.data)}</Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Fornecedor:</span> {conta.fornecedores?.nome || "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Data:</span> {new Date(conta.data).toLocaleDateString("pt-BR")}
                      </div>
                      <div>
                        <span className="font-medium">Método:</span> {conta.metodo_pagamento}
                      </div>
                    </div>

                    {conta.descricao && <p className="text-sm text-gray-600 mt-2">{conta.descricao}</p>}
                  </div>

                  <div className="flex items-center gap-4 ml-6">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">{conta.valor_total.toFixed(2)} Kz</p>
                      <p className="text-sm text-gray-600">Quantidade: {conta.quantidade}</p>
                    </div>

                    {conta.status_pagamento === "Não Pago" && (
                      <Button
                        onClick={() => handleMarkAsPaid(conta.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Marcar como Pago
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
