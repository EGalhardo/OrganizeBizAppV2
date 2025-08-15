"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, TrendingUp, TrendingDown, DollarSign, AlertTriangle, CheckCircle } from "lucide-react"
import { clienteService, type ClienteBalance } from "@/lib/cliente-service"
import { toast } from "sonner"

export function ClienteBalanceDashboard() {
  const [balances, setBalances] = useState<ClienteBalance[]>([])
  const [stats, setStats] = useState({
    totalVendas: 0,
    totalPagamentos: 0,
    totalDevedor: 0,
    clientesDevedores: 0,
    clientesPagos: 0,
    totalClientes: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [balancesData, statsData] = await Promise.all([
        clienteService.getClienteBalances(),
        clienteService.getEstatisticas(),
      ])

      setBalances(balancesData)
      setStats(statsData)
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
      toast.error("Erro ao carregar dados dos clientes")
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
    }).format(value)
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total de Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{stats.totalClientes}</div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.clientesDevedores} devedores, {stats.clientesPagos} pagos
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Total Vendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalVendas)}</div>
            <p className="text-xs text-gray-500 mt-1">Vendas realizadas</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Total Pagamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(stats.totalPagamentos)}</div>
            <p className="text-xs text-gray-500 mt-1">Pagamentos recebidos</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Total a Receber
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalDevedor)}</div>
            <p className="text-xs text-gray-500 mt-1">Valores em aberto</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Saldos por Cliente */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Saldo por Cliente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {balances.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum cliente com transações encontrado</p>
              </div>
            ) : (
              balances.map((balance) => (
                <div
                  key={balance.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full ${balance.saldo_atual > 0 ? "bg-red-500" : "bg-green-500"}`}
                    ></div>
                    <div>
                      <h4 className="font-medium text-gray-900">{balance.cliente?.nome}</h4>
                      <p className="text-sm text-gray-500">{balance.cliente?.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${balance.saldo_atual > 0 ? "text-red-600" : "text-green-600"}`}>
                      {formatCurrency(Math.abs(balance.saldo_atual))}
                    </div>
                    <Badge variant={balance.saldo_atual > 0 ? "destructive" : "default"} className="text-xs">
                      {balance.saldo_atual > 0 ? (
                        <>
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Devedor
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Pago
                        </>
                      )}
                    </Badge>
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
