"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpDown, Search, Filter, CheckCircle, Clock, DollarSign } from "lucide-react"
import {
  transferenciaService,
  type TransferenciaTransaction,
  type TransferenciaStats,
} from "@/lib/transferencia-service"
import { toast } from "sonner"

export function TransferenciaTrackingDashboard() {
  const [transferencias, setTransferencias] = useState<TransferenciaTransaction[]>([])
  const [stats, setStats] = useState<TransferenciaStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterTipo, setFilterTipo] = useState("Todos os tipos")
  const [filterStatus, setFilterStatus] = useState("Todos os status")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [transferenciasData, statsData] = await Promise.all([
        transferenciaService.getTransferencias(),
        transferenciaService.getTransferenciaStats(),
      ])
      setTransferencias(transferenciasData)
      setStats(statsData)
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
      toast.error("Erro ao carregar dados das transferências")
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: "Pago" | "Não Pago") => {
    try {
      await transferenciaService.updateTransferenciaStatus(id, newStatus)
      toast.success("Status atualizado com sucesso!")
      loadData()
    } catch (error) {
      console.error("Erro ao atualizar status:", error)
      toast.error("Erro ao atualizar status")
    }
  }

  const filteredTransferencias = transferencias.filter((transferencia) => {
    const matchesSearch =
      transferencia.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transferencia.entidade_destinataria?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTipo = filterTipo === "Todos os tipos" || transferencia.tipo === filterTipo
    const matchesStatus = filterStatus === "Todos os status" || transferencia.status_pagamento === filterStatus

    return matchesSearch && matchesTipo && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transferências</CardTitle>
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransferencias}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.valorTotalTransferido.toFixed(2)} Kz</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.transferenciasCompletas}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.transferenciasPendentes}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros e Pesquisa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Pesquisar transferências..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterTipo} onValueChange={setFilterTipo}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos os tipos">Todos os tipos</SelectItem>
                <SelectItem value="Depósito na Conta">Depósito na Conta</SelectItem>
                <SelectItem value="Conta Banco-Caixa">Conta Banco-Caixa</SelectItem>
                <SelectItem value="Conta Empresa-Salários">Conta Empresa-Salários</SelectItem>
                <SelectItem value="Aplicação Financeira">Aplicação Financeira</SelectItem>
                <SelectItem value="Empréstimo-Trabalhador">Empréstimo-Trabalhador</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos os status">Todos os status</SelectItem>
                <SelectItem value="Pago">Completas</SelectItem>
                <SelectItem value="Não Pago">Pendentes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transferencias List */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transferências</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTransferencias.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Nenhuma transferência encontrada</div>
            ) : (
              filteredTransferencias.map((transferencia) => (
                <div
                  key={transferencia.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{transferencia.nome}</h3>
                      <Badge variant={transferencia.status_pagamento === "Pago" ? "default" : "secondary"}>
                        {transferencia.status_pagamento === "Pago" ? "Completa" : "Pendente"}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        <strong>Tipo:</strong> {transferencia.tipo}
                      </p>
                      <p>
                        <strong>Valor:</strong> {transferencia.valor_total.toFixed(2)} Kz
                      </p>
                      <p>
                        <strong>Método:</strong> {transferencia.metodo_pagamento}
                      </p>
                      {transferencia.entidade_destinataria && (
                        <p>
                          <strong>Destinatário:</strong> {transferencia.entidade_destinataria}
                        </p>
                      )}
                      <p>
                        <strong>Data:</strong> {new Date(transferencia.data).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {transferencia.status_pagamento === "Não Pago" && (
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(transferencia.id, "Pago")}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Marcar como Completa
                      </Button>
                    )}
                    {transferencia.status_pagamento === "Pago" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(transferencia.id, "Não Pago")}
                      >
                        Marcar como Pendente
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
